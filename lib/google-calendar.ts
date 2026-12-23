import { google, calendar_v3 } from 'googleapis';
import { AsyncLocalStorage } from 'node:async_hooks';
import { prisma } from './db';

// Calendar configuration
const CALENDAR_ID = process.env.GOOGLE_CALENDAR_ID || '';
const SLOT_DURATION_HOURS = 2.5; // 2.5 hour slots
const BUSINESS_START_HOUR = 7; // 7 AM
const BUSINESS_END_HOUR = 19.5; // 7:30 PM (last slot starts at 5 PM)
const MIN_BOOKING_DAYS_AHEAD = 1; // At least 1 day advance booking
const MAX_BOOKING_DAYS_AHEAD = 7; // Up to 7 days ahead

// Time zone
const TIMEZONE = 'America/Indianapolis';

// Service account credentials from environment
const SERVICE_ACCOUNT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '';
const SERVICE_ACCOUNT_PRIVATE_KEY = (process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || '').replace(/\\n/g, '\n');

/**
 * Initialize Google Calendar client with service account credentials
 */
export const CALENDAR_REQUEST_OPTIONS = { timeout: 5000, retry: false, retryConfig: { retry: 0 } };
const bookingDeadline = new AsyncLocalStorage<number>();

export function assertBookingDeadline(): void {
  const deadline = bookingDeadline.getStore();
  if (deadline !== undefined && Date.now() >= deadline) {
    throw new Error('Booking confirmation timed out. Retry the same Checkout session.');
  }
}

/** Google's error objects carry the whole request, including how to get into the property. Only this much is logged. */
export function errorForLog(error: unknown): string {
  const failure = error as { message?: string; code?: unknown; status?: unknown; response?: { status?: number } };
  const status = failure?.response?.status ?? failure?.status ?? failure?.code;
  return `${failure?.message || String(error)}${status ? ` (${status})` : ''}`;
}

export function getBookingCalendarId(): string {
  if (!CALENDAR_ID) throw new Error('GOOGLE_CALENDAR_ID is required for booking.');
  return CALENDAR_ID;
}

export function getCalendarClient(): calendar_v3.Calendar {
  const auth = new google.auth.JWT({
    email: SERVICE_ACCOUNT_EMAIL,
    key: SERVICE_ACCOUNT_PRIVATE_KEY,
    scopes: ['https://www.googleapis.com/auth/calendar'],
    transporterOptions: { timeout: 5000, retry: false, retryConfig: { retry: 0 } },
  });

  return google.calendar({ version: 'v3', auth });
}

/** Serialize all website booking writers, including requests from Zapier. */
export async function withCalendarBookingLock<T>(operation: () => Promise<T>): Promise<T> {
  const calendarId = getBookingCalendarId();
  return prisma.$transaction(async (transaction) => {
    const opened = Date.now();
    // Stripe's payment notice and the client's thank-you page now ask for the same booking within
    // seconds of each other, so the second one waits its turn instead of showing the client an error.
    await transaction.$executeRaw`SET LOCAL lock_timeout = '15000ms'`;
    await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('psi-calendar-booking'), hashtext(${calendarId}))`;
    // Reserve time for the last bounded provider call before PostgreSQL releases the lock.
    return bookingDeadline.run(Math.min(Date.now() + 40000, opened + 48000), operation);
  }, { maxWait: 3000, timeout: 55000 });
}

/**
 * Generate all possible time slots for a given date
 * Creates times in Indianapolis timezone (Eastern Time)
 */
function generateDaySlots(date: Date): Date[] {
  const slots: Date[] = [];
  
  // Get the date string in YYYY-MM-DD format
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  // Define time slots in local Indianapolis time
  // 7:00 AM, 9:30 AM, 12:00 PM, 2:30 PM, 5:00 PM
  const slotTimes = [
    { hour: 7, minute: 0 },
    { hour: 9, minute: 30 },
    { hour: 12, minute: 0 },
    { hour: 14, minute: 30 },
    { hour: 17, minute: 0 },
  ];
  
  for (const time of slotTimes) {
    // Create date string in Indianapolis timezone format
    const hourStr = String(time.hour).padStart(2, '0');
    const minuteStr = String(time.minute).padStart(2, '0');
    
    // Parse as a date in America/Indianapolis timezone
    // We'll use a workaround: create the date and adjust for timezone offset
    const dateTimeStr = `${year}-${month}-${day}T${hourStr}:${minuteStr}:00`;
    
    // Create date assuming it's in local time (server time)
    // Then we need to interpret it as Indianapolis time
    const localDate = new Date(dateTimeStr);
    
    // Get Indianapolis offset for this date (handles DST)
    const indianapolisDate = new Date(localDate.toLocaleString('en-US', { timeZone: TIMEZONE }));
    const offset = localDate.getTime() - indianapolisDate.getTime();
    
    // Adjust to get the correct UTC time for the Indianapolis local time
    const adjustedDate = new Date(localDate.getTime() + offset);
    
    slots.push(adjustedDate);
  }
  
  return slots;
}

/**
 * Format a Date to ISO string while preserving local timezone
 */
function toLocalISOString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}

export interface TimeSlot {
  start: string; // ISO date string
  end: string; // ISO date string
  display: string; // Human readable like "7:00 AM - 9:30 AM"
  available: boolean;
}

export interface DayAvailability {
  date: string; // YYYY-MM-DD
  dayName: string;
  displayDate: string; // "March 13th, 2026"
  slots: TimeSlot[];
  hasAvailableSlots: boolean;
}

/**
 * Format time for display
 */
function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: TIMEZONE,
  });
}

/**
 * Format date for display
 */
function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: TIMEZONE,
  });
}

/**
 * Get available time slots for the next N days
 */
export async function getAvailableSlots(daysAhead: number = MAX_BOOKING_DAYS_AHEAD): Promise<DayAvailability[]> {
  const calendar = getCalendarClient();
  
  // Calculate date range
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() + MIN_BOOKING_DAYS_AHEAD);
  startDate.setHours(0, 0, 0, 0);
  
  const endDate = new Date(now);
  endDate.setDate(endDate.getDate() + daysAhead);
  endDate.setHours(23, 59, 59, 999);
  
  try {
    // Query freebusy to get all busy periods
    const freebusyResponse = await calendar.freebusy.query({
      requestBody: {
        timeMin: startDate.toISOString(),
        timeMax: endDate.toISOString(),
        timeZone: TIMEZONE,
        items: [{ id: CALENDAR_ID }],
      },
    });
    
    const busyPeriods = freebusyResponse.data.calendars?.[CALENDAR_ID]?.busy || [];
    
    // Generate availability for each day
    const availability: DayAvailability[] = [];
    
    const currentDay = new Date(startDate);
    while (currentDay <= endDate) {
      const daySlots = generateDaySlots(currentDay);
      
      const slotsWithAvailability: TimeSlot[] = daySlots.map(slotStart => {
        const slotEnd = new Date(slotStart);
        slotEnd.setMinutes(slotEnd.getMinutes() + SLOT_DURATION_HOURS * 60);
        
        // Check if this slot conflicts with any busy period
        const isAvailable = !busyPeriods.some(busy => {
          if (!busy.start || !busy.end) return false;
          const busyStart = new Date(busy.start);
          const busyEnd = new Date(busy.end);
          
          // Slot conflicts if it overlaps with busy period
          return slotStart < busyEnd && slotEnd > busyStart;
        });
        
        return {
          start: slotStart.toISOString(),
          end: slotEnd.toISOString(),
          display: `${formatTime(slotStart)} - ${formatTime(slotEnd)}`,
          available: isAvailable,
        };
      });
      
      // Format date in Indianapolis timezone
      const year = currentDay.getFullYear();
      const month = String(currentDay.getMonth() + 1).padStart(2, '0');
      const day = String(currentDay.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      availability.push({
        date: dateStr,
        dayName: currentDay.toLocaleDateString('en-US', { weekday: 'long' }),
        displayDate: currentDay.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }),
        slots: slotsWithAvailability,
        hasAvailableSlots: slotsWithAvailability.some(s => s.available),
      });
      
      // Move to next day
      currentDay.setDate(currentDay.getDate() + 1);
    }
    
    return availability;
  } catch (error) {
    console.error('Error fetching calendar availability:', error);
    throw error;
  }
}

export interface BookingDetails {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  propertyAddress: string;
  serviceType: string;
  accessMethod: string;
  notes?: string;
  startTime: string; // ISO date string
  endTime?: string;
}

export function getBookingEndTime(startTime: string): string {
  return new Date(new Date(startTime).getTime() + SLOT_DURATION_HOURS * 60 * 60 * 1000).toISOString();
}

/** Calendar events created outside Stripe Checkout carry this marker so they stay cancellable. */
export const DIRECT_BOOKING_SOURCE = 'direct';

const OFFERED_SLOT_TIMES = new Set(['07:00', '09:30', '12:00', '14:30', '17:00']);

function localParts(date: Date): { day: string; time: string; second: string } {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(date).map((part) => [part.type, part.value]));
  return { day: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}`, second: parts.second };
}

/** True when the start matches one of the five daily inspection slots, in Indianapolis time. */
export function isOfferedSlotStart(start: Date): boolean {
  if (!Number.isFinite(start.getTime())) return false;
  const local = localParts(start);
  return local.second === '00' && start.getUTCMilliseconds() === 0 && OFFERED_SLOT_TIMES.has(local.time);
}

/** Online booking starts with the next calendar day in Indianapolis; there is no hour cutoff. */
export function isSameDayOrPast(start: Date, now = new Date()): boolean {
  return localParts(start).day <= localParts(now).day;
}

/**
 * Create a calendar event for a booking
 */
export async function createBookingEvent(
  booking: BookingDetails,
  identity?: { eventId: string; checkoutSessionId: string },
): Promise<string> {
  assertBookingDeadline();
  const calendar = getCalendarClient();
  
  const startDate = new Date(booking.startTime);
  // Every inspection reserves the full window, whatever end time a caller supplied.
  const endDate = new Date(getBookingEndTime(booking.startTime));
  
  // Build event description with all customer details
  const description = `
**SEWER INSPECTION BOOKING**

📋 Customer Information:
• Name: ${booking.customerName}
• Phone: ${booking.customerPhone}
• Email: ${booking.customerEmail}

🏠 Service Address:
${booking.propertyAddress}

🔧 Service Details:
• Service Type: ${booking.serviceType}
• Access Method: ${booking.accessMethod}

📝 Notes:
${booking.notes || 'No additional notes'}

---
Booked via: precisionsewerinspections.com
`.trim();
  
  try {
    const event = await calendar.events.insert({
      calendarId: CALENDAR_ID,
      requestBody: {
        ...(identity ? {
          id: identity.eventId,
          extendedProperties: { private: { psiCheckoutSession: identity.checkoutSessionId } },
        } : {
          extendedProperties: { private: { psiBookingSource: DIRECT_BOOKING_SOURCE } },
        }),
        summary: `🔍 Sewer Inspection - ${booking.customerName}`,
        description,
        location: booking.propertyAddress,
        start: {
          dateTime: startDate.toISOString(),
          timeZone: TIMEZONE,
        },
        end: {
          dateTime: endDate.toISOString(),
          timeZone: TIMEZONE,
        },
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'email', minutes: 24 * 60 }, // 1 day before
            { method: 'popup', minutes: 60 }, // 1 hour before
          ],
        },
        // Add color for visibility (tomato = 11 for urgent/booked)
        colorId: '11',
      },
    }, CALENDAR_REQUEST_OPTIONS);
    
    if (!event.data.id) throw new Error('Calendar did not return an event ID.');
    return event.data.id;
  } catch (error) {
    console.error('Error creating calendar event:', errorForLog(error));
    throw error;
  }
}

/**
 * Delete a calendar event (for cancellations)
 */
export async function deleteBookingEvent(eventId: string): Promise<void> {
  assertBookingDeadline();
  const calendar = getCalendarClient();
  
  try {
    await calendar.events.delete({
      calendarId: CALENDAR_ID,
      eventId,
    }, CALENDAR_REQUEST_OPTIONS);
  } catch (error) {
    console.error('Error deleting calendar event:', error);
    throw error;
  }
}

/**
 * Check if a specific time slot is still available (double-check before booking)
 */
export async function isSlotAvailable(startTime: string): Promise<boolean> {
  assertBookingDeadline();
  const calendar = getCalendarClient();

  const startDate = new Date(startTime);
  const endDate = new Date(getBookingEndTime(startTime));
  
  try {
    const freebusyResponse = await calendar.freebusy.query({
      requestBody: {
        timeMin: startDate.toISOString(),
        timeMax: endDate.toISOString(),
        timeZone: TIMEZONE,
        items: [{ id: CALENDAR_ID }],
      },
    }, CALENDAR_REQUEST_OPTIONS);
    
    const result = freebusyResponse.data.calendars?.[CALENDAR_ID];
    if (!result || result.errors?.length) {
      throw new Error('Calendar availability could not be verified.');
    }
    const busyPeriods = result.busy || [];
    
    // Slot is available if no busy periods overlap
    return !busyPeriods.some(busy => {
      if (!busy.start || !busy.end) return false;
      const busyStart = new Date(busy.start);
      const busyEnd = new Date(busy.end);
      return startDate < busyEnd && endDate > busyStart;
    });
  } catch (error) {
    console.error('Error checking slot availability:', error);
    throw error;
  }
}

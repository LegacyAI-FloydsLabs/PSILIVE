import { SITE_URL } from '@/lib/service-areas'

/**
 * Public PSI inspection videos. Each one has its own watch page at /videos/<slug>,
 * because Google shows a video in video results only from a page whose main purpose
 * is that one video.
 *
 * The clips are PSI's finished root-intrusion marketing videos (Google Drive,
 * PSI/Inspection Issues/Root Intrusions/Finished Marketing Videos, made 2026-11-16).
 * Every frame of the camera footage was checked on 2026-12-21: the only overlay is the
 * camera's tilt reading and a small icon. No address, name, date or job number appears.
 * File names hold no address. The clips are silent, so each page carries a written
 * description of what is on screen instead of captions.
 */
export interface InspectionVideo {
  slug: string
  /** Page heading and the video's name in search results. */
  title: string
  /** Unique description for the page metadata and the video's search entry. */
  description: string
  /** What the viewer sees, in order. Rendered on the page as the text alternative. */
  walkthrough: string[]
  /** Text burned into the video frame, repeated on the page so it can be read and found. */
  onScreenText: string[]
  file: string
  poster: string
  /** ISO 8601 duration. */
  duration: string
  durationLabel: string
  width: number
  height: number
  /** Date the video was first published on this site. */
  uploadDate: string
}

export const INSPECTION_VIDEOS: InspectionVideo[] = [
  {
    slug: 'root-intrusion-sewer-camera',
    title: 'Root intrusion found by a sewer camera',
    description:
      'Fifteen seconds of PSI sewer camera footage: the camera moves through the line and stops on tree roots that have grown into the pipe.',
    walkthrough: [
      'The camera travels through the sewer line. The pipe wall is stained orange and the view moves as the camera head turns.',
      'At about five seconds the camera reaches a mass of pale tree roots that have grown into the pipe, and it holds on them so you can see their size.',
      'The video ends with a Precision Sewer Inspections card.',
    ],
    onScreenText: [
      'Root intrusion. The camera finds what drains hide.',
      'Inspect before you excavate. A camera inspection helps identify the issue. Jetting may clear certain obstructions.',
      'Inspect first. Make informed repair decisions. Inspection can help avoid unnecessary excavation.',
    ],
    file: '/videos/root-intrusion-sewer-camera.mp4',
    poster: '/videos/root-intrusion-sewer-camera.jpg',
    duration: 'PT15S',
    durationLabel: '15 seconds',
    width: 1080,
    height: 1920,
    uploadDate: '2026-12-21T00:00:00-05:00',
  },
  {
    slug: 'roots-growing-into-sewer-line',
    title: 'Roots growing into a sewer line',
    description:
      'Fifteen seconds of PSI sewer camera footage: the camera moves down a clear section of pipe and reaches fine roots that fill part of the line.',
    walkthrough: [
      'The camera starts in a clear section of pipe and moves forward.',
      'Farther down the line, fine roots have grown into the pipe. They fill part of the pipe and narrow the space that water can flow through.',
      'The camera holds on the roots so you can see how much of the pipe they cover. The video ends with a Precision Sewer Inspections card.',
    ],
    onScreenText: [
      'Roots in the line. A clear view before costly decisions.',
      'Know what needs repair. A camera inspection helps identify the issue. Jetting may clear certain obstructions.',
      'Inspect first. Make informed repair decisions. Inspection can help avoid unnecessary excavation.',
    ],
    file: '/videos/roots-growing-into-sewer-line.mp4',
    poster: '/videos/roots-growing-into-sewer-line.jpg',
    duration: 'PT15S',
    durationLabel: '15 seconds',
    width: 1080,
    height: 1920,
    uploadDate: '2026-12-21T00:00:00-05:00',
  },
  {
    slug: 'sewer-line-before-after-hydro-jetting',
    title: 'Sewer line before and after hydro jetting',
    description:
      'PSI sewer camera footage from one job: roots inside the line before hydro jetting, then the pipe wall after jetting. The two shots are not from the exact same spot.',
    walkthrough: [
      'For the first seven seconds, marked Before, the camera shows tree roots that have grown into the line.',
      'For the next five seconds, marked After jetting, the camera shows the inside of the line after hydro jetting, from the same job, with the pipe wall visible.',
      'The before and after shots come from the same job, but the camera is not at the exact same spot in both, so this is not a side-by-side comparison of one point in the pipe.',
      'The video ends with a Precision Sewer Inspections card.',
    ],
    onScreenText: [
      'Before / after jetting. Inspection documents the difference.',
      'Jetting + camera inspection. A camera inspection helps identify the issue. Jetting may clear certain obstructions.',
      'Inspect first. Make informed repair decisions. Inspection can help avoid unnecessary excavation.',
    ],
    file: '/videos/sewer-line-before-after-hydro-jetting.mp4',
    poster: '/videos/sewer-line-before-after-hydro-jetting.jpg',
    duration: 'PT15S',
    durationLabel: '15 seconds',
    width: 1080,
    height: 1920,
    uploadDate: '2026-12-21T00:00:00-05:00',
  },
]

export function getInspectionVideo(slug: string) {
  return INSPECTION_VIDEOS.find((video) => video.slug === slug)
}

export function videoPagePath(video: InspectionVideo) {
  return `/videos/${video.slug}`
}

export function absoluteUrl(path: string) {
  return new URL(path, SITE_URL).toString()
}

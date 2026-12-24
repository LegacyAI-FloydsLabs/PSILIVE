import PageSchema from '@/components/page-schema'
import { pageMetadata } from '@/lib/page-metadata'
import Header from '@/components/header'
import Footer from '@/components/footer'
import { COMPANY_INFO } from '@/lib/constants'
import { TEXTING_TERMS_PATH, TEXTS_HAVE_STARTED, TEXTS_NOT_STARTED_NOTE, TEXT_CONSENT_WORDING } from '@/lib/text-consent'
import { T } from '@/components/diversity/diversity-provider'

const PAGE_TITLE = 'Texting Terms'
const PAGE_DESCRIPTION = 'What Precision Sewer Inspections texts you about, how you agree to it when you book, what it costs, and how to stop it at any time.'
export const metadata = pageMetadata(TEXTING_TERMS_PATH, PAGE_TITLE, PAGE_DESCRIPTION)

const HEADING = 'text-2xl font-bold text-gray-900 mb-3'
const LINK = 'text-primary-600 underline underline-offset-2'

export default function TextingTermsPage() {
  const phone = <a href={`tel:${COMPANY_INFO.phoneRaw}`} className={LINK}>{COMPANY_INFO.phone}</a>
  return (
    <div className="min-h-screen flex flex-col">
      <PageSchema path={TEXTING_TERMS_PATH} title={PAGE_TITLE} description={PAGE_DESCRIPTION} crumb="Texting Terms" />
      <Header />
      <main className="flex-1">
        <section className="py-16" style={{ background: 'linear-gradient(to bottom, var(--paper-3), var(--paper))' }}>
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4"><T>Texting Terms</T></h1>
              <p className="text-xl text-gray-600"><T>What we text you about, and how to stop it at any time</T></p>
            </div>
          </div>
        </section>

        <section className="py-12 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto space-y-10 text-gray-700 [overflow-wrap:anywhere]">
              {!TEXTS_HAVE_STARTED && <p className="font-semibold text-gray-900"><T>{TEXTS_NOT_STARTED_NOTE}</T></p>}
              <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-4 bg-gray-50 rounded-xl p-6">
                <div><dt className="font-semibold text-gray-900"><T>To stop</T></dt><dd><T>Reply STOP</T></dd></div>
                <div><dt className="font-semibold text-gray-900"><T>For help</T></dt><dd><T>Reply HELP, or call</T> {phone}</dd></div>
                <div><dt className="font-semibold text-gray-900"><T>To start again</T></dt><dd><T>Reply START</T></dd></div>
                <div><dt className="font-semibold text-gray-900"><T>Cost</T></dt><dd><T>Message and data rates may apply</T></dd></div>
              </dl>

              <div>
                <h2 className={HEADING}><T>What we send</T></h2>
                <p><T>Appointment and service texts from Precision Sewer Inspections: a confirmation when you book, a note when the inspector is on the way, and replies about work you asked us about. We do not send advertising under this agreement.</T></p>
              </div>

              <div>
                <h2 className={HEADING}><T>How you agree</T></h2>
                <p className="mb-3"><T>On our</T> <a href="/contact" className={LINK}><T>booking page</T></a>, <T>you type your phone number and can tick a box below it. The box starts empty, and you can book without it. It says:</T></p>
                <blockquote lang="en" translate="no" className="border-l-4 border-primary-500 pl-4 text-gray-900">{TEXT_CONSENT_WORDING}</blockquote>
                <p className="mt-3"><T>We keep a record of the number, the time, the internet address (IP address) you agreed from and these exact words.</T></p>
              </div>

              <div>
                <h2 className={HEADING}><T>How often</T></h2>
                <p><T>Message frequency varies with your appointments, usually one to four texts for each one.</T></p>
              </div>

              <div>
                <h2 className={HEADING}><T>What it costs</T></h2>
                <p><T>We do not charge for texts. Message and data rates may apply under your phone plan.</T></p>
              </div>

              <div>
                <h2 className={HEADING}><T>How to stop or get help</T></h2>
                <p className="mb-3"><T>Reply STOP to any text and we stop. You get one last text saying so. Reply START if you change your mind. Reply HELP, or call</T> {phone}, <T>for help.</T></p>
                <p><T>Phone carriers are not responsible for texts that arrive late or not at all.</T></p>
              </div>

              <div>
                <h2 className={HEADING}><T>Privacy</T></h2>
                <p><T>We do not sell or share your mobile number, or your agreement to be texted, with third parties or affiliates for their marketing.</T> <a href="/privacy#texts" className={LINK}><T>Read the full Privacy Policy</T></a>.</p>
              </div>

              <p className="text-sm"><T>Precision Sewer Inspection LLC, operating as Precision Sewer Inspections</T></p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

import PageSchema from '@/components/page-schema'
import { pageMetadata } from '@/lib/page-metadata'

const PAGE_TITLE = "Sewer Inspection FAQ"
const PAGE_DESCRIPTION = "Find answers about PSI sewer camera inspections, access, video, reports, costs and optional next steps. Call (317) 620-3858 to discuss your property."
export const metadata = pageMetadata("/faq", PAGE_TITLE, PAGE_DESCRIPTION)


export default function FAQLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // FAQPage structured data is emitted by app/faq/page.tsx, which owns the
  // exact rendered FAQ list (schema must match what the page renders).
  return (
    <>
      <PageSchema path="/faq" title={PAGE_TITLE} description={PAGE_DESCRIPTION} crumb="FAQ" />
      {children}
    </>
  )
}

import PageSchema from '@/components/page-schema'
import { pageMetadata } from '@/lib/page-metadata'

const PAGE_TITLE = 'Sewer and Utility Line Locating'
const PAGE_DESCRIPTION = 'Locate suitable private utilities and accessible sewer or drain lines with PSI. Discuss access, traceability and the limits of a locate before scheduling.'

export const metadata = pageMetadata('/locating', PAGE_TITLE, PAGE_DESCRIPTION)

export default function LocatingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageSchema path="/locating" title={PAGE_TITLE} description={PAGE_DESCRIPTION} crumb="Utility Locating" />
      {children}
    </>
  )
}

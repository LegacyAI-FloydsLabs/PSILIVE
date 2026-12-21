import PageSchema from '@/components/page-schema'
import { pageMetadata } from '@/lib/page-metadata'

const PAGE_TITLE = 'Free Sewer Video Second Opinion'
const PAGE_DESCRIPTION = 'Have sewer camera footage from another company? Ask PSI for a free explanation of the visible findings and limits. No inspection or repair purchase needed.'

export const metadata = pageMetadata('/video-review', PAGE_TITLE, PAGE_DESCRIPTION)

export default function VideoReviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageSchema path="/video-review" title={PAGE_TITLE} description={PAGE_DESCRIPTION} crumb="Free Video Second Opinion" />
      {children}
    </>
  )
}

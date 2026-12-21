import Link from 'next/link'
import { T } from '@/components/diversity/diversity-provider'
import { INSPECTION_VIDEOS, videoPagePath } from '@/lib/videos'

/** Home page preview of the inspection videos. Each clip's own page is its watch page. */
export default function InspectionVideosSection() {
  const [featured] = INSPECTION_VIDEOS
  return (
    <section id="inspection-videos" aria-labelledby="inspection-videos-title" className="section-padding bg-white scroll-mt-28">
      <div className="max-w-6xl mx-auto grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center">
        <div className="mx-auto w-full max-w-[360px]">
          <video
            className="w-full h-auto rounded-2xl shadow-lg bg-primary-900"
            controls
            playsInline
            preload="metadata"
            poster={featured.poster}
            width={featured.width}
            height={featured.height}
            aria-label={featured.title}
          >
            <source src={featured.file} type="video/mp4" />
          </video>
        </div>
        <div>
          <h2 id="inspection-videos-title" className="text-3xl md:text-4xl font-heading font-bold text-gray-900 mb-4">
            <T>See what the camera sees</T>
          </h2>
          <p className="text-lg text-gray-600 mb-6">
            <T>Short clips of real PSI sewer camera footage. Each one has a page that explains what is on screen.</T>
          </p>
          <ul className="space-y-3 mb-8">
            {INSPECTION_VIDEOS.map((video) => (
              <li key={video.slug}>
                <Link href={videoPagePath(video)} className="text-primary-700 font-semibold underline hover:text-primary-900">
                  <T>{video.title}</T>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/videos" className="btn-secondary"><T>All inspection videos</T></Link>
        </div>
      </div>
    </section>
  )
}

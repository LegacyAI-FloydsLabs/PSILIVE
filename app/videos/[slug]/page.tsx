import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Header from '@/components/header'
import Footer from '@/components/footer'
import PageSchema from '@/components/page-schema'
import { T } from '@/components/diversity/diversity-provider'
import { pageMetadata } from '@/lib/page-metadata'
import { jsonLd } from '@/lib/schema/business'
import { videoObjectSchema } from '@/lib/schema/video'
import { INSPECTION_VIDEOS, absoluteUrl, getInspectionVideo, videoPagePath } from '@/lib/videos'

interface Props {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return INSPECTION_VIDEOS.map((video) => ({ slug: video.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const video = getInspectionVideo(slug)
  if (!video) return {}
  const base = pageMetadata(videoPagePath(video), video.title, video.description)
  const poster = { url: absoluteUrl(video.poster), width: video.width, height: video.height, alt: video.title }
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: 'video.other',
      images: [poster],
      videos: [{ url: absoluteUrl(video.file), type: 'video/mp4', width: video.width, height: video.height }],
    },
    twitter: { ...base.twitter, images: [poster.url] },
  }
}

export default async function VideoWatchPage({ params }: Props) {
  const { slug } = await params
  const video = getInspectionVideo(slug)
  if (!video) notFound()

  const path = videoPagePath(video)
  const others = INSPECTION_VIDEOS.filter((other) => other.slug !== video.slug)
  const walkthroughId = `${video.slug}-walkthrough`

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <PageSchema
        path={path}
        title={video.title}
        description={video.description}
        crumb={video.title}
        parent={{ name: 'Inspection Videos', url: '/videos' }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({ '@context': 'https://schema.org', ...videoObjectSchema(video) })}
      />
      <main className="flex-1">
        <section className="bg-primary-900 text-white py-10 md:py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <nav aria-label="Breadcrumb" className="text-sm text-primary-200 mb-4">
              <Link href="/" className="hover:text-white"><T>Home</T></Link>
              <span aria-hidden="true"> / </span>
              <Link href="/videos" className="hover:text-white"><T>Inspection Videos</T></Link>
            </nav>
            <h1 className="text-3xl md:text-5xl font-heading font-bold mb-4"><T>{video.title}</T></h1>
            <p className="text-lg md:text-xl text-primary-200 max-w-3xl"><T>{video.description}</T></p>
          </div>
        </section>

        <section className="section-padding bg-white">
          <div className="max-w-6xl mx-auto grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)_minmax(0,3fr)] items-start">
            <div className="mx-auto w-full max-w-[420px] md:max-w-none">
              <video
                className="w-full h-auto rounded-2xl shadow-lg bg-primary-900"
                controls
                playsInline
                preload="metadata"
                poster={video.poster}
                width={video.width}
                height={video.height}
                aria-describedby={walkthroughId}
              >
                <source src={video.file} type="video/mp4" />
                <T>Your browser cannot play this video.</T>{' '}
                <a href={video.file}><T>Download the video</T></a>.
              </video>
              <p className="mt-3 text-sm text-gray-500">
                <T>{`${video.durationLabel}, no sound.`}</T>
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-heading font-bold text-gray-900 mb-4"><T>What you are seeing</T></h2>
              <ol id={walkthroughId} className="space-y-3 text-gray-700 list-decimal pl-5">
                {video.walkthrough.map((line) => (
                  <li key={line}><T>{line}</T></li>
                ))}
              </ol>
              <p className="mt-4 text-gray-600">
                <T>The number in the lower-left corner of the footage is the camera&apos;s tilt reading in degrees. It is not a distance.</T>
              </p>

              <h2 className="text-xl font-heading font-bold text-gray-900 mt-8 mb-3"><T>Text shown in the video</T></h2>
              <ul className="space-y-2 text-gray-700 list-disc pl-5">
                {video.onScreenText.map((line) => (
                  <li key={line}><T>{line}</T></li>
                ))}
              </ul>
              <p className="mt-4 text-gray-600">
                <T>Hydro jetting is a separate service that is priced and approved on its own.</T>{' '}
                <Link href="/inspection-and-service" className="text-primary-700 underline hover:text-primary-900">
                  <T>How PSI inspections and Indiana Drain Company services work together</T>
                </Link>
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link href="/contact" className="btn-primary"><T>Book an Inspection</T></Link>
                <Link href="/video-review" className="btn-secondary"><T>Get a Free Video Second Opinion</T></Link>
              </div>
            </div>

            <aside aria-labelledby="more-videos" className="md:col-span-2 lg:col-span-1">
              <h2 id="more-videos" className="text-xl font-heading font-bold text-gray-900 mb-4"><T>More inspection videos</T></h2>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                {others.map((other) => (
                  <li key={other.slug}>
                    <Link href={videoPagePath(other)} className="group flex gap-4 items-center rounded-xl border border-gray-200 p-3 hover:border-primary-500 transition-colors duration-200">
                      <span className="relative block w-16 shrink-0 aspect-[9/16] overflow-hidden rounded-lg bg-primary-900">
                        <Image src={other.poster} alt="" fill sizes="64px" className="object-cover" />
                      </span>
                      <span className="font-semibold text-gray-900 group-hover:text-primary-700"><T>{other.title}</T></span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/videos" className="text-primary-700 underline hover:text-primary-900"><T>All inspection videos</T></Link>
                </li>
              </ul>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

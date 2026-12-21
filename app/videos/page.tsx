import Link from 'next/link'
import Image from 'next/image'
import Header from '@/components/header'
import Footer from '@/components/footer'
import PageSchema from '@/components/page-schema'
import { T } from '@/components/diversity/diversity-provider'
import { pageMetadata } from '@/lib/page-metadata'
import { INSPECTION_VIDEOS, videoPagePath } from '@/lib/videos'

const PAGE_TITLE = 'Sewer Camera Inspection Videos'
const PAGE_DESCRIPTION = 'Short clips of real PSI sewer camera footage: tree roots inside sewer lines, and a line before and after hydro jetting. Each clip has its own page with a written description.'

export const metadata = pageMetadata('/videos', PAGE_TITLE, PAGE_DESCRIPTION)

export default function VideosPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <PageSchema path="/videos" title={PAGE_TITLE} description={PAGE_DESCRIPTION} crumb="Inspection Videos" />
      <main className="flex-1">
        <section className="bg-primary-900 text-white py-14 md:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-5"><T>{PAGE_TITLE}</T></h1>
            <p className="text-lg md:text-xl text-primary-200 max-w-3xl"><T>{PAGE_DESCRIPTION}</T></p>
          </div>
        </section>
        <section className="section-padding bg-white">
          <ul className="max-w-5xl mx-auto grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {INSPECTION_VIDEOS.map((video) => (
              <li key={video.slug}>
                <Link href={videoPagePath(video)} className="group block rounded-2xl border border-gray-200 overflow-hidden hover:border-primary-500 hover:shadow-lg transition duration-200">
                  <span className="relative block aspect-[9/16] max-h-[460px] w-full bg-primary-900">
                    <Image src={video.poster} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-contain" />
                  </span>
                  <span className="block p-5">
                    <span className="block text-lg font-heading font-bold text-gray-900 group-hover:text-primary-700"><T>{video.title}</T></span>
                    <span className="block mt-2 text-gray-600"><T>{video.description}</T></span>
                    <span className="block mt-3 text-sm text-gray-500"><T>{`${video.durationLabel}, no sound`}</T></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="max-w-5xl mx-auto mt-12 flex flex-col sm:flex-row gap-3">
            <Link href="/contact" className="btn-primary"><T>Book an Inspection</T></Link>
            <Link href="/video-review" className="btn-secondary"><T>Get a Free Video Second Opinion</T></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

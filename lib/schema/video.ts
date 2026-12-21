import { BUSINESS_ID } from '@/lib/schema/business'
import { type InspectionVideo, absoluteUrl, videoPagePath } from '@/lib/videos'

/** VideoObject for a watch page. Every value repeats what the page itself shows. */
export function videoObjectSchema(video: InspectionVideo) {
  const pageUrl = absoluteUrl(videoPagePath(video))
  return {
    '@type': 'VideoObject',
    '@id': `${pageUrl}#video`,
    name: video.title,
    description: video.description,
    thumbnailUrl: [absoluteUrl(video.poster)],
    uploadDate: video.uploadDate,
    duration: video.duration,
    contentUrl: absoluteUrl(video.file),
    width: video.width,
    height: video.height,
    inLanguage: 'en-US',
    isFamilyFriendly: true,
    publisher: { '@id': BUSINESS_ID },
    mainEntityOfPage: pageUrl,
  }
}

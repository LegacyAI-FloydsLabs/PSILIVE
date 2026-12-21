import { NextResponse } from 'next/server'
import packageJson from '../../../package.json'

/** Lets anyone confirm which site version and commit are running. Holds no secrets. */
export function GET() {
  return NextResponse.json({
    version: packageJson.version,
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
  })
}

import type { RequestHandler } from 'express'
// Named middlewares: Vercel's TypeScript build rejects helmet's default import as "not callable"
import {
  contentSecurityPolicy, crossOriginOpenerPolicy, crossOriginResourcePolicy, originAgentCluster,
  referrerPolicy, strictTransportSecurity, xContentTypeOptions, xDnsPrefetchControl, xDownloadOptions,
  xFrameOptions, xPermittedCrossDomainPolicies, xPoweredBy, xXssProtection,
} from 'helmet'

export function securityHeaders(): RequestHandler[] {
  return [
    contentSecurityPolicy({
      directives: {
        'script-src': ["'self'"],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com'],
        'img-src': ["'self'", 'data:', 'https://*.public.blob.vercel-storage.com'],
        // Would break plain http on a developer's machine
        'upgrade-insecure-requests': process.env.NODE_ENV === 'production' ? [] : null,
      },
    }),
    crossOriginOpenerPolicy(), crossOriginResourcePolicy(), originAgentCluster(), referrerPolicy(),
    strictTransportSecurity(), xContentTypeOptions(), xDnsPrefetchControl(), xDownloadOptions(),
    xFrameOptions(), xPermittedCrossDomainPolicies(), xPoweredBy(), xXssProtection(),
  ]
}

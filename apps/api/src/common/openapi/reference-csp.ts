/**
 * Content-Security-Policy of the Scalar reference pages: /docs and the
 * reference of Better Auth. It repeats the defaults of
 * `app.useSecurityHeaders()` (not exported by NestJS) with two changes:
 * - `script-src`: Scalar's scripts load from its CDN and initialize inline, so
 *   they are allowed by a nonce instead of `'unsafe-inline'`.
 * - `frame-src`: Scalar previews HTML responses in a `blob:` iframe. A `blob:`
 *   document inherits this policy, so its scripts stay blocked.
 * `frame-ancestors 'self'` is kept, like `X-Frame-Options: SAMEORIGIN`: the pages
 * cannot be embedded from another origin, such as the preview panel of an IDE.
 */
export function referenceCsp(nonce: string) {
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "font-src 'self' https: data:",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "frame-src 'self' blob:",
    "img-src 'self' data:",
    "object-src 'none'",
    `script-src 'self' 'nonce-${nonce}'`,
    "script-src-attr 'none'",
    "style-src 'self' https: 'unsafe-inline'",
    'upgrade-insecure-requests',
  ].join(';')
}

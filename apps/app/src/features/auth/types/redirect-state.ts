import type { Location } from 'react-router'

/** Location state that sign-in receives from a private page, to return to it once there is a session. */
export type RedirectState = { from?: Location } | null

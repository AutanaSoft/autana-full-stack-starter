/** How a status reads at a glance: working, partly working or not working. */
export type HealthTone = 'up' | 'degraded' | 'down'

/** A status as the interface shows it. */
export type HealthStatus = {
  tone: HealthTone
  label: string
}

/** The status of a health route, with a sentence that explains what it means. */
export type ServiceStatus = HealthStatus & {
  description: string
}

/** A dependency checked by GET ready. */
export type Dependency = {
  /** Key of the check in the response, such as `database`. */
  key: string
  name: string
  status: ServiceStatus
}

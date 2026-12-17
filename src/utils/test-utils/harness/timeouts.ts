/**
 * How long to wait for something that happens only once the app has loaded the route it needs. Vitest waits one second
 * by default, which is enough on a warm machine and not always enough in CI, where a route is loaded for the first
 * time.
 */
export const appStartTimeout = 15_000;

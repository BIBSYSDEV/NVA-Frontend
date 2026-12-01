import { afterEach } from 'vitest';

/**
 * Puts the url back after each test, since `renderApp` sets it on the browser's own history and nothing else does.
 *
 * NOTE: Without this a test that never names a url inherits the one before it. `renderWithProviders` looks safe, since
 * `MemoryRouter` keeps the router out of the browser's history, but the app reads `window.location` directly in places
 * — `getCurrentPath` and `getMaintenanceInfo` among them — and those would read the url the previous test left.
 */
afterEach(() => {
  window.history.pushState(null, '', '/');
});

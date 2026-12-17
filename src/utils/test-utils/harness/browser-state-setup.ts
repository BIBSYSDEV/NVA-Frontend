import { afterEach } from 'vitest';

/**
 * Puts the browser back the way the test found it. Everything here is shared by every test in a file, and the url by
 * every file, so whatever one test leaves behind is what the next one starts from.
 *
 * The url: `renderApp` sets it on the browser's own history and nothing else puts it back. `renderWithProviders` looks
 * safe, since `MemoryRouter` keeps the router out of that history, but the app reads `window.location` directly in
 * places — `getCurrentPath` and `getMaintenanceInfo` among them — and those would read the url the previous test left.
 *
 * Storage: the app writes to both. `useAuthentication` puts the path to come back to in `localStorage` when a user
 * signs out, and `getMaintenanceInfo` notes an acknowledged maintenance page in `sessionStorage`. A test that signed
 * out at one page would otherwise send a later test somewhere it never asked to go.
 */
afterEach(() => {
  window.history.pushState(null, '', '/');
  localStorage.clear();
  sessionStorage.clear();
});

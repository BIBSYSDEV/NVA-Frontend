import { render } from 'vitest-browser-react';
import { App } from '../../../App';
import { AppProviders } from '../../../AppProviders';
import { createStore, RootState } from '../../../redux/store';
import { CustomUserAttributes } from '../../../types/user.types';
import { setSignedInUser, setSignedOut } from './auth';
import { testQueryOptions } from './query-options';

interface RenderAppOptions {
  /**
   * The state the store starts from. Any slice left out starts from its own initial state.
   *
   * NOTE: The user is left out of the type here because user data must be fetched from the auth token and not from the
   * state. Setting it here would be overwritten when somebody is signed in, and left in place when nobody is — neither
   * ideal. Use the `user` option instead of putting user in preloaded state.
   */
  preloadedState?: Partial<Omit<RootState, 'user'>>;
  /** The url the app starts at. */
  route?: string;
  /**
   * Who the app renders for. Left out it is the default user, and `null` means not signed in.
   * `userWithRoles` builds the claims for a test about what a particular role may do.
   *
   * NOTE: On a page that is not public, `null` sends the app to the signed out page as soon as it asks the api for
   * anything, since a request without a token is what triggers the redirect. The navigation takes the test page with
   * it, so the run halts instead of failing the test — {@link import('./navigation-setup') | navigation-setup} is
   * what names the cause in the output.
   */
  user?: CustomUserAttributes | null;
}

/**
 * Renders the whole app the way [src/index.tsx](../../../index.tsx) does, at a url the test decides. It is for the
 * tests that need everything around them — routing, the header, the store the app fills itself — rather than one
 * component on its own.
 *
 * The app behaves as it does in production, except where a test needs otherwise: retries are off, since a mocked
 * request answers the same way every time and a failed one would only make the test slow.
 *
 * The user is the one {@link import('./auth-setup') | auth-setup} signed in, unless the test names another with
 * `user`.
 *
 * NOTE: A test says what data it wants through its msw handlers. The query client belongs to the app, so a test
 * cannot put data straight into the cache — it has to answer the request, the way a real API would.
 *
 * The url is set on the browser's own history rather than handed to a router. `App` builds its own
 * `createBrowserRouter`, which reads `window.location`, so a router wrapped around the app would be ignored.
 *
 * @returns What `render` returns, plus the store, so a test can dispatch to it or read it back.
 */
export const renderApp = async ({ preloadedState, route = '/', user }: RenderAppOptions = {}) => {
  const store = createStore(preloadedState);

  // NOTE: Left out, the user stays the one the setup file signed in. Only an explicit `user` changes that, which is why
  // `null` is told apart from `undefined` here: `null` is the test saying it wants nobody signed in.
  if (user === null) {
    setSignedOut();
  } else if (user) {
    setSignedInUser(user);
  }

  window.history.pushState(null, '', route);

  const result = await render(
    <AppProviders store={store} queryOptions={testQueryOptions}>
      <App />
    </AppProviders>
  );

  return { ...result, store };
};

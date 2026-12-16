import { beforeEach, vi } from 'vitest';
import { setSignedInUser } from './auth';

/**
 * Keeps the app's dealings with Cognito inside the test, by replacing the three things it uses from Amplify's auth
 * module. `fetchAuthSession` is how the app reads who is signed in, and the `beforeEach` below is what answers it.
 *
 * In the regular app, `signInWithRedirect` and `signOut` hand the page over to Cognito by navigating the browser.
 * Mocked, that navigation never happens, and a test about signing out can read `vi.mocked(signOut)` to see that the app
 * asked for it.
 *
 * The rest of the module is not mocked, so anything else the app imports from it is the real thing.
 */
vi.mock('aws-amplify/auth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('aws-amplify/auth')>()),
  fetchAuthSession: vi.fn(),
  signInWithRedirect: vi.fn(),
  signOut: vi.fn(),
}));

/**
 * Signs every browser test in as the default user. The mock above only replaces `fetchAuthSession` — it has no answer
 * of its own until {@link import('./auth') | setSignedInUser} gives it one, and an app that gets no answer finds
 * nobody signed in.
 *
 * NOTE: The two lines undo different things. Clearing forgets the calls, so a test that counts them, like the one
 * reading `vi.mocked(signOut)`, does not count the previous test's too. `setSignedInUser` puts the answer back to the
 * default user, so the user one test signs in as does not carry over to the next.
 */
beforeEach(() => {
  vi.clearAllMocks();
  setSignedInUser();
});

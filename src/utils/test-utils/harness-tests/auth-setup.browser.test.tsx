import { signInWithRedirect, signOut } from 'aws-amplify/auth';
import { describe, expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { dataTestId } from '../../dataTestIds';
import { UrlPathTemplate } from '../../urlPaths';
import { renderApp } from '../harness/renderApp';
import { appStartTimeout } from '../harness/timeouts';
import { waitForAppToRender } from '../harness/wait-for-app-to-render';

/**
 * NOTE: The two tests cover one mocked call each, for the same reason: the app hands the page to Cognito by navigating
 * the browser, and a navigation is not a request, so msw cannot stop it.
 *
 * NOTE: A missing mock does not fail a test in the usual way. The navigation takes the test page with it, so the
 * assertions never run — vitest reports `Cannot connect to the iframe` and abandons the rest of the file. What these
 * tests do is get the app to make each of the two mocked calls, so that the day a mock goes away, something is there
 * to go wrong.
 */
describe('auth-setup', () => {
  test('keeps signing out inside the test instead of handing the page to Cognito', async () => {
    await renderApp();

    await page.getByTestId(dataTestId.header.menuButton).click();
    await page.getByTestId(dataTestId.header.logOutLink).click();

    await expect.poll(() => vi.mocked(signOut).mock.calls.length, { timeout: appStartTimeout }).toBe(1);
    await waitForAppToRender();
  });

  // NOTE: The login page asks to sign in while it renders, so nobody has to press anything here.
  test('keeps signing in inside the test instead of handing the page to Cognito', async () => {
    await renderApp({ user: null, route: UrlPathTemplate.Login });

    await expect.poll(() => vi.mocked(signInWithRedirect).mock.calls.length, { timeout: appStartTimeout }).toBe(1);
    await waitForAppToRender();
  });
});

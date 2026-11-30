import { expect } from 'vitest';
import { page } from 'vitest/browser';

/**
 * Waits for the app to finish starting. `renderApp` returns as soon as the first render is on screen, showing a loading
 * spinner. The header only appears once it has fetched the user, which is what makes it the signal to wait for.
 *
 * NOTE: Starting the whole app gets longer than the one second an assertion waits by default, on a busy machine with
 * every other test file doing the same. The wait is only spent when the app is slow, and a timeout here says the app
 * never came up, which is worth five seconds to be sure of.
 */
export const waitForAppToRender = () => expect.element(page.getByRole('banner'), { timeout: 5000 }).toBeVisible();

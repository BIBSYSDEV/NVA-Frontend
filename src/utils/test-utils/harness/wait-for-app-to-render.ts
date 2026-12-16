import { expect } from 'vitest';
import { page } from 'vitest/browser';
import { appStartTimeout } from './timeouts';

/**
 * Waits for the app to finish starting. `renderApp` returns as soon as the first render is on screen, showing a loading
 * spinner. The header only appears once it has fetched the user, which is what makes it the signal to wait for.
 */
export const waitForAppToRender = () =>
  expect.element(page.getByRole('banner'), { timeout: appStartTimeout }).toBeVisible();

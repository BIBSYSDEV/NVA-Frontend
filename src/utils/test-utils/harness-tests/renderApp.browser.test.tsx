import { describe, expect, test } from 'vitest';
import { RoleName } from '../../../types/user.types';
import { UrlPathTemplate } from '../../urlPaths';
import { defaultUserAttributes, userWithRoles } from '../harness/auth';
import { renderApp } from '../harness/renderApp';
import { waitForAppToRender } from '../harness/wait-for-app-to-render';

describe('renderApp', () => {
  test('renders the app itself, not the spinner it starts out as', async () => {
    await renderApp();
    await waitForAppToRender();
  });

  test('starts the store from the preloaded state', async () => {
    const { store } = await renderApp({ preloadedState: { resources: { 'a-key': 'a value' } } });

    await waitForAppToRender();
    expect(store.getState().resources['a-key']).toBe('a value');
  });

  // NOTE: These read the store once the app is up rather than polling it. `App` dispatches the user before it stops
  // showing the spinner, so the header being there means the store already holds whoever was signed in.
  test('signs the user in the way the app does when it starts, through the token', async () => {
    const { store } = await renderApp();

    await waitForAppToRender();
    expect(store.getState().user?.givenName).toBe('Test');
    expect(store.getState().user?.isCreator).toBe(true);
  });

  test('signs in the user the test names instead of the default one', async () => {
    const { store } = await renderApp({
      user: { ...defaultUserAttributes, 'custom:firstName': 'Kari' },
    });

    await waitForAppToRender();
    expect(store.getState().user?.givenName).toBe('Kari');
  });

  test('gives the user the roles the test asks for', async () => {
    const { store } = await renderApp({ user: userWithRoles(RoleName.NviCurator) });

    await waitForAppToRender();
    expect(store.getState().user?.isNviCurator).toBe(true);
    expect(store.getState().user?.isCreator).toBe(false);
  });

  test('renders for a visitor who is not signed in', async () => {
    const { store } = await renderApp({ user: null });

    await waitForAppToRender();
    expect(store.getState().user).toBeNull();
  });

  // NOTE: Both of these wait for the app to come up before reading the url. `pushState` has already set it by the time
  // `renderApp` returns, so an assertion made right away would hold even if the app then sent the page somewhere else,
  // which is the one failure these tests exist to catch.
  test('stays at the given url once the app has come up', async () => {
    await renderApp({ route: UrlPathTemplate.Search });

    await waitForAppToRender();
    expect(window.location.pathname).toBe(UrlPathTemplate.Search);
  });

  // NOTE: This one reads the url without rendering anything, and only means something directly after the test above,
  // which left the browser at the search page. It is the test order that makes it an answer to whether a url outlives
  // the test that set it.
  test('puts the url back for the next test', () => {
    expect(window.location.pathname).toBe(UrlPathTemplate.Root);
  });

  test('stays at the root when no url is given', async () => {
    await renderApp();

    await waitForAppToRender();
    expect(window.location.pathname).toBe(UrlPathTemplate.Root);
  });
});

import { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { render } from 'vitest-browser-react';
import { AppProviders } from '../../../AppProviders';
import { createStore, RootState } from '../../../redux/store';
import { testQueryOptions } from './query-options';

interface RenderWithProvidersOptions {
  /** The state the store starts from. Any slice left out starts from its own initial state. */
  preloadedState?: Partial<RootState>;
  /** The url the component renders at, for components that read the location or render links. */
  route?: string;
}

/**
 * Renders one component in the surroundings the app gives it: the Redux store, react-query, the MUI theme, i18n and a
 * router.
 *
 * Those surroundings behave as they do in production, except where a test needs otherwise: retries are off, since a
 * mocked request answers the same way every time and a failed one would only make the test slow.
 *
 * NOTE: A test says what data it wants through its msw handlers. The query client belongs to the app, so a test
 * cannot put data straight into the cache — it has to answer the request, the way a real API would.
 *
 * @param ui The component to render.
 * @param options Where to render it, and the state to render it in.
 * @returns What `render` returns, plus the store, so a test can dispatch to it or read it back.
 */
export const renderWithProviders = async (ui: ReactNode, options: RenderWithProvidersOptions = {}) => {
  const { preloadedState, route = '/' } = options;
  const store = createStore(preloadedState);

  const Providers = ({ children }: { children: ReactNode }) => (
    <AppProviders store={store} queryOptions={testQueryOptions}>
      <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
    </AppProviders>
  );

  const result = await render(ui, { wrapper: Providers });

  return { ...result, store };
};

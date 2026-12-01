import { HttpNetworkFrame } from 'msw/experimental';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './server';
import { failForUnhandledRequests, refuseUnhandledRequest } from './unhandled-requests';

beforeAll(() => {
  server.listen({
    // NOTE: Unlike the browser, nothing here fetches anything but the code under test, so every unhandled request is
    // one the test should know about, and none of them is let through.
    onUnhandledFrame({ frame, defaults }) {
      defaults.error();

      if (frame instanceof HttpNetworkFrame) {
        refuseUnhandledRequest(frame.data.request);
      }
    },
  });
});

// NOTE: A test may add a handler of its own with server.use(). Without this reset that handler would still be in place
// in the next test, which fails depending on the order the tests ran in. The reset comes first, since the report throws.
afterEach(() => {
  server.resetHandlers();
  failForUnhandledRequests();
});

afterAll(() => {
  server.close();
});

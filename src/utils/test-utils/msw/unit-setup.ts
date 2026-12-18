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

      // NOTE: Only a frame that is not an http request gets this far, since refuseUnhandledRequest always throws.
      // Throwing here too is what keeps the promise above: msw lets a frame through when the callback returns without
      // throwing
      throw new Error('No msw handler covers this connection');
    },
  });
});

// NOTE: A test may add a handler of its own with server.use(). Without this reset that handler would still be in place
// in the next test, which fails depending on the order the tests ran in. The reset comes first, since the report throws.
//
// NOTE: No barrier here, unlike the browser. `setupServer` decides whether a request is handled in the same process
// that sent it, with no message to wait for, so a request is recorded before the test that sent it can end.
afterEach(() => {
  server.resetHandlers();
  failForUnhandledRequests();
});

afterAll(() => {
  server.close();
});

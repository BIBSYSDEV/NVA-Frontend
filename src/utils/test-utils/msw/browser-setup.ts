import { HttpNetworkFrame } from 'msw/experimental';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { worker } from './browser';
import { failForUnhandledRequests, refuseUnhandledRequest } from './unhandled-requests';

// NOTE: In the browser the worker intercepts everything the page fetches, not only calls to the API. Holding all of it
// to the policy would fail every test before it ran, so only a request leaving the page's origin counts. That is also
// why `VITE_API_HOST` is set in `.env.test`: without it `API_URL` is empty, the app's own requests are relative, and an
// unhandled one would look like one of the page's own.
const isRequestLeavingPage = (request: Request) => new URL(request.url).origin !== location.origin;

beforeAll(async () => {
  await worker.start({
    quiet: true,
    onUnhandledFrame({ frame, defaults }) {
      if (frame instanceof HttpNetworkFrame && isRequestLeavingPage(frame.data.request)) {
        defaults.error();
        refuseUnhandledRequest(frame.data.request);
      }
    },
  });
});

// NOTE: A test may add a handler of its own with worker.use(). Without this reset that handler would still be in place
// in the next test, which fails depending on the order the tests ran in.
//
// NOTE: The reset comes first, since the report throws. Leaving the handlers behind would turn one missing handler into
// a second failure in the test after it.
afterEach(() => {
  worker.resetHandlers();
  failForUnhandledRequests();
});

afterAll(() => {
  worker.stop();
});

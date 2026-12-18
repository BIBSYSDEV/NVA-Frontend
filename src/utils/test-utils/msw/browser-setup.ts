import { HttpNetworkFrame } from 'msw/experimental';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { worker } from './browser';
import { waitForRequestsToBeRecorded } from './request-barrier';
import { failForUnhandledRequests, refuseUnhandledRequest } from './unhandled-requests';

// NOTE: In the browser the worker intercepts everything the page fetches, not only calls to the API. Holding all of it
// to the policy would fail every test before it ran, so only a request leaving the page's origin counts. That is also
// why `VITE_API_HOST` has to be set in `.env.test`: with an empty `API_URL` the app's own requests would be relative,
// and an unhandled one would look like one of the page's own. `urls.ts` stops the run when it is missing rather than
// let that happen quietly.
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
// NOTE: The wait comes first, so a request the test's own handler was meant to answer still finds it. Both the reset
// and the report are in the finally, since the wait is a place this can throw, and leaving either one undone would
// carry a handler, or an unreported request, into the test after this one.
afterEach(async () => {
  try {
    await waitForRequestsToBeRecorded();
  } finally {
    worker.resetHandlers();
    failForUnhandledRequests();
  }
});

afterAll(() => {
  worker.stop();
});

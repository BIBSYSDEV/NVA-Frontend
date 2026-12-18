import { HttpNetworkFrame } from 'msw/experimental';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { worker } from './browser';
import { waitForRequestsToBeRecorded } from './request-barrier';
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

// NOTE: waitForRequestsToBeRecorded is used to ensure all requests already made are recorded before the test is over.
// It comes before the reset, so that a request the test's own worker.use() handler was meant to answer still finds it.
//
// NOTE: Both the reset and the report are in the finally, since waiting is a new place this can throw. Leaving either
// one undone would carry a handler, or an unreported request, into the test after this one.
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

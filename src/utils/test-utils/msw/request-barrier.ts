import { http, HttpResponse } from 'msw';
import { apiBaseUrl } from './urls';

/**
 * A url that exists only to mark a place in the queue of requests the worker has handed to the page. Nothing in the app
 * calls it, and no test asserts on it.
 */
const barrierUrl = `${apiBaseUrl}/request-barrier`;

/**
 * Answers the barrier request. It goes in the list `setupWorker` is built with rather than in the shared handlers,
 * which are the endpoints the app calls. Being in that list is also what keeps it alive through `resetHandlers()`.
 */
export const barrierHandler = http.get(barrierUrl, () => new HttpResponse(null, { status: 204 }));

/**
 * Waits until the page has been told about every request the worker has already taken in.
 *
 * The page, not the worker, decides whether a request is handled: the worker posts the request over and waits for an
 * answer, and that is where it is recorded. So a request the test never waited for can be recorded after the next test
 * has started, and be blamed on it.
 */
export const waitForRequestsToBeRecorded = async () => {
  await fetch(barrierUrl);
};

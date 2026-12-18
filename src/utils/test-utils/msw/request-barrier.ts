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

export const waitForRequestsToBeRecorded = async () => {
  await fetch(barrierUrl);
};

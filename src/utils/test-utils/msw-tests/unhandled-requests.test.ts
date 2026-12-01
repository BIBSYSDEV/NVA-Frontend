import { describe, expect, test } from 'vitest';
import { expectUnhandledRequests, failForUnhandledRequests, recordUnhandledRequest } from '../msw/unhandled-requests';
import { unhandledUrl } from '../msw/urls';

// NOTE: This one is its own fixture. The report is expected to carry the name of the test that made the request, so
// the name has to be in hand to assert on, and naming the test from the same constant keeps the two in step.
const saysWhichTestToAddAHandlerFor = 'says which test to add a handler for';

/**
 * These call the policy's own functions rather than sending a request, since what is being tested is the report it
 * writes, not the interception. `browser-setup` is what ties the two together.
 */
describe('the unhandled request policy', () => {
  test('names the method and the endpoint it could not answer', () => {
    recordUnhandledRequest(new Request(unhandledUrl, { method: 'POST' }));

    expect(failForUnhandledRequests).toThrow(`POST ${unhandledUrl}`);
  });

  test(saysWhichTestToAddAHandlerFor, () => {
    recordUnhandledRequest(new Request(unhandledUrl));

    expect(failForUnhandledRequests).toThrow(saysWhichTestToAddAHandlerFor);
  });

  test('keeps quiet when the test is meant to leave a request unanswered', () => {
    expectUnhandledRequests();
    recordUnhandledRequest(new Request(unhandledUrl));

    expect(failForUnhandledRequests).not.toThrow();
  });

  // NOTE: Without this, one missing handler would fail every test after it as well
  test('forgets only fails once for each unhandled request', () => {
    recordUnhandledRequest(new Request(unhandledUrl));
    expect(failForUnhandledRequests).toThrow();

    expect(failForUnhandledRequests).not.toThrow();
  });
});

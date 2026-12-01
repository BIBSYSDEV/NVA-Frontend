import { describe, expect, test } from 'vitest';
import { expectUnhandledRequests, failForUnhandledRequests, recordUnhandledRequest } from '../msw/unhandled-requests';
import { unhandledUrl } from '../msw/urls';

// NOTE: These two are their own fixtures. The report is expected to carry the name of the test that made the request,
// so the name has to be in hand to assert on, and naming the test from the same constant keeps the two in step.
const saysWhichTestToAddAHandlerFor = 'says which test to add a handler for';
const recordsTheTestThatMadeTheRequest = 'records the test that made the request';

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

  // NOTE: This test is dependent on the one underneath. The first test is just the setup and the second actually
  // performs the test - verifying that the test that adds the request is recorded
  test(recordsTheTestThatMadeTheRequest, () => {
    recordUnhandledRequest(new Request(unhandledUrl));
  });

  // Tests setup from the test above
  test('blames the test that made the request, not the one reporting it', () => {
    expect(failForUnhandledRequests).toThrow(recordsTheTestThatMadeTheRequest);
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

import { afterEach, describe, expect, test, vi } from 'vitest';
import { waitForRequestsToBeRecorded } from '../msw/request-barrier';
import { failForUnhandledRequests } from '../msw/unhandled-requests';
import { unhandledUrl } from '../msw/urls';

// NOTE: This one is its own fixture. What is being tested is which test the report names, so the name has to be in hand
// to assert on, and naming the test from the same constant keeps the two in step.
const blamesTheTestThatSentIt = 'blames the test that sent a request it never waited for';

describe('the request barrier', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test(blamesTheTestThatSentIt, async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    void fetch(unhandledUrl);

    await waitForRequestsToBeRecorded();

    expect(failForUnhandledRequests).toThrow(blamesTheTestThatSentIt);
  });
});

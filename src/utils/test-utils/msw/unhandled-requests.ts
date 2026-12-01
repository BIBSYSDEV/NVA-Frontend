import { expect } from 'vitest';

interface UnhandledRequest {
  method: string;
  url: string;
  /** The test that was running when the request went out, which is not always the one that has to report it. */
  testName: string;
}

let unhandledRequests: UnhandledRequest[] = [];
let testAllowedToLeaveRequestsUnhandled: string | undefined;

const currentTestName = () => expect.getState().currentTestName ?? 'no test';

/**
 * Remembers a request no handler answered, so that {@link failForUnhandledRequests} can report it.
 *
 * NOTE: The test name is taken here rather than when it is reported. A request made late in a test can arrive after it
 * has finished, and would otherwise be blamed on whichever test came next.
 */
export const recordUnhandledRequest = ({ method, url }: Request) => {
  unhandledRequests.push({ method, url, testName: currentTestName() });
};

/**
 * Records the request and refuses it by throwing, for an `onUnhandledFrame` callback to call. This is what prevents an
 * unhandled call to reach the internet.
 */
export const refuseUnhandledRequest = (request: Request): never => {
  recordUnhandledRequest(request);

  throw new Error(`No msw handler covers ${request.method} ${request.url}`);
};

/**
 * Lets the current test send requests no handler covers, for the tests of this policy itself.
 */
export const expectUnhandledRequests = () => {
  testAllowedToLeaveRequestsUnhandled = currentTestName();
};

/**
 * Fails a test if any request went unanswered, naming the test that made it, and forgets what it reported.
 */
export const failForUnhandledRequests = () => {
  const toReport = unhandledRequests.filter(({ testName }) => testName !== testAllowedToLeaveRequestsUnhandled);

  unhandledRequests = [];
  testAllowedToLeaveRequestsUnhandled = undefined;

  if (toReport.length === 0) {
    return;
  }

  const lines = toReport.map(({ method, url, testName }) => `  ${method} ${url}\n    made by: ${testName}`);

  throw new Error(
    `No msw handler answered these requests:\n${lines.join('\n')}\n` +
      'Add a handler for the endpoint, or call expectUnhandledRequests() in a test that means to leave one unanswered.'
  );
};

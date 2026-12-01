import axios from 'axios';
import { describe, expect, test } from 'vitest';
import { expectUnhandledRequests } from '../msw/unhandled-requests';
import { unhandledUrl } from '../msw/urls';

/**
 * The shared setup in msw/unit-setup.ts fails a request no handler covers, instead of letting it go out to the real
 * network.
 *
 * The assertion is that the answer came from the server rather than from the network. The host in `unhandledUrl` does
 * not resolve, so a reply at all is proof that msw answered, where a server that was not running would leave the
 * request to fail on the name of the host.
 */
describe('the shared msw setup', () => {
  test('refuses a request that no handler covers', async () => {
    expectUnhandledRequests();

    await expect(axios.get(unhandledUrl)).rejects.toThrow('status code 500');
  });
});

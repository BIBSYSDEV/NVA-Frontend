import { AxiosResponse, isAxiosError } from 'axios';

/**
 * A value together with the ETag of the response it came from. The ETag is a concurrency token that the API expects
 * back as If-Match when the value is updated, so that an update cannot overwrite changes made by someone else in the
 * meantime. It is only available as a response header, so it is kept beside the value in order to survive in the
 * client state.
 *
 * The ETag is kept beside the value rather than on it, so that it cannot reach a request body by accident, and is
 * required rather than optional, so that an update cannot be written without deciding what to do about it.
 */
export interface WithEtag<T> {
  value: T;
  etag: string | undefined;
}

export const getEtagFromResponse = (response: AxiosResponse) => response.headers['etag'] as string | undefined;

export const withEtag = <T>(response: AxiosResponse<T>): WithEtag<T> => ({
  value: response.data,
  etag: getEtagFromResponse(response),
});

/**
 * Tells whether a write failed because someone else wrote first: 409 when it was created in the meantime, and 412
 * when the ETag sent as If-Match is no longer the one the API holds. Both are worth telling the user about, since
 * the write did not fail for a technical reason
 */
export const isConcurrentWriteError = (error: unknown) =>
  isAxiosError(error) && (error.response?.status === 409 || error.response?.status === 412);

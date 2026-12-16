import { AxiosResponse } from 'axios';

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

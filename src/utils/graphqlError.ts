import { ApolloError } from '@apollo/client';

/** The backend's numeric error code (`extensions.code`), if the server answered with one. */
export function getErrorCode(error: unknown): number | undefined {
  if (!(error instanceof ApolloError)) return undefined;
  const code = Number(error.graphQLErrors[0]?.extensions?.code);
  return Number.isNaN(code) ? undefined : code;
}

/** True when the request never got an answer: offline, DNS, server down. An HTTP error status is an answer. */
export function isConnectionError(error: unknown): boolean {
  if (!navigator.onLine) return true;
  return error instanceof ApolloError && Boolean(error.networkError) && !('statusCode' in error.networkError!);
}

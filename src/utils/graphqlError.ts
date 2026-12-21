import { ApolloError } from '@apollo/client';

/** A numeric value from the first GraphQL error's `extensions`, if the server answered with one. */
export function getErrorNumber(error: unknown, name: string): number | undefined {
  if (!(error instanceof ApolloError)) return undefined;
  const value = Number(error.graphQLErrors[0]?.extensions?.[name]);
  return Number.isNaN(value) ? undefined : value;
}

/** The backend's numeric error code (`extensions.code`), if the server answered with one. */
export const getErrorCode = (error: unknown) => getErrorNumber(error, 'code');

/** True when the request never got an answer: offline, DNS, server down. An HTTP error status is an answer. */
export function isConnectionError(error: unknown): boolean {
  if (!navigator.onLine) return true;
  return error instanceof ApolloError && Boolean(error.networkError) && !('statusCode' in error.networkError!);
}

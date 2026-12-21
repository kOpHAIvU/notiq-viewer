type Variables = Record<string, unknown>;

/** Answers one operation: the `data` to return (with `extensions` to add some to the response), or throw a `GraphqlFailure` / any error for a failed request. */
export type GraphqlHandler = (variables: Variables) => Record<string, unknown>;

/** The backend refusing a request with an error code. */
export class GraphqlFailure extends Error {
  public constructor(
    public code: number,
    public extensions: Variables = {},
  ) {
    super(`Error ${code}`);
  }
}

/** Page as the backend sends it. */
export const makePage = (fields: Record<string, unknown> = {}) => ({
  __typename: 'Page',
  id: 'p1',
  parentId: null,
  position: 'a0',
  title: 'Roadmap',
  icon: null,
  coverUrl: null,
  isFavorite: false,
  hasChildren: false,
  fullWidth: false,
  trashedAt: null,
  updatedAt: '2026-12-20T10:00:00Z',
  ancestors: [],
  ...fields,
});

/**
 * Replaces `fetch` with a fake backend, keyed by operation name, so tests run the real Apollo client and cache.
 * Returns the requests received, in order.
 */
export function mockGraphql(handlers: Record<string, GraphqlHandler>) {
  const requests: { name: string; variables: Variables }[] = [];

  vi.stubGlobal('fetch', (_url: string, init: RequestInit) => {
    const { operationName: name, variables } = JSON.parse(init.body as string) as {
      operationName: string;
      variables: Variables;
    };
    requests.push({ name, variables });

    let body: unknown;
    try {
      if (!handlers[name]) throw new Error(`No handler for ${name}`);
      const { extensions, ...data } = handlers[name](variables);
      body = { data, extensions };
    } catch (error) {
      if (!(error instanceof GraphqlFailure)) return Promise.reject(error as Error);
      body = {
        data: null,
        errors: [{ message: error.message, extensions: { ...error.extensions, code: error.code } }],
      };
    }
    return Promise.resolve(new Response(JSON.stringify(body)));
  });

  return requests;
}

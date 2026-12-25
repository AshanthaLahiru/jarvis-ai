export interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string; extensions?: { code?: string } }>;
}

export class GraphQLRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GraphQLRequestError";
  }
}

export async function graphqlRequest<T>(
  url: string,
  query: string,
  variables?: Record<string, unknown>
): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query, ...(variables ? { variables } : {}) })
  });
  if (!response.ok) throw new GraphQLRequestError(`Request failed with status ${response.status}`);
  const result = (await response.json()) as GraphQLResponse<T>;
  if (result.errors?.length) throw new GraphQLRequestError(result.errors[0]!.message);
  if (!result.data) throw new GraphQLRequestError("The server returned no task data");
  return result.data;
}

import type { CafeRef, Review } from "../types.ts";
import type { TypedDocumentString } from "./generated/graphql.ts";

/** What the API puts in a GraphQL error's `extensions`. */
export interface ErrorExtensions {
  code: string;
  /** HTTP-style status: 401, 403, 404, 409, ... */
  status: number;
  /** On a review edit conflict: the latest saved version. */
  current?: Review;
  /** On a duplicate cafe: the cafe that already exists. */
  existing?: CafeRef;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly extensions: ErrorExtensions,
  ) {
    super(message);
  }

  get status() {
    return this.extensions.status;
  }
}

interface GraphQLResponse<TResult> {
  data?: TResult;
  errors?: { message: string; extensions?: Partial<ErrorExtensions> }[];
}

/** Variables are required only for operations that declare some. */
type VariablesArg<TVariables> = TVariables extends { [key: string]: never } ? [] : [variables: TVariables];

/**
 * Run a typed GraphQL operation against the API. The result and variable types come from the
 * document, which codegen generates from the schema. Throws ApiError with the server's message.
 */
export async function gql<TResult, TVariables>(
  document: TypedDocumentString<TResult, TVariables>,
  ...[variables]: VariablesArg<TVariables>
): Promise<TResult> {
  const res = await fetch("/api/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query: document.toString(), variables }),
    credentials: "same-origin",
  });
  const body: GraphQLResponse<TResult> = await res.json().catch(() => ({}));
  const error = body.errors?.[0];
  if (error) {
    const { code = "INTERNAL_SERVER_ERROR", status = 500, ...details } = error.extensions ?? {};
    throw new ApiError(error.message, { code, status, ...details });
  }
  if (!res.ok || !body.data) {
    throw new ApiError(res.statusText || "Request failed", { code: "HTTP_ERROR", status: res.status });
  }
  return body.data;
}

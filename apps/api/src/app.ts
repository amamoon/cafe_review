import express, { type Request, type Response } from "express";
import cookieParser from "cookie-parser";
import { readFileSync } from "node:fs";
import { createSchema, createYoga, maskError as defaultMaskError, type MaskError } from "graphql-yoga";
import { GraphQLError } from "graphql";
import type { DB } from "./db.ts";
import { AppError } from "./errors.ts";
import { buildContext, type Context } from "./graphql/context.ts";
import { resolvers } from "./graphql/resolvers.ts";
import { createAuthService } from "./services/auth_service.ts";
import { createCafeService } from "./services/cafe_service.ts";
import type { FetchFn } from "./utils/map_utils.ts";
import { createReviewService } from "./services/review_service.ts";

export const GRAPHQL_PATH = "/api/graphql";

const typeDefs = readFileSync(new URL("./graphql/schema.graphql", import.meta.url), "utf8");

export interface AppOptions {
  /** Used for Google Maps lookups; tests pass a fake so they never touch the network. */
  fetch?: FetchFn;
}

export function createServices(db: DB, options: AppOptions = {}) {
  const auth = createAuthService(db);
  const reviews = createReviewService(db, { auth });
  const cafes = createCafeService(db, { fetch: options.fetch });
  return { auth, reviews, cafes };
}

export type Services = ReturnType<typeof createServices>;

/** Service errors become GraphQL errors with a code, an HTTP-style status and any details. */
const maskError: MaskError = (error, message, isDev) => {
  // Yoga wraps resolver errors in a GraphQLError. Check by shape rather than instanceof, because
  // graphql can be loaded twice (ESM and CommonJS) and the classes then differ.
  const original = error instanceof Error && "originalError" in error ? error.originalError : error;
  if (original instanceof AppError) {
    const wrapper = error as GraphQLError;
    return new GraphQLError(original.message, {
      nodes: wrapper.nodes,
      path: wrapper.path,
      extensions: { code: original.code, status: original.status, ...original.details },
    });
  }
  return defaultMaskError(error, message, isDev);
};

export function createApp(db: DB, options: AppOptions = {}) {
  const services = createServices(db, options);

  interface ServerContext {
    req: Request;
    res: Response;
  }

  const yoga = createYoga<ServerContext, Context>({
    graphqlEndpoint: GRAPHQL_PATH,
    schema: createSchema<ServerContext & Context>({ typeDefs, resolvers }),
    context: ({ req, res }) => buildContext(services, req, res),
    maskedErrors: { maskError },
    logging: process.env.NODE_ENV === "test" ? false : "warn",
  });

  const app = express();
  app.use(cookieParser());
  app.use(GRAPHQL_PATH, (req, res) => yoga.handle(req, res, { req, res }));
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: `Not found. The API is GraphQL at ${GRAPHQL_PATH}` });
  });
  return app;
}

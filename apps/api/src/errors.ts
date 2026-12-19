import type { CafeRef, ReviewForViewer } from "./types.ts";

/** Extra data some errors carry back to the client. */
export interface ErrorDetails {
  /** On a review edit conflict: the latest saved version. */
  current?: ReviewForViewer;
  /** On a duplicate cafe: the cafe that already exists. */
  existing?: CafeRef;
}

// Errors the services throw. They know nothing about GraphQL; app.ts turns each one into a
// GraphQL error whose extensions carry `code`, `status` and any details.

export class AppError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    /** Machine-readable code sent to clients, e.g. NOT_FOUND. */
    public readonly code: string,
    public readonly details?: ErrorDetails,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, "BAD_USER_INPUT");
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Please log in") {
    super(message, 401, "UNAUTHENTICATED");
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string) {
    super(message, 403, "FORBIDDEN");
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Not found") {
    super(message, 404, "NOT_FOUND");
  }
}

export class ConflictError extends AppError {
  constructor(message: string, details?: ErrorDetails) {
    super(message, 409, "CONFLICT", details);
  }
}

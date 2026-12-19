import type { Request, Response } from "express";
import { UnauthorizedError } from "../errors.ts";
import type { Services } from "../app.ts";
import type { Session } from "../services/auth_service.ts";
import type { User } from "../types.ts";

export const SESSION_COOKIE = "cafe_session";
const THIRTY_DAYS_MS = 1000 * 60 * 60 * 24 * 30;

export interface Context {
  services: Services;
  /** The logged-in user, if the request carries a valid session cookie. */
  user: User | undefined;
  sessionToken: string | undefined;
  startSession(session: Session): void;
  endSession(): void;
}

export function buildContext(services: Services, req: Request, res: Response): Context {
  const sessionToken: string | undefined = req.cookies?.[SESSION_COOKIE];
  return {
    services,
    sessionToken,
    user: services.auth.userForSession(sessionToken),
    startSession(session) {
      res.cookie(SESSION_COOKIE, session.token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: THIRTY_DAYS_MS,
      });
    },
    endSession() {
      res.clearCookie(SESSION_COOKIE);
    },
  };
}

export function requireUser(ctx: Context): User {
  if (!ctx.user) throw new UnauthorizedError();
  return ctx.user;
}

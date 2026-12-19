import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { queryOne, type DB } from "../db.ts";
import { ConflictError, UnauthorizedError } from "../errors.ts";
import type { User } from "../types.ts";
import { validate } from "../validation.ts";

const signupSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30)
    .regex(/^[a-zA-Z0-9_.-]+$/, "Username can use letters, numbers, _ . and -"),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

const loginSchema = z.object({ username: z.string().trim(), password: z.string() });

export type SignupInput = z.input<typeof signupSchema>;
export type LoginInput = z.input<typeof loginSchema>;

interface UserRow extends User {
  password_hash: string;
}

export interface Session {
  user: User;
  token: string;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(expected, actual);
}

export function createAuthService(db: DB) {
  function startSession(user: User): Session {
    const token = randomBytes(32).toString("hex");
    db.prepare("INSERT INTO sessions (token, user_id) VALUES (?, ?)").run(token, user.id);
    return { user, token };
  }

  return {
    signup(input: SignupInput): Session {
      const { username, password } = validate(signupSchema, input);
      if (queryOne(db, "SELECT 1 FROM users WHERE username = ?", username)) {
        throw new ConflictError("That username is taken");
      }
      const result = db
        .prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)")
        .run(username, hashPassword(password));
      return startSession({ id: Number(result.lastInsertRowid), username });
    },

    login(input: LoginInput): Session {
      const { username, password } = validate(loginSchema, input);
      const row = queryOne<UserRow>(
        db,
        "SELECT id, username, password_hash FROM users WHERE username = ?",
        username,
      );
      if (!row || !verifyPassword(password, row.password_hash)) {
        throw new UnauthorizedError("Wrong username or password");
      }
      return startSession({ id: row.id, username: row.username });
    },

    logout(token: string | undefined): void {
      if (token) db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    },

    userForSession(token: string | undefined): User | undefined {
      if (!token) return undefined;
      return queryOne<User>(
        db,
        "SELECT u.id, u.username FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?",
        token,
      );
    },

    findByUsername(username: string): User | undefined {
      return queryOne<User>(db, "SELECT id, username FROM users WHERE username = ?", username);
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;

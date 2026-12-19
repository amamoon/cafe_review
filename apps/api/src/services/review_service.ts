import { z } from "zod";
import { queryAll, queryOne, type DB } from "../db.ts";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../errors.ts";
import type { Review, ReviewForViewer, User } from "../types.ts";
import { validate } from "../validation.ts";
import type { AuthService } from "./auth_service.ts";

const reviewSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  body: z
    .string()
    .max(10_000)
    .nullish()
    .transform((body) => body ?? ""),
  rating: z.number().int().min(1).max(5),
});

const reviewUpdateSchema = reviewSchema.extend({ version: z.number().int() });

const usernameSchema = z.string().trim().min(1, "Enter a username");

export type ReviewInput = z.input<typeof reviewSchema>;
export type ReviewUpdateInput = z.input<typeof reviewUpdateSchema>;

interface IdRow {
  id: number;
}

type ReviewRow = Omit<Review, "collaborators">;

export function createReviewService(db: DB, deps: { auth: AuthService }) {
  function load(id: number): Review {
    const row = queryOne<ReviewRow>(
      db,
      `SELECT r.id, r.cafe_id AS cafeId, c.name AS cafeName, r.title, r.body, r.rating, r.version,
              r.created_at AS createdAt, r.updated_at AS updatedAt,
              r.owner_id AS ownerId, o.username AS ownerName,
              ub.username AS updatedByName
       FROM reviews r
       JOIN cafes c ON c.id = r.cafe_id
       JOIN users o ON o.id = r.owner_id
       JOIN users ub ON ub.id = r.updated_by
       WHERE r.id = ?`,
      id,
    );
    if (!row) throw new NotFoundError("Review not found");
    const collaborators = queryAll<User>(
      db,
      `SELECT u.id, u.username FROM review_collaborators rc
       JOIN users u ON u.id = rc.user_id WHERE rc.review_id = ? ORDER BY rc.added_at`,
      id,
    );
    return { ...row, collaborators };
  }

  function forViewer(review: Review, viewer: User): ReviewForViewer {
    const isOwner = review.ownerId === viewer.id;
    const canEdit = isOwner || review.collaborators.some((c) => c.id === viewer.id);
    return { ...review, isOwner, canEdit };
  }

  function loadFor(id: number, viewer: User) {
    return forViewer(load(id), viewer);
  }

  function requireOwner(review: ReviewForViewer, action: string) {
    if (!review.isOwner) throw new ForbiddenError(`Only the author can ${action}`);
  }

  return {
    get: loadFor,

    listForCafe(cafeId: number, viewer: User): ReviewForViewer[] {
      return queryAll<IdRow>(
        db,
        "SELECT id FROM reviews WHERE cafe_id = ? ORDER BY updated_at DESC, id DESC",
        cafeId,
      ).map((r) => loadFor(r.id, viewer));
    },

    /** Reviews the user wrote or was invited to. */
    listForUser(user: User): ReviewForViewer[] {
      return queryAll<IdRow>(
        db,
        `SELECT DISTINCT r.id, r.updated_at FROM reviews r
         LEFT JOIN review_collaborators rc ON rc.review_id = r.id
         WHERE r.owner_id = ? OR rc.user_id = ?
         ORDER BY r.updated_at DESC, r.id DESC`,
        user.id,
        user.id,
      ).map((r) => loadFor(r.id, user));
    },

    create(cafeId: number, input: ReviewInput, author: User): ReviewForViewer {
      if (!queryOne(db, "SELECT 1 FROM cafes WHERE id = ?", cafeId)) {
        throw new NotFoundError("Cafe not found");
      }
      const { title, body, rating } = validate(reviewSchema, input);
      const result = db
        .prepare(
          `INSERT INTO reviews (cafe_id, owner_id, title, body, rating, updated_by)
           VALUES (?, ?, ?, ?, ?, ?)`,
        )
        .run(cafeId, author.id, title, body, rating, author.id);
      return loadFor(Number(result.lastInsertRowid), author);
    },

    /**
     * Save an edit. Uses optimistic locking: the caller sends the version it started from, and the
     * save is refused with a ConflictError (carrying the current review) if someone saved since.
     */
    update(id: number, input: ReviewUpdateInput, editor: User): ReviewForViewer {
      const current = loadFor(id, editor);
      if (!current.canEdit) throw new ForbiddenError("Only the author and collaborators can edit");
      const { title, body, rating, version } = validate(reviewUpdateSchema, input);
      const result = db
        .prepare(
          `UPDATE reviews SET title = ?, body = ?, rating = ?, version = version + 1,
                  updated_by = ?, updated_at = datetime('now')
           WHERE id = ? AND version = ?`,
        )
        .run(title, body, rating, editor.id, id, version);
      if (result.changes === 0) {
        throw new ConflictError(`${current.updatedByName} saved changes while you were editing`, {
          current,
        });
      }
      return loadFor(id, editor);
    },

    remove(id: number, user: User): void {
      requireOwner(loadFor(id, user), "delete this review");
      db.prepare("DELETE FROM reviews WHERE id = ?").run(id);
    },

    addCollaborator(id: number, inviteeName: string, user: User): ReviewForViewer {
      const review = loadFor(id, user);
      requireOwner(review, "add collaborators");
      const username = validate(usernameSchema, inviteeName);
      const invitee = deps.auth.findByUsername(username);
      if (!invitee) throw new NotFoundError(`No user called "${username}"`);
      if (invitee.id === review.ownerId) throw new ValidationError("You already own this review");
      db.prepare(
        "INSERT OR IGNORE INTO review_collaborators (review_id, user_id) VALUES (?, ?)",
      ).run(id, invitee.id);
      return loadFor(id, user);
    },

    /** The author can remove anyone; a collaborator can remove themselves (leave). */
    removeCollaborator(id: number, collaboratorId: number, user: User): ReviewForViewer {
      const review = loadFor(id, user);
      if (!review.isOwner && collaboratorId !== user.id) {
        throw new ForbiddenError("Only the author can remove collaborators");
      }
      db.prepare("DELETE FROM review_collaborators WHERE review_id = ? AND user_id = ?").run(
        id,
        collaboratorId,
      );
      return loadFor(id, user);
    },
  };
}

export type ReviewService = ReturnType<typeof createReviewService>;

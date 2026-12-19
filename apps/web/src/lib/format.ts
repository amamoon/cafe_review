import type { Review } from "../types.ts";

export function errorText(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong";
}

/** "alice, bob": the author followed by collaborators. */
export function people(review: Review) {
  return [review.ownerName, ...review.collaborators.map((c) => c.username)].join(", ");
}

/** SQLite stores UTC as "YYYY-MM-DD HH:MM:SS". */
export function timeAgo(sqliteUtc: string) {
  const then = new Date(sqliteUtc.replace(" ", "T") + "Z").getTime();
  const s = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return new Date(then).toLocaleDateString();
}

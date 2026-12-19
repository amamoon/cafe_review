import { people, timeAgo } from "../lib/format.ts";
import type { Review } from "../types.ts";
import { Stars } from "./stars.tsx";

interface ReviewCardProps {
  review: Review;
  /** Shown as a Delete button on reviews you wrote. */
  onDelete?: (review: Review) => void;
}

export function ReviewCard({ review, onDelete }: ReviewCardProps) {
  return (
    <div className="card review-card">
      <a className="review-card-link" href={`#/review/${review.id}`}>
        <div className="row">
          <strong>{review.title}</strong>
          <Stars value={review.rating} />
        </div>
        {review.body && <p className="body-preview">{review.body}</p>}
      </a>
      <div className="row">
        <p className="muted small">
          By {people(review)} · last edited by {review.updatedByName} · {timeAgo(review.updatedAt)}
          {review.isOwner ? (
            <span className="badge">Yours</span>
          ) : (
            review.canEdit && <span className="badge">You can edit</span>
          )}
        </p>
        {review.isOwner && onDelete && (
          <button type="button" className="link small danger-link" onClick={() => onDelete(review)}>
            Delete
          </button>
        )}
      </div>
    </div>
  );
}

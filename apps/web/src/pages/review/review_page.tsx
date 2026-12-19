import { Stars } from "../../components/stars.tsx";
import { people, timeAgo } from "../../lib/format.ts";
import type { Review } from "../../types.ts";
import { useReviewViewModel, type CollaboratorsViewModel } from "./review_view_model.ts";

interface ReviewPageProps {
  id: number;
}

export function ReviewPage({ id }: ReviewPageProps) {
  const vm = useReviewViewModel(id);
  const { review, draft, setDraft, conflict } = vm;

  if (vm.loadError) return <p className="error">{vm.loadError}</p>;
  if (!review) return <p className="muted">Loading…</p>;
  const readOnly = !review.canEdit;

  return (
    <>
      <p className="small">
        <a href={`#/cafe/${review.cafeId}`}>← {review.cafeName}</a>
      </p>
      <div className="editor-layout">
        <form className="card" onSubmit={vm.save}>
          {conflict && (
            <div className="conflict">
              <strong>{conflict.updatedByName} saved changes while you were editing.</strong>
              <p className="small">Their version:</p>
              <blockquote>
                <strong>{conflict.title}</strong> <Stars value={conflict.rating} />
                <br />
                {conflict.body}
              </blockquote>
              <div className="row-start">
                <button type="button" onClick={vm.keepMyEdits}>
                  Keep my edits
                </button>
                <button type="button" className="secondary" onClick={vm.takeTheirVersion}>
                  Use their version
                </button>
              </div>
            </div>
          )}
          <label>
            Title
            <input
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              disabled={readOnly}
              required
            />
          </label>
          <label>
            Rating{" "}
            <Stars
              value={draft.rating}
              onChange={readOnly ? undefined : (rating) => setDraft({ ...draft, rating })}
            />
          </label>
          <label>
            Review
            <textarea
              rows={12}
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              disabled={readOnly}
            />
          </label>
          {vm.error && <p className="error">{vm.error}</p>}
          {vm.notice && !vm.dirty && <p className="ok">{vm.notice}</p>}
          {readOnly ? (
            <p className="muted small">
              Only {people(review)} can edit this review. Ask {review.ownerName} to add you.
            </p>
          ) : (
            <div className="row-start">
              <button type="submit" disabled={!vm.dirty || vm.saving || !!conflict}>
                {vm.saving ? "Saving…" : "Save"}
              </button>
              {vm.dirty && (
                <button type="button" className="secondary" onClick={vm.discard}>
                  Discard changes
                </button>
              )}
              {vm.dirty && <span className="muted small">Unsaved changes</span>}
            </div>
          )}
          <p className="muted small">
            Version {review.version} · last edited by {review.updatedByName} {timeAgo(review.updatedAt)}
          </p>
        </form>
        <CollaboratorsPanel review={review} vm={vm.collaborators} />
      </div>
    </>
  );
}

interface CollaboratorsPanelProps {
  review: Review;
  vm: CollaboratorsViewModel;
}

function CollaboratorsPanel({ review, vm }: CollaboratorsPanelProps) {
  return (
    <aside className="card">
      <h2>Collaborators</h2>
      <ul className="people">
        <li>
          {review.ownerName} <span className="badge">author</span>
        </li>
        {review.collaborators.map((c) => (
          <li key={c.id}>
            {c.username}
            {review.isOwner && (
              <button className="link small" onClick={() => vm.remove(c.id)}>
                remove
              </button>
            )}
          </li>
        ))}
      </ul>
      {review.isOwner ? (
        <form onSubmit={vm.add} className="stack">
          <input
            placeholder="Add by username"
            value={vm.username}
            onChange={(e) => vm.setUsername(e.target.value)}
            required
          />
          <button type="submit">Add collaborator</button>
        </form>
      ) : review.canEdit ? (
        <button className="secondary" onClick={vm.leave}>
          Leave this review
        </button>
      ) : null}
      {vm.error && <p className="error">{vm.error}</p>}
      {review.isOwner && (
        <button className="danger small" onClick={vm.deleteReview}>
          Delete review
        </button>
      )}
    </aside>
  );
}

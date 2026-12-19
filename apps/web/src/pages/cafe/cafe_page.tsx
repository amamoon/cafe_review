import { QueryStatus } from "../../components/query_status.tsx";
import { ReviewCard } from "../../components/review_card.tsx";
import { Stars } from "../../components/stars.tsx";
import { useCafeViewModel, type NewReviewViewModel } from "./cafe_view_model.ts";

interface CafePageProps {
  id: number;
}

export function CafePage({ id }: CafePageProps) {
  const vm = useCafeViewModel(id);

  return (
    <QueryStatus data={vm.cafe} error={vm.error}>
      {(cafe) => (
        <>
          <p className="small">
            <a href="#/">← All cafes</a>
          </p>
          <h1>{cafe.name}</h1>
          <p className="muted">
            {cafe.address && <>{cafe.address} · </>}added by {cafe.createdByName}
            {cafe.mapsUrl && (
              <>
                {" · "}
                <a href={cafe.mapsUrl} target="_blank" rel="noreferrer">
                  Open in Google Maps ↗
                </a>
              </>
            )}
          </p>
          <NewReviewForm vm={vm.newReview} />
          <h2>Reviews</h2>
          {vm.deleteError && <p className="error">{vm.deleteError}</p>}
          {cafe.reviews.length === 0 ? (
            <p className="muted">No reviews yet.</p>
          ) : (
            cafe.reviews.map((r) => <ReviewCard key={r.id} review={r} onDelete={vm.removeReview} />)
          )}
        </>
      )}
    </QueryStatus>
  );
}

interface NewReviewFormProps {
  vm: NewReviewViewModel;
}

function NewReviewForm({ vm }: NewReviewFormProps) {
  if (!vm.open) return <button onClick={() => vm.setOpen(true)}>Write a review</button>;
  const { draft, setDraft } = vm;

  return (
    <form className="card" onSubmit={vm.submit}>
      <h2>New review</h2>
      <label>
        Title
        <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} required autoFocus />
      </label>
      <label>
        Rating <Stars value={draft.rating} onChange={(rating) => setDraft({ ...draft, rating })} />
      </label>
      <label>
        Review
        <textarea rows={6} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
      </label>
      {vm.error && <p className="error">{vm.error}</p>}
      <div className="row-start">
        <button type="submit">Create review</button>
        <button type="button" className="secondary" onClick={() => vm.setOpen(false)}>
          Cancel
        </button>
      </div>
      <p className="muted small">You can invite collaborators after creating it.</p>
    </form>
  );
}

import { QueryStatus } from "../../components/query_status.tsx";
import { ReviewCard } from "../../components/review_card.tsx";
import { useMyReviewsViewModel } from "./my_reviews_view_model.ts";

export function MyReviewsPage() {
  const vm = useMyReviewsViewModel();

  return (
    <>
      <h1>My reviews</h1>
      <p className="muted">Reviews you wrote or were invited to collaborate on.</p>
      {vm.deleteError && <p className="error">{vm.deleteError}</p>}
      <QueryStatus data={vm.reviews} error={vm.error}>
        {(reviews) =>
          reviews.length === 0 ? (
            <p className="muted">Nothing here yet.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id}>
                <p className="small muted cafe-label">{r.cafeName}</p>
                <ReviewCard review={r} onDelete={vm.removeReview} />
              </div>
            ))
          )
        }
      </QueryStatus>
    </>
  );
}

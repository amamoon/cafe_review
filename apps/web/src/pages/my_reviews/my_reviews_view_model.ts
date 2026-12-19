import { useCallback, useState } from "react";
import { gql } from "../../graphql/client.ts";
import { confirmDeleteReview, deleteReview } from "../../graphql/review_operations.ts";
import { graphql } from "../../graphql/generated/gql.ts";
import { useQuery } from "../../graphql/use_query.ts";
import { errorText } from "../../lib/format.ts";
import type { Review } from "../../types.ts";

const MY_REVIEWS = graphql(`
  query MyReviews {
    myReviews {
      ...ReviewFields
    }
  }
`);

export function useMyReviewsViewModel() {
  const load = useCallback(async () => (await gql(MY_REVIEWS)).myReviews, []);
  const reviews = useQuery(load);
  const [deleteError, setDeleteError] = useState("");

  async function removeReview(review: Review) {
    if (!confirmDeleteReview(review.title)) return;
    setDeleteError("");
    try {
      await deleteReview(review.id);
      reviews.reload();
    } catch (err) {
      setDeleteError(errorText(err));
    }
  }

  return { reviews: reviews.data, error: reviews.error, deleteError, removeReview };
}

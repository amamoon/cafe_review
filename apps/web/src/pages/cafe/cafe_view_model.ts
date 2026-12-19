import { useCallback, useState, type FormEvent } from "react";
import { go } from "../../app/router.ts";
import { gql } from "../../graphql/client.ts";
import { confirmDeleteReview, deleteReview } from "../../graphql/review_operations.ts";
import { graphql } from "../../graphql/generated/gql.ts";
import { useQuery } from "../../graphql/use_query.ts";
import { errorText } from "../../lib/format.ts";
import type { Review, ReviewDraft } from "../../types.ts";

/** The cafe and its reviews in one request. */
const CAFE = graphql(`
  query Cafe($id: Int!) {
    cafe(id: $id) {
      ...CafeFields
      reviews {
        ...ReviewFields
      }
    }
  }
`);

const CREATE_REVIEW = graphql(`
  mutation CreateReview($cafeId: Int!, $input: ReviewInput!) {
    createReview(cafeId: $cafeId, input: $input) {
      id
    }
  }
`);

export function useCafeViewModel(id: number) {
  const load = useCallback(async () => (await gql(CAFE, { id })).cafe, [id]);
  const cafe = useQuery(load);

  const [deleteError, setDeleteError] = useState("");

  async function removeReview(review: Review) {
    if (!confirmDeleteReview(review.title)) return;
    setDeleteError("");
    try {
      await deleteReview(review.id);
      cafe.reload();
    } catch (err) {
      setDeleteError(errorText(err));
    }
  }

  return { cafe: cafe.data, error: cafe.error, deleteError, removeReview, newReview: useNewReview(id) };
}

function useNewReview(cafeId: number) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ReviewDraft>({ title: "", body: "", rating: 4 });
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const { createReview } = await gql(CREATE_REVIEW, { cafeId, input: draft });
      go(`#/review/${createReview.id}`);
    } catch (err) {
      setError(errorText(err));
    }
  }

  return { open, setOpen, draft, setDraft, error, submit };
}

export type NewReviewViewModel = ReturnType<typeof useNewReview>;

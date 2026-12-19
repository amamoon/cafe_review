import { useCallback, useEffect, useState, type FormEvent } from "react";
import { go } from "../../app/router.ts";
import { useCurrentUser } from "../../app/user_context.ts";
import { ApiError, gql } from "../../graphql/client.ts";
import { confirmDeleteReview, deleteReview as deleteReviewById } from "../../graphql/review_operations.ts";
import { graphql } from "../../graphql/generated/gql.ts";
import { errorText } from "../../lib/format.ts";
import type { Review, ReviewDraft } from "../../types.ts";

const REVIEW = graphql(`
  query Review($id: Int!) {
    review(id: $id) {
      ...ReviewFields
    }
  }
`);

/** Fails with CONFLICT (extensions.current = latest review) if someone saved since `version`. */
const UPDATE_REVIEW = graphql(`
  mutation UpdateReview($id: Int!, $input: ReviewUpdateInput!) {
    updateReview(id: $id, input: $input) {
      ...ReviewFields
    }
  }
`);

const ADD_COLLABORATOR = graphql(`
  mutation AddCollaborator($reviewId: Int!, $username: String!) {
    addCollaborator(reviewId: $reviewId, username: $username) {
      ...ReviewFields
    }
  }
`);

const REMOVE_COLLABORATOR = graphql(`
  mutation RemoveCollaborator($reviewId: Int!, $userId: Int!) {
    removeCollaborator(reviewId: $reviewId, userId: $userId) {
      ...ReviewFields
    }
  }
`);

/** How often to pick up collaborators' saves while you have no unsaved edits. */
const POLL_MS = 4000;

const fetchReview = async (id: number): Promise<Review> => (await gql(REVIEW, { id })).review;

export function useReviewViewModel(id: number) {
  const [review, setReview] = useState<Review | undefined>();
  const [draft, setDraft] = useState<ReviewDraft>({ title: "", body: "", rating: 3 });
  const [baseVersion, setBaseVersion] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [conflict, setConflict] = useState<Review | undefined>();
  const [saving, setSaving] = useState(false);

  const dirty =
    !!review &&
    (draft.title !== review.title || draft.body !== review.body || draft.rating !== review.rating);

  /** Take a server version as both the current review and the editing baseline. */
  const adopt = useCallback((r: Review) => {
    setReview(r);
    setDraft({ title: r.title, body: r.body, rating: r.rating });
    setBaseVersion(r.version);
  }, []);

  useEffect(() => {
    fetchReview(id).then(adopt, (err) => setLoadError(errorText(err)));
  }, [id, adopt]);

  useEffect(() => {
    if (dirty || conflict) return;
    const timer = setInterval(async () => {
      try {
        const latest = await fetchReview(id);
        if (latest.version !== baseVersion) {
          adopt(latest);
          setNotice(`Updated with ${latest.updatedByName}'s latest changes.`);
        } else {
          setReview(latest); // collaborators may have changed
        }
      } catch {
        /* ignore polling errors */
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [id, dirty, conflict, baseVersion, adopt]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const { updateReview } = await gql(UPDATE_REVIEW, {
        id,
        input: { ...draft, version: baseVersion },
      });
      adopt(updateReview);
      setConflict(undefined);
      setNotice("Saved.");
    } catch (err) {
      if (err instanceof ApiError && err.extensions.current) setConflict(err.extensions.current);
      else setError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  /** Keep my draft, but save it on top of the other person's version. */
  function keepMyEdits() {
    if (!conflict) return;
    setBaseVersion(conflict.version);
    setReview(conflict);
    setConflict(undefined);
    setNotice("Your edits are kept. Merge in anything of theirs you want, then save.");
  }

  function takeTheirVersion() {
    if (!conflict) return;
    adopt(conflict);
    setConflict(undefined);
  }

  function discard() {
    if (review) adopt(review);
  }

  return {
    review,
    loadError,
    draft,
    setDraft,
    dirty,
    saving,
    error,
    notice,
    conflict,
    save,
    discard,
    keepMyEdits,
    takeTheirVersion,
    collaborators: useCollaborators(review, setReview),
  };
}

function useCollaborators(review: Review | undefined, onChange: (review: Review) => void) {
  const me = useCurrentUser();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!review) return;
    setError("");
    try {
      const data = await gql(ADD_COLLABORATOR, { reviewId: review.id, username });
      onChange(data.addCollaborator);
      setUsername("");
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function remove(userId: number) {
    if (!review) return;
    setError("");
    try {
      const data = await gql(REMOVE_COLLABORATOR, {
        reviewId: review.id,
        userId,
      });
      if (review.isOwner) onChange(data.removeCollaborator);
      else go(`#/cafe/${review.cafeId}`); // you left, so you can't edit any more
    } catch (err) {
      setError(errorText(err));
    }
  }

  function leave() {
    if (me) return remove(me.id);
  }

  async function deleteReview() {
    if (!review || !confirmDeleteReview(review.title)) return;
    try {
      await deleteReviewById(review.id);
      go(`#/cafe/${review.cafeId}`);
    } catch (err) {
      setError(errorText(err));
    }
  }

  return { username, setUsername, error, add, remove, leave, deleteReview };
}

export type CollaboratorsViewModel = ReturnType<typeof useCollaborators>;

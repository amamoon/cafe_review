import { gql } from "./client.ts";
import { graphql } from "./generated/gql.ts";

// Review operations used by more than one page.

const DELETE_REVIEW = graphql(`
  mutation DeleteReview($id: Int!) {
    deleteReview(id: $id)
  }
`);

/** Delete a review you wrote. The server refuses if you're not its author. */
export async function deleteReview(id: number): Promise<void> {
  await gql(DELETE_REVIEW, { id });
}

/** Ask before deleting; deleting can't be undone. */
export function confirmDeleteReview(title: string): boolean {
  return window.confirm(`Delete your review "${title}"? This can't be undone.`);
}

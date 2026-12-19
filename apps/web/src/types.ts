// App-facing names for the shapes the API returns. All of them come from the GraphQL schema via
// codegen (src/graphql/generated), so they can't drift from the server.
import type {
  CafeFieldsFragment,
  CafePreviewQuery,
  CafeQuery,
  ReviewFieldsFragment,
  UserFieldsFragment,
} from "./graphql/generated/graphql.ts";

export type User = UserFieldsFragment;
export type Cafe = CafeFieldsFragment;
export type CafeDetail = CafeQuery["cafe"];
export type Review = ReviewFieldsFragment;
export type PlacePreview = CafePreviewQuery["cafePreview"];
export type CafeRef = NonNullable<PlacePreview["existing"]>;

/** The editable part of a review, as held in a form. */
export interface ReviewDraft {
  title: string;
  body: string;
  rating: number;
}

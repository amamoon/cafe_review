/* eslint-disable */
import * as types from './graphql';



/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  query Me {\n    me {\n      ...UserFields\n    }\n  }\n": typeof types.MeDocument,
    "\n  mutation Logout {\n    logout\n  }\n": typeof types.LogoutDocument,
    "\n  fragment UserFields on User {\n    id\n    username\n  }\n": typeof types.UserFieldsFragmentDoc,
    "\n  fragment ReviewFields on Review {\n    id\n    cafeId\n    cafeName\n    title\n    body\n    rating\n    version\n    createdAt\n    updatedAt\n    ownerId\n    ownerName\n    updatedByName\n    isOwner\n    canEdit\n    collaborators {\n      ...UserFields\n    }\n  }\n": typeof types.ReviewFieldsFragmentDoc,
    "\n  fragment CafeFields on Cafe {\n    id\n    name\n    address\n    mapsUrl\n    lat\n    lng\n    createdAt\n    createdByName\n    reviewCount\n    avgRating\n  }\n": typeof types.CafeFieldsFragmentDoc,
    "\n  mutation DeleteReview($id: Int!) {\n    deleteReview(id: $id)\n  }\n": typeof types.DeleteReviewDocument,
    "\n  mutation Signup($username: String!, $password: String!) {\n    signup(username: $username, password: $password) {\n      ...UserFields\n    }\n  }\n": typeof types.SignupDocument,
    "\n  mutation Login($username: String!, $password: String!) {\n    login(username: $username, password: $password) {\n      ...UserFields\n    }\n  }\n": typeof types.LoginDocument,
    "\n  query Cafe($id: Int!) {\n    cafe(id: $id) {\n      ...CafeFields\n      reviews {\n        ...ReviewFields\n      }\n    }\n  }\n": typeof types.CafeDocument,
    "\n  mutation CreateReview($cafeId: Int!, $input: ReviewInput!) {\n    createReview(cafeId: $cafeId, input: $input) {\n      id\n    }\n  }\n": typeof types.CreateReviewDocument,
    "\n  query Cafes {\n    cafes {\n      ...CafeFields\n    }\n  }\n": typeof types.CafesDocument,
    "\n  query CafePreview($mapsUrl: String!) {\n    cafePreview(mapsUrl: $mapsUrl) {\n      mapsUrl\n      name\n      address\n      lat\n      lng\n      existing {\n        id\n        name\n      }\n    }\n  }\n": typeof types.CafePreviewDocument,
    "\n  mutation CreateCafe($input: CreateCafeInput!) {\n    createCafe(input: $input) {\n      ...CafeFields\n    }\n  }\n": typeof types.CreateCafeDocument,
    "\n  query MyReviews {\n    myReviews {\n      ...ReviewFields\n    }\n  }\n": typeof types.MyReviewsDocument,
    "\n  query Review($id: Int!) {\n    review(id: $id) {\n      ...ReviewFields\n    }\n  }\n": typeof types.ReviewDocument,
    "\n  mutation UpdateReview($id: Int!, $input: ReviewUpdateInput!) {\n    updateReview(id: $id, input: $input) {\n      ...ReviewFields\n    }\n  }\n": typeof types.UpdateReviewDocument,
    "\n  mutation AddCollaborator($reviewId: Int!, $username: String!) {\n    addCollaborator(reviewId: $reviewId, username: $username) {\n      ...ReviewFields\n    }\n  }\n": typeof types.AddCollaboratorDocument,
    "\n  mutation RemoveCollaborator($reviewId: Int!, $userId: Int!) {\n    removeCollaborator(reviewId: $reviewId, userId: $userId) {\n      ...ReviewFields\n    }\n  }\n": typeof types.RemoveCollaboratorDocument,
};
const documents: Documents = {
    "\n  query Me {\n    me {\n      ...UserFields\n    }\n  }\n": types.MeDocument,
    "\n  mutation Logout {\n    logout\n  }\n": types.LogoutDocument,
    "\n  fragment UserFields on User {\n    id\n    username\n  }\n": types.UserFieldsFragmentDoc,
    "\n  fragment ReviewFields on Review {\n    id\n    cafeId\n    cafeName\n    title\n    body\n    rating\n    version\n    createdAt\n    updatedAt\n    ownerId\n    ownerName\n    updatedByName\n    isOwner\n    canEdit\n    collaborators {\n      ...UserFields\n    }\n  }\n": types.ReviewFieldsFragmentDoc,
    "\n  fragment CafeFields on Cafe {\n    id\n    name\n    address\n    mapsUrl\n    lat\n    lng\n    createdAt\n    createdByName\n    reviewCount\n    avgRating\n  }\n": types.CafeFieldsFragmentDoc,
    "\n  mutation DeleteReview($id: Int!) {\n    deleteReview(id: $id)\n  }\n": types.DeleteReviewDocument,
    "\n  mutation Signup($username: String!, $password: String!) {\n    signup(username: $username, password: $password) {\n      ...UserFields\n    }\n  }\n": types.SignupDocument,
    "\n  mutation Login($username: String!, $password: String!) {\n    login(username: $username, password: $password) {\n      ...UserFields\n    }\n  }\n": types.LoginDocument,
    "\n  query Cafe($id: Int!) {\n    cafe(id: $id) {\n      ...CafeFields\n      reviews {\n        ...ReviewFields\n      }\n    }\n  }\n": types.CafeDocument,
    "\n  mutation CreateReview($cafeId: Int!, $input: ReviewInput!) {\n    createReview(cafeId: $cafeId, input: $input) {\n      id\n    }\n  }\n": types.CreateReviewDocument,
    "\n  query Cafes {\n    cafes {\n      ...CafeFields\n    }\n  }\n": types.CafesDocument,
    "\n  query CafePreview($mapsUrl: String!) {\n    cafePreview(mapsUrl: $mapsUrl) {\n      mapsUrl\n      name\n      address\n      lat\n      lng\n      existing {\n        id\n        name\n      }\n    }\n  }\n": types.CafePreviewDocument,
    "\n  mutation CreateCafe($input: CreateCafeInput!) {\n    createCafe(input: $input) {\n      ...CafeFields\n    }\n  }\n": types.CreateCafeDocument,
    "\n  query MyReviews {\n    myReviews {\n      ...ReviewFields\n    }\n  }\n": types.MyReviewsDocument,
    "\n  query Review($id: Int!) {\n    review(id: $id) {\n      ...ReviewFields\n    }\n  }\n": types.ReviewDocument,
    "\n  mutation UpdateReview($id: Int!, $input: ReviewUpdateInput!) {\n    updateReview(id: $id, input: $input) {\n      ...ReviewFields\n    }\n  }\n": types.UpdateReviewDocument,
    "\n  mutation AddCollaborator($reviewId: Int!, $username: String!) {\n    addCollaborator(reviewId: $reviewId, username: $username) {\n      ...ReviewFields\n    }\n  }\n": types.AddCollaboratorDocument,
    "\n  mutation RemoveCollaborator($reviewId: Int!, $userId: Int!) {\n    removeCollaborator(reviewId: $reviewId, userId: $userId) {\n      ...ReviewFields\n    }\n  }\n": types.RemoveCollaboratorDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Me {\n    me {\n      ...UserFields\n    }\n  }\n"): typeof import('./graphql').MeDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation Logout {\n    logout\n  }\n"): typeof import('./graphql').LogoutDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment UserFields on User {\n    id\n    username\n  }\n"): typeof import('./graphql').UserFieldsFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ReviewFields on Review {\n    id\n    cafeId\n    cafeName\n    title\n    body\n    rating\n    version\n    createdAt\n    updatedAt\n    ownerId\n    ownerName\n    updatedByName\n    isOwner\n    canEdit\n    collaborators {\n      ...UserFields\n    }\n  }\n"): typeof import('./graphql').ReviewFieldsFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment CafeFields on Cafe {\n    id\n    name\n    address\n    mapsUrl\n    lat\n    lng\n    createdAt\n    createdByName\n    reviewCount\n    avgRating\n  }\n"): typeof import('./graphql').CafeFieldsFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation DeleteReview($id: Int!) {\n    deleteReview(id: $id)\n  }\n"): typeof import('./graphql').DeleteReviewDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation Signup($username: String!, $password: String!) {\n    signup(username: $username, password: $password) {\n      ...UserFields\n    }\n  }\n"): typeof import('./graphql').SignupDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation Login($username: String!, $password: String!) {\n    login(username: $username, password: $password) {\n      ...UserFields\n    }\n  }\n"): typeof import('./graphql').LoginDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Cafe($id: Int!) {\n    cafe(id: $id) {\n      ...CafeFields\n      reviews {\n        ...ReviewFields\n      }\n    }\n  }\n"): typeof import('./graphql').CafeDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateReview($cafeId: Int!, $input: ReviewInput!) {\n    createReview(cafeId: $cafeId, input: $input) {\n      id\n    }\n  }\n"): typeof import('./graphql').CreateReviewDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Cafes {\n    cafes {\n      ...CafeFields\n    }\n  }\n"): typeof import('./graphql').CafesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query CafePreview($mapsUrl: String!) {\n    cafePreview(mapsUrl: $mapsUrl) {\n      mapsUrl\n      name\n      address\n      lat\n      lng\n      existing {\n        id\n        name\n      }\n    }\n  }\n"): typeof import('./graphql').CafePreviewDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation CreateCafe($input: CreateCafeInput!) {\n    createCafe(input: $input) {\n      ...CafeFields\n    }\n  }\n"): typeof import('./graphql').CreateCafeDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query MyReviews {\n    myReviews {\n      ...ReviewFields\n    }\n  }\n"): typeof import('./graphql').MyReviewsDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Review($id: Int!) {\n    review(id: $id) {\n      ...ReviewFields\n    }\n  }\n"): typeof import('./graphql').ReviewDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation UpdateReview($id: Int!, $input: ReviewUpdateInput!) {\n    updateReview(id: $id, input: $input) {\n      ...ReviewFields\n    }\n  }\n"): typeof import('./graphql').UpdateReviewDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation AddCollaborator($reviewId: Int!, $username: String!) {\n    addCollaborator(reviewId: $reviewId, username: $username) {\n      ...ReviewFields\n    }\n  }\n"): typeof import('./graphql').AddCollaboratorDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  mutation RemoveCollaborator($reviewId: Int!, $userId: Int!) {\n    removeCollaborator(reviewId: $reviewId, userId: $userId) {\n      ...ReviewFields\n    }\n  }\n"): typeof import('./graphql').RemoveCollaboratorDocument;


export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

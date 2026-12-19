/* eslint-disable */
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type CreateCafeInput = {
  address?: string | null | undefined;
  mapsUrl: string;
  name?: string | null | undefined;
};

export type ReviewInput = {
  body?: string | null | undefined;
  rating: number;
  title: string;
};

export type ReviewUpdateInput = {
  body: string;
  rating: number;
  title: string;
  /** The version you started editing from. A stale version fails with code CONFLICT. */
  version: number;
};

export type MeQueryVariables = Exact<{ [key: string]: never; }>;


export type MeQuery = { me: { id: number, username: string } | null };

export type LogoutMutationVariables = Exact<{ [key: string]: never; }>;


export type LogoutMutation = { logout: boolean };

export type UserFieldsFragment = { id: number, username: string };

export type ReviewFieldsFragment = { id: number, cafeId: number, cafeName: string, title: string, body: string, rating: number, version: number, createdAt: string, updatedAt: string, ownerId: number, ownerName: string, updatedByName: string, isOwner: boolean, canEdit: boolean, collaborators: Array<{ id: number, username: string }> };

export type CafeFieldsFragment = { id: number, name: string, address: string, mapsUrl: string | null, lat: number | null, lng: number | null, createdAt: string, createdByName: string, reviewCount: number, avgRating: number | null };

export type DeleteReviewMutationVariables = Exact<{
  id: number;
}>;


export type DeleteReviewMutation = { deleteReview: boolean };

export type SignupMutationVariables = Exact<{
  username: string;
  password: string;
}>;


export type SignupMutation = { signup: { id: number, username: string } };

export type LoginMutationVariables = Exact<{
  username: string;
  password: string;
}>;


export type LoginMutation = { login: { id: number, username: string } };

export type CafeQueryVariables = Exact<{
  id: number;
}>;


export type CafeQuery = { cafe: { id: number, name: string, address: string, mapsUrl: string | null, lat: number | null, lng: number | null, createdAt: string, createdByName: string, reviewCount: number, avgRating: number | null, reviews: Array<{ id: number, cafeId: number, cafeName: string, title: string, body: string, rating: number, version: number, createdAt: string, updatedAt: string, ownerId: number, ownerName: string, updatedByName: string, isOwner: boolean, canEdit: boolean, collaborators: Array<{ id: number, username: string }> }> } };

export type CreateReviewMutationVariables = Exact<{
  cafeId: number;
  input: ReviewInput;
}>;


export type CreateReviewMutation = { createReview: { id: number } };

export type CafesQueryVariables = Exact<{ [key: string]: never; }>;


export type CafesQuery = { cafes: Array<{ id: number, name: string, address: string, mapsUrl: string | null, lat: number | null, lng: number | null, createdAt: string, createdByName: string, reviewCount: number, avgRating: number | null }> };

export type CafePreviewQueryVariables = Exact<{
  mapsUrl: string;
}>;


export type CafePreviewQuery = { cafePreview: { mapsUrl: string, name: string, address: string, lat: number | null, lng: number | null, existing: { id: number, name: string } | null } };

export type CreateCafeMutationVariables = Exact<{
  input: CreateCafeInput;
}>;


export type CreateCafeMutation = { createCafe: { id: number, name: string, address: string, mapsUrl: string | null, lat: number | null, lng: number | null, createdAt: string, createdByName: string, reviewCount: number, avgRating: number | null } };

export type MyReviewsQueryVariables = Exact<{ [key: string]: never; }>;


export type MyReviewsQuery = { myReviews: Array<{ id: number, cafeId: number, cafeName: string, title: string, body: string, rating: number, version: number, createdAt: string, updatedAt: string, ownerId: number, ownerName: string, updatedByName: string, isOwner: boolean, canEdit: boolean, collaborators: Array<{ id: number, username: string }> }> };

export type ReviewQueryVariables = Exact<{
  id: number;
}>;


export type ReviewQuery = { review: { id: number, cafeId: number, cafeName: string, title: string, body: string, rating: number, version: number, createdAt: string, updatedAt: string, ownerId: number, ownerName: string, updatedByName: string, isOwner: boolean, canEdit: boolean, collaborators: Array<{ id: number, username: string }> } };

export type UpdateReviewMutationVariables = Exact<{
  id: number;
  input: ReviewUpdateInput;
}>;


export type UpdateReviewMutation = { updateReview: { id: number, cafeId: number, cafeName: string, title: string, body: string, rating: number, version: number, createdAt: string, updatedAt: string, ownerId: number, ownerName: string, updatedByName: string, isOwner: boolean, canEdit: boolean, collaborators: Array<{ id: number, username: string }> } };

export type AddCollaboratorMutationVariables = Exact<{
  reviewId: number;
  username: string;
}>;


export type AddCollaboratorMutation = { addCollaborator: { id: number, cafeId: number, cafeName: string, title: string, body: string, rating: number, version: number, createdAt: string, updatedAt: string, ownerId: number, ownerName: string, updatedByName: string, isOwner: boolean, canEdit: boolean, collaborators: Array<{ id: number, username: string }> } };

export type RemoveCollaboratorMutationVariables = Exact<{
  reviewId: number;
  userId: number;
}>;


export type RemoveCollaboratorMutation = { removeCollaborator: { id: number, cafeId: number, cafeName: string, title: string, body: string, rating: number, version: number, createdAt: string, updatedAt: string, ownerId: number, ownerName: string, updatedByName: string, isOwner: boolean, canEdit: boolean, collaborators: Array<{ id: number, username: string }> } };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}
export const UserFieldsFragmentDoc = new TypedDocumentString(`
    fragment UserFields on User {
  id
  username
}
    `, {"fragmentName":"UserFields"}) as unknown as TypedDocumentString<UserFieldsFragment, unknown>;
export const ReviewFieldsFragmentDoc = new TypedDocumentString(`
    fragment ReviewFields on Review {
  id
  cafeId
  cafeName
  title
  body
  rating
  version
  createdAt
  updatedAt
  ownerId
  ownerName
  updatedByName
  isOwner
  canEdit
  collaborators {
    ...UserFields
  }
}
    fragment UserFields on User {
  id
  username
}`, {"fragmentName":"ReviewFields"}) as unknown as TypedDocumentString<ReviewFieldsFragment, unknown>;
export const CafeFieldsFragmentDoc = new TypedDocumentString(`
    fragment CafeFields on Cafe {
  id
  name
  address
  mapsUrl
  lat
  lng
  createdAt
  createdByName
  reviewCount
  avgRating
}
    `, {"fragmentName":"CafeFields"}) as unknown as TypedDocumentString<CafeFieldsFragment, unknown>;
export const MeDocument = new TypedDocumentString(`
    query Me {
  me {
    ...UserFields
  }
}
    fragment UserFields on User {
  id
  username
}`) as unknown as TypedDocumentString<MeQuery, MeQueryVariables>;
export const LogoutDocument = new TypedDocumentString(`
    mutation Logout {
  logout
}
    `) as unknown as TypedDocumentString<LogoutMutation, LogoutMutationVariables>;
export const DeleteReviewDocument = new TypedDocumentString(`
    mutation DeleteReview($id: Int!) {
  deleteReview(id: $id)
}
    `) as unknown as TypedDocumentString<DeleteReviewMutation, DeleteReviewMutationVariables>;
export const SignupDocument = new TypedDocumentString(`
    mutation Signup($username: String!, $password: String!) {
  signup(username: $username, password: $password) {
    ...UserFields
  }
}
    fragment UserFields on User {
  id
  username
}`) as unknown as TypedDocumentString<SignupMutation, SignupMutationVariables>;
export const LoginDocument = new TypedDocumentString(`
    mutation Login($username: String!, $password: String!) {
  login(username: $username, password: $password) {
    ...UserFields
  }
}
    fragment UserFields on User {
  id
  username
}`) as unknown as TypedDocumentString<LoginMutation, LoginMutationVariables>;
export const CafeDocument = new TypedDocumentString(`
    query Cafe($id: Int!) {
  cafe(id: $id) {
    ...CafeFields
    reviews {
      ...ReviewFields
    }
  }
}
    fragment UserFields on User {
  id
  username
}
fragment ReviewFields on Review {
  id
  cafeId
  cafeName
  title
  body
  rating
  version
  createdAt
  updatedAt
  ownerId
  ownerName
  updatedByName
  isOwner
  canEdit
  collaborators {
    ...UserFields
  }
}
fragment CafeFields on Cafe {
  id
  name
  address
  mapsUrl
  lat
  lng
  createdAt
  createdByName
  reviewCount
  avgRating
}`) as unknown as TypedDocumentString<CafeQuery, CafeQueryVariables>;
export const CreateReviewDocument = new TypedDocumentString(`
    mutation CreateReview($cafeId: Int!, $input: ReviewInput!) {
  createReview(cafeId: $cafeId, input: $input) {
    id
  }
}
    `) as unknown as TypedDocumentString<CreateReviewMutation, CreateReviewMutationVariables>;
export const CafesDocument = new TypedDocumentString(`
    query Cafes {
  cafes {
    ...CafeFields
  }
}
    fragment CafeFields on Cafe {
  id
  name
  address
  mapsUrl
  lat
  lng
  createdAt
  createdByName
  reviewCount
  avgRating
}`) as unknown as TypedDocumentString<CafesQuery, CafesQueryVariables>;
export const CafePreviewDocument = new TypedDocumentString(`
    query CafePreview($mapsUrl: String!) {
  cafePreview(mapsUrl: $mapsUrl) {
    mapsUrl
    name
    address
    lat
    lng
    existing {
      id
      name
    }
  }
}
    `) as unknown as TypedDocumentString<CafePreviewQuery, CafePreviewQueryVariables>;
export const CreateCafeDocument = new TypedDocumentString(`
    mutation CreateCafe($input: CreateCafeInput!) {
  createCafe(input: $input) {
    ...CafeFields
  }
}
    fragment CafeFields on Cafe {
  id
  name
  address
  mapsUrl
  lat
  lng
  createdAt
  createdByName
  reviewCount
  avgRating
}`) as unknown as TypedDocumentString<CreateCafeMutation, CreateCafeMutationVariables>;
export const MyReviewsDocument = new TypedDocumentString(`
    query MyReviews {
  myReviews {
    ...ReviewFields
  }
}
    fragment UserFields on User {
  id
  username
}
fragment ReviewFields on Review {
  id
  cafeId
  cafeName
  title
  body
  rating
  version
  createdAt
  updatedAt
  ownerId
  ownerName
  updatedByName
  isOwner
  canEdit
  collaborators {
    ...UserFields
  }
}`) as unknown as TypedDocumentString<MyReviewsQuery, MyReviewsQueryVariables>;
export const ReviewDocument = new TypedDocumentString(`
    query Review($id: Int!) {
  review(id: $id) {
    ...ReviewFields
  }
}
    fragment UserFields on User {
  id
  username
}
fragment ReviewFields on Review {
  id
  cafeId
  cafeName
  title
  body
  rating
  version
  createdAt
  updatedAt
  ownerId
  ownerName
  updatedByName
  isOwner
  canEdit
  collaborators {
    ...UserFields
  }
}`) as unknown as TypedDocumentString<ReviewQuery, ReviewQueryVariables>;
export const UpdateReviewDocument = new TypedDocumentString(`
    mutation UpdateReview($id: Int!, $input: ReviewUpdateInput!) {
  updateReview(id: $id, input: $input) {
    ...ReviewFields
  }
}
    fragment UserFields on User {
  id
  username
}
fragment ReviewFields on Review {
  id
  cafeId
  cafeName
  title
  body
  rating
  version
  createdAt
  updatedAt
  ownerId
  ownerName
  updatedByName
  isOwner
  canEdit
  collaborators {
    ...UserFields
  }
}`) as unknown as TypedDocumentString<UpdateReviewMutation, UpdateReviewMutationVariables>;
export const AddCollaboratorDocument = new TypedDocumentString(`
    mutation AddCollaborator($reviewId: Int!, $username: String!) {
  addCollaborator(reviewId: $reviewId, username: $username) {
    ...ReviewFields
  }
}
    fragment UserFields on User {
  id
  username
}
fragment ReviewFields on Review {
  id
  cafeId
  cafeName
  title
  body
  rating
  version
  createdAt
  updatedAt
  ownerId
  ownerName
  updatedByName
  isOwner
  canEdit
  collaborators {
    ...UserFields
  }
}`) as unknown as TypedDocumentString<AddCollaboratorMutation, AddCollaboratorMutationVariables>;
export const RemoveCollaboratorDocument = new TypedDocumentString(`
    mutation RemoveCollaborator($reviewId: Int!, $userId: Int!) {
  removeCollaborator(reviewId: $reviewId, userId: $userId) {
    ...ReviewFields
  }
}
    fragment UserFields on User {
  id
  username
}
fragment ReviewFields on Review {
  id
  cafeId
  cafeName
  title
  body
  rating
  version
  createdAt
  updatedAt
  ownerId
  ownerName
  updatedByName
  isOwner
  canEdit
  collaborators {
    ...UserFields
  }
}`) as unknown as TypedDocumentString<RemoveCollaboratorMutation, RemoveCollaboratorMutationVariables>;
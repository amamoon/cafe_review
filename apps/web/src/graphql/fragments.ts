import { graphql } from "./generated/gql.ts";

// Field selections shared by queries, so every screen gets the same shape back.

export const USER_FIELDS = graphql(`
  fragment UserFields on User {
    id
    username
  }
`);

export const REVIEW_FIELDS = graphql(`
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
`);

export const CAFE_FIELDS = graphql(`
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
`);

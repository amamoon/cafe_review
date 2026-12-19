import type { GraphQLResolveInfo } from 'graphql';
import type { User as UserModel, Cafe as CafeModel, CafeRef as CafeRefModel, ReviewForViewer as ReviewForViewerModel } from '../../types.ts';
import type { PlacePreview as PlacePreviewModel } from '../../services/cafe_service.ts';
import type { Context } from '../context.ts';
export type Maybe<T> = T | null;
export type InputMaybe<T> = T | null | undefined;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
};

export type Cafe = {
  __typename?: 'Cafe';
  address: Scalars['String']['output'];
  avgRating: Maybe<Scalars['Float']['output']>;
  createdAt: Scalars['String']['output'];
  createdByName: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  lat: Maybe<Scalars['Float']['output']>;
  lng: Maybe<Scalars['Float']['output']>;
  mapsUrl: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  reviewCount: Scalars['Int']['output'];
  /** Reviews of this cafe, newest edit first. */
  reviews: Array<Review>;
};

export type CafeRef = {
  __typename?: 'CafeRef';
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
};

export type CreateCafeInput = {
  address?: InputMaybe<Scalars['String']['input']>;
  mapsUrl: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  addCollaborator: Review;
  createCafe: Cafe;
  createReview: Review;
  deleteReview: Scalars['Boolean']['output'];
  login: User;
  logout: Scalars['Boolean']['output'];
  /** The author can remove anyone; a collaborator can remove themselves. */
  removeCollaborator: Review;
  signup: User;
  updateReview: Review;
};


export type MutationAddCollaboratorArgs = {
  reviewId: Scalars['Int']['input'];
  username: Scalars['String']['input'];
};


export type MutationCreateCafeArgs = {
  input: CreateCafeInput;
};


export type MutationCreateReviewArgs = {
  cafeId: Scalars['Int']['input'];
  input: ReviewInput;
};


export type MutationDeleteReviewArgs = {
  id: Scalars['Int']['input'];
};


export type MutationLoginArgs = {
  password: Scalars['String']['input'];
  username: Scalars['String']['input'];
};


export type MutationRemoveCollaboratorArgs = {
  reviewId: Scalars['Int']['input'];
  userId: Scalars['Int']['input'];
};


export type MutationSignupArgs = {
  password: Scalars['String']['input'];
  username: Scalars['String']['input'];
};


export type MutationUpdateReviewArgs = {
  id: Scalars['Int']['input'];
  input: ReviewUpdateInput;
};

/** What a Google Maps link contains, before it is saved as a cafe. */
export type PlacePreview = {
  __typename?: 'PlacePreview';
  address: Scalars['String']['output'];
  /** Set when this place is already saved as a cafe. */
  existing: Maybe<CafeRef>;
  lat: Maybe<Scalars['Float']['output']>;
  lng: Maybe<Scalars['Float']['output']>;
  mapsUrl: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type Query = {
  __typename?: 'Query';
  cafe: Cafe;
  cafePreview: PlacePreview;
  cafes: Array<Cafe>;
  /** The logged-in user, or null. */
  me: Maybe<User>;
  /** Reviews you wrote or collaborate on. */
  myReviews: Array<Review>;
  review: Review;
};


export type QueryCafeArgs = {
  id: Scalars['Int']['input'];
};


export type QueryCafePreviewArgs = {
  mapsUrl: Scalars['String']['input'];
};


export type QueryReviewArgs = {
  id: Scalars['Int']['input'];
};

export type Review = {
  __typename?: 'Review';
  body: Scalars['String']['output'];
  cafeId: Scalars['Int']['output'];
  cafeName: Scalars['String']['output'];
  /** Whether the logged-in user can edit it (author or collaborator). */
  canEdit: Scalars['Boolean']['output'];
  collaborators: Array<User>;
  createdAt: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  /** Whether the logged-in user wrote this review. */
  isOwner: Scalars['Boolean']['output'];
  ownerId: Scalars['Int']['output'];
  ownerName: Scalars['String']['output'];
  rating: Scalars['Int']['output'];
  title: Scalars['String']['output'];
  updatedAt: Scalars['String']['output'];
  updatedByName: Scalars['String']['output'];
  /** Increases on every save; send it back with updateReview. */
  version: Scalars['Int']['output'];
};

export type ReviewInput = {
  body?: InputMaybe<Scalars['String']['input']>;
  rating: Scalars['Int']['input'];
  title: Scalars['String']['input'];
};

export type ReviewUpdateInput = {
  body: Scalars['String']['input'];
  rating: Scalars['Int']['input'];
  title: Scalars['String']['input'];
  /** The version you started editing from. A stale version fails with code CONFLICT. */
  version: Scalars['Int']['input'];
};

export type User = {
  __typename?: 'User';
  id: Scalars['Int']['output'];
  username: Scalars['String']['output'];
};



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  Cafe: ResolverTypeWrapper<CafeModel>;
  CafeRef: ResolverTypeWrapper<CafeRefModel>;
  CreateCafeInput: CreateCafeInput;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  PlacePreview: ResolverTypeWrapper<PlacePreviewModel>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Review: ResolverTypeWrapper<ReviewForViewerModel>;
  ReviewInput: ReviewInput;
  ReviewUpdateInput: ReviewUpdateInput;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  User: ResolverTypeWrapper<UserModel>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  Boolean: Scalars['Boolean']['output'];
  Cafe: CafeModel;
  CafeRef: CafeRefModel;
  CreateCafeInput: CreateCafeInput;
  Float: Scalars['Float']['output'];
  Int: Scalars['Int']['output'];
  Mutation: Record<PropertyKey, never>;
  PlacePreview: PlacePreviewModel;
  Query: Record<PropertyKey, never>;
  Review: ReviewForViewerModel;
  ReviewInput: ReviewInput;
  ReviewUpdateInput: ReviewUpdateInput;
  String: Scalars['String']['output'];
  User: UserModel;
};

export type CafeResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Cafe'] = ResolversParentTypes['Cafe']> = {
  address?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  avgRating?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  createdByName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  lat?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  lng?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  mapsUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  reviewCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  reviews?: Resolver<Array<ResolversTypes['Review']>, ParentType, ContextType>;
};

export type CafeRefResolvers<ContextType = Context, ParentType extends ResolversParentTypes['CafeRef'] = ResolversParentTypes['CafeRef']> = {
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type MutationResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  addCollaborator?: Resolver<ResolversTypes['Review'], ParentType, ContextType, RequireFields<MutationAddCollaboratorArgs, 'reviewId' | 'username'>>;
  createCafe?: Resolver<ResolversTypes['Cafe'], ParentType, ContextType, RequireFields<MutationCreateCafeArgs, 'input'>>;
  createReview?: Resolver<ResolversTypes['Review'], ParentType, ContextType, RequireFields<MutationCreateReviewArgs, 'cafeId' | 'input'>>;
  deleteReview?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteReviewArgs, 'id'>>;
  login?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationLoginArgs, 'password' | 'username'>>;
  logout?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  removeCollaborator?: Resolver<ResolversTypes['Review'], ParentType, ContextType, RequireFields<MutationRemoveCollaboratorArgs, 'reviewId' | 'userId'>>;
  signup?: Resolver<ResolversTypes['User'], ParentType, ContextType, RequireFields<MutationSignupArgs, 'password' | 'username'>>;
  updateReview?: Resolver<ResolversTypes['Review'], ParentType, ContextType, RequireFields<MutationUpdateReviewArgs, 'id' | 'input'>>;
};

export type PlacePreviewResolvers<ContextType = Context, ParentType extends ResolversParentTypes['PlacePreview'] = ResolversParentTypes['PlacePreview']> = {
  address?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  existing?: Resolver<Maybe<ResolversTypes['CafeRef']>, ParentType, ContextType>;
  lat?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  lng?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  mapsUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type QueryResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  cafe?: Resolver<ResolversTypes['Cafe'], ParentType, ContextType, RequireFields<QueryCafeArgs, 'id'>>;
  cafePreview?: Resolver<ResolversTypes['PlacePreview'], ParentType, ContextType, RequireFields<QueryCafePreviewArgs, 'mapsUrl'>>;
  cafes?: Resolver<Array<ResolversTypes['Cafe']>, ParentType, ContextType>;
  me?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  myReviews?: Resolver<Array<ResolversTypes['Review']>, ParentType, ContextType>;
  review?: Resolver<ResolversTypes['Review'], ParentType, ContextType, RequireFields<QueryReviewArgs, 'id'>>;
};

export type ReviewResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Review'] = ResolversParentTypes['Review']> = {
  body?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  cafeId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  cafeName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  canEdit?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  collaborators?: Resolver<Array<ResolversTypes['User']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  isOwner?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  ownerId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  ownerName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  rating?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedByName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  version?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type UserResolvers<ContextType = Context, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = {
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  username?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type Resolvers<ContextType = Context> = {
  Cafe?: CafeResolvers<ContextType>;
  CafeRef?: CafeRefResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  PlacePreview?: PlacePreviewResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Review?: ReviewResolvers<ContextType>;
  User?: UserResolvers<ContextType>;
};


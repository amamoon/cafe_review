import type { Resolvers } from "./generated/schema_types.ts";
import { requireUser } from "./context.ts";

// Resolvers stay thin: check who is asking, then hand off to a service.
// Argument, parent and return types all come from schema.graphql via codegen.

export const resolvers: Resolvers = {
  Query: {
    me: (_parent, _args, ctx) => ctx.user ?? null,

    cafes: (_parent, _args, ctx) => {
      requireUser(ctx);
      return ctx.services.cafes.list();
    },

    cafe: (_parent, { id }, ctx) => {
      requireUser(ctx);
      return ctx.services.cafes.get(id);
    },

    cafePreview: (_parent, { mapsUrl }, ctx) => {
      requireUser(ctx);
      return ctx.services.cafes.preview(mapsUrl);
    },

    review: (_parent, { id }, ctx) => ctx.services.reviews.get(id, requireUser(ctx)),

    myReviews: (_parent, _args, ctx) => ctx.services.reviews.listForUser(requireUser(ctx)),
  },

  Mutation: {
    signup: (_parent, args, ctx) => {
      const session = ctx.services.auth.signup(args);
      ctx.startSession(session);
      return session.user;
    },

    login: (_parent, args, ctx) => {
      const session = ctx.services.auth.login(args);
      ctx.startSession(session);
      return session.user;
    },

    logout: (_parent, _args, ctx) => {
      ctx.services.auth.logout(ctx.sessionToken);
      ctx.endSession();
      return true;
    },

    createCafe: (_parent, { input }, ctx) => ctx.services.cafes.create(input, requireUser(ctx)),

    createReview: (_parent, { cafeId, input }, ctx) =>
      ctx.services.reviews.create(cafeId, input, requireUser(ctx)),

    updateReview: (_parent, { id, input }, ctx) => ctx.services.reviews.update(id, input, requireUser(ctx)),

    deleteReview: (_parent, { id }, ctx) => {
      ctx.services.reviews.remove(id, requireUser(ctx));
      return true;
    },

    addCollaborator: (_parent, { reviewId, username }, ctx) =>
      ctx.services.reviews.addCollaborator(reviewId, username, requireUser(ctx)),

    removeCollaborator: (_parent, { reviewId, userId }, ctx) =>
      ctx.services.reviews.removeCollaborator(reviewId, userId, requireUser(ctx)),
  },

  Cafe: {
    reviews: (cafe, _args, ctx) => ctx.services.reviews.listForCafe(cafe.id, requireUser(ctx)),
  },
};

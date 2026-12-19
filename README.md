# Cafe Review

A small web app for writing cafe reviews together. Each person has their own account; the author of a review can invite other people by username to co-edit it.

## Features

- Accounts with username and password (sessions in an http-only cookie, passwords hashed with scrypt)
- Add a cafe by pasting its Google Maps link. The name, address and map pin are read from the link, you check them, and save. The same place can't be added twice.
- Browse cafes with average rating and review count, each with an "Open in Google Maps" link
- Write a review (title, 1 to 5 stars, text) for any cafe
- Invite collaborators by username; the author and collaborators can edit, everyone else can read
- Collaborators can leave a review; only the author can remove people or delete the review
- "My reviews" lists everything you wrote or collaborate on
- Edits are safe when two people work at once: the editor picks up others' saves every few seconds, and if two people save at the same time the second person sees the other version and chooses to keep theirs or take the other one, so nothing is silently overwritten

## Workspace layout

This is an [Nx](https://nx.dev) workspace with npm workspaces and two apps:

```
apps/
  api/                         Express 5 + GraphQL API (project name: api)
    src/index.ts               starts the server (and serves the built web app if present)
    src/app.ts                 creates the services and mounts GraphQL (graphql-yoga) at /api/graphql
    src/services/              business logic, no Express inside
      auth_service.ts          sign up, log in, sessions, password hashing
      cafe_service.ts          list, view, preview and add cafes, duplicate check
      review_service.ts        reviews, collaborators, safe concurrent edits
    src/utils/map_utils.ts     reads cafe details from Google Maps links (pure helpers, no state)
    src/graphql/schema.graphql GraphQL schema (types, queries, mutations): the source of truth
    src/graphql/generated/     resolver types generated from the schema (do not edit)
    src/graphql/resolvers.ts   thin resolvers: check the logged-in user, call a service
    src/graphql/context.ts     per-request context: services, current user, session cookie
    src/errors.ts              NotFoundError, ForbiddenError, ConflictError, ...
    src/validation.ts          zod validation helpers
    src/types.ts               shared shapes (User, Review, ...)
    src/db.ts                  SQLite schema, migrations, typed query helpers
    src/**/*.test.ts           tests (Vitest + Supertest, in-memory database, no network)
  web/                         React 19 + Vite front end (project name: web)
    src/pages/<page>/          one folder per page, each with:
      <page>_page.tsx          the view: renders state, no data fetching
      <page>_view_model.ts     the view model: a hook with the page's state, actions and GraphQL operations
                               (pages: auth, cafes, cafe, review, my_reviews)
    src/app/                   app shell, hash router, current-user context
    src/components/            shared views (stars, review card, loading/error state)
    src/graphql/               typed client (gql + ApiError), shared fragments, useQuery hook
    src/graphql/generated/     typed documents generated from the schema and the graphql(`...`) calls (do not edit)
    src/lib/format.ts          small formatting helpers
    src/types.ts               shapes returned by the API
nx.json                        task defaults and caching
eslint.config.js               lint rules for both apps
tsconfig.base.json             shared TypeScript settings
.nvmrc                         Node version (26, the current LTS)
```

## Run it locally

Requires Node.js 26 (the current LTS). With nvm: `nvm install && nvm use` picks it up from `.nvmrc`.

```bash
npm install
npm run dev
```

Open http://localhost:5173. `npm run dev` runs `nx dev web`, which starts the API on port 3001 first (Vite proxies `/api` to it). Data is stored in `apps/api/data/cafe-review.db` (git-ignored); delete that file to start fresh.

To try collaboration, sign up as one user in a normal window and a second user in a private window, then invite the second user from a review's Collaborators panel.

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | API + web with reload (`nx dev web`) |
| `npm test` | Run tests in every project (`nx run-many -t test`) |
| `npm run typecheck` | Type-check every project |
| `npm run lint` | ESLint every project |
| `npm run codegen` | Regenerate GraphQL types (also runs automatically before dev, build, test, lint and typecheck) |
| `npm run build` | Build the web app to `apps/web/dist` |
| `npm start` | Build the web app and serve everything from the API on http://localhost:3001 |
| `npx nx dev api` / `npx nx test api` | Run one target for one project |
| `npm run graph` | Open the Nx project graph |

Nx caches `build`, `test`, `typecheck` and `lint`, so re-running them without changes is instant.

API environment variables: `PORT` (default 3001) and `DB_PATH` (default `data/cafe-review.db`, relative to `apps/api`).

## Code style

- Prefer `interface` for object shapes and component props; use `type` where it fits better (unions, aliases, `Omit<...>`, `ReturnType<...>`).

## Types

Everything is typed end to end; avoid `any` and `unknown`.

- `apps/api/src/graphql/schema.graphql` is the single source of truth. [GraphQL Code Generator](https://the-guild.dev/graphql/codegen) turns it into:
  - **API:** a `Resolvers` type, so every resolver's arguments, parent and return value are checked against the schema and the service types.
  - **Web:** a typed document for every `graphql(\`...\`)` operation in a view model, so `gql(document, variables)` knows the exact variables it needs and the shape it returns. `src/types.ts` names those generated shapes (`Review`, `Cafe`, ...).
- Service inputs are typed from their zod schemas (`z.input<...>`); zod still enforces lengths, formats and trimming at runtime.
- Error details (`current` on an edit conflict, `existing` on a duplicate cafe) are typed on both sides.
- After changing the schema or an operation, codegen runs automatically before dev, build, test, lint and typecheck; run `npm run codegen` to do it by hand.

The one deliberate `unknown` is `errorText(err)` in the web app, which receives values from `catch`, which TypeScript itself types as `unknown`.

## How Google Maps links work

No Google API key is needed. When you paste a link the API:

1. Follows short share links (`maps.app.goo.gl/...`) to the full Google Maps URL.
2. Reads the place name, pin coordinates and Google's place id from the URL.
3. Tries to read the address from the place page's metadata. If that doesn't work (Google changes the page, a consent screen, no network), the form asks you to type the address.

The place id and coordinates are stored with the cafe so the same place can't be added twice. If address lookup proves unreliable, the next step is the official Google Places API, which needs an API key with billing.

## API (GraphQL)

The web app talks to one endpoint, `POST /api/graphql`. While `npm run dev` is running, open http://localhost:5173/api/graphql in a browser for GraphiQL, an in-browser explorer with the full schema and autocomplete (log in through the app first so the session cookie is set).

Login uses an http-only session cookie set by the `signup` and `login` mutations. Everything except `me`, `signup`, `login` and `logout` needs a logged-in user.

| Queries | Mutations |
| --- | --- |
| `me` | `signup(username, password)` / `login(...)` / `logout` |
| `cafes` (with `reviewCount`, `avgRating`) | `createCafe(input: { mapsUrl, name?, address? })` |
| `cafe(id)` (with nested `reviews`) | `createReview(cafeId, input: { title, body?, rating })` |
| `cafePreview(mapsUrl)` (with `existing` if already saved) | `updateReview(id, input: { title, body, rating, version })` |
| `review(id)` | `deleteReview(id)` (author only) |
| `myReviews` | `addCollaborator(reviewId, username)` (author only) |
| | `removeCollaborator(reviewId, userId)` (author, or the collaborator leaving) |

Errors come back in the standard GraphQL `errors` array. Each one's `extensions` has a `code` (`UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `BAD_USER_INPUT`, `CONFLICT`) and a matching `status`. A stale `updateReview` fails with `CONFLICT` and includes `current`, the latest version of the review; a duplicate `createCafe` includes `existing`.

Example:

```graphql
query {
  cafes { id name avgRating reviews { title rating collaborators { username } } }
}
```

## Not built yet

Hosting, password reset, photos, editing or deleting cafes, live typing together (edits sync on save, not keystroke by keystroke), and a shared types library between api and web.

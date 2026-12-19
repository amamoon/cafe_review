import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp, GRAPHQL_PATH } from "./app.ts";
import { openDb } from "./db.ts";
import type { Cafe, CafeRef, PlacePreview, Review, User } from "./graphql/generated/schema_types.ts";

// Never touch the network in tests: every outgoing request gets a 404.
const offline: typeof fetch = async () => new Response("", { status: 404 });

const mapsLink = (name: string, lat = 51.5, lng = -0.12) =>
  `https://www.google.com/maps/place/${encodeURIComponent(name)}/@${lat},${lng},17z`;

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
type Variables = Record<string, JsonValue>;

interface ErrorExtensions {
  code: string;
  status: number;
  current?: Review;
  existing?: CafeRef;
}

interface GqlError {
  message: string;
  extensions: ErrorExtensions;
}

interface GqlResponse<T> {
  data?: T;
  errors?: GqlError[];
}

let app: ReturnType<typeof createApp>;

beforeEach(() => {
  app = createApp(openDb(":memory:"), { fetch: offline });
});

/** A client that keeps its own cookies, like one browser. */
function client() {
  const agent = request.agent(app);

  async function gql<T>(query: string, variables: Variables = {}): Promise<GqlResponse<T>> {
    const res = await agent.post(GRAPHQL_PATH).send({ query, variables });
    return res.body;
  }

  /** Run an operation that should succeed and return its data. */
  async function ok<T>(query: string, variables?: Variables): Promise<T> {
    const res = await gql<T>(query, variables);
    expect(res.errors).toBeUndefined();
    if (!res.data) throw new Error("No data in response");
    return res.data;
  }

  /** Run an operation that should fail and return its first error. */
  async function fails(query: string, variables?: Variables): Promise<GqlError> {
    const res = await gql<null>(query, variables);
    const [first] = res.errors ?? [];
    if (!first) throw new Error("Expected an error but the operation succeeded");
    return first;
  }

  return { gql, ok, fails };
}

type Client = ReturnType<typeof client>;

const REVIEW_FIELDS = `id title body rating version updatedByName isOwner canEdit collaborators { id username }`;

const SIGNUP = `mutation ($u: String!, $p: String!) { signup(username: $u, password: $p) { id username } }`;
const LOGIN = `mutation ($u: String!, $p: String!) { login(username: $u, password: $p) { id username } }`;
const ME = `{ me { id username } }`;
const CREATE_CAFE = `mutation ($input: CreateCafeInput!) { createCafe(input: $input) { id name address mapsUrl } }`;
const CREATE_REVIEW = `mutation ($cafeId: Int!, $input: ReviewInput!) { createReview(cafeId: $cafeId, input: $input) { ${REVIEW_FIELDS} } }`;
const UPDATE_REVIEW = `mutation ($id: Int!, $input: ReviewUpdateInput!) { updateReview(id: $id, input: $input) { ${REVIEW_FIELDS} } }`;
const ADD_COLLAB = `mutation ($id: Int!, $u: String!) { addCollaborator(reviewId: $id, username: $u) { ${REVIEW_FIELDS} } }`;
const MY_REVIEWS = `{ myReviews { id } }`;

interface MeData {
  me: User | null;
}
interface CreateCafeData {
  createCafe: Cafe;
}
interface CreateReviewData {
  createReview: Review;
}
interface UpdateReviewData {
  updateReview: Review;
}
interface AddCollaboratorData {
  addCollaborator: Review;
}
interface MyReviewsData {
  myReviews: Review[];
}

async function signup(username: string): Promise<Client> {
  const c = client();
  await c.ok(SIGNUP, { u: username, p: "password123" });
  return c;
}

async function cafeWithReview(owner: Client, name = "Drip") {
  const { createCafe } = await owner.ok<CreateCafeData>(CREATE_CAFE, { input: { mapsUrl: mapsLink(name) } });
  const { createReview } = await owner.ok<CreateReviewData>(CREATE_REVIEW, {
    cafeId: createCafe.id,
    input: { title: "Ok", rating: 3 },
  });
  return { cafe: createCafe, review: createReview };
}

describe("accounts", () => {
  it("signs up, reports the session, logs out and back in", async () => {
    const alice = await signup("alice");
    expect((await alice.ok<MeData>(ME)).me?.username).toBe("alice");
    await alice.ok(`mutation { logout }`);
    expect((await alice.ok<MeData>(ME)).me).toBeNull();
    const wrong = await alice.fails(LOGIN, { u: "alice", p: "nope-nope" });
    expect(wrong.extensions.code).toBe("UNAUTHENTICATED");
    await alice.ok(LOGIN, { u: "ALICE", p: "password123" });
  });

  it("rejects duplicate usernames and short passwords", async () => {
    await signup("alice");
    expect((await client().fails(SIGNUP, { u: "Alice", p: "password123" })).extensions.code).toBe("CONFLICT");
    expect((await client().fails(SIGNUP, { u: "bob", p: "short" })).extensions.code).toBe("BAD_USER_INPUT");
  });

  it("requires login for cafes", async () => {
    const err = await client().fails(`{ cafes { id } }`);
    expect(err.extensions).toMatchObject({ code: "UNAUTHENTICATED", status: 401 });
  });
});

describe("cafes and collaborative reviews", () => {
  it("lets an owner invite a collaborator who can then edit", async () => {
    const alice = await signup("alice");
    const bob = await signup("bob");
    const carol = await signup("carol");

    const { createCafe: cafe } = await alice.ok<CreateCafeData>(CREATE_CAFE, {
      input: { mapsUrl: mapsLink("Bean There"), address: "1 Main St" },
    });
    const { createReview: review } = await alice.ok<CreateReviewData>(CREATE_REVIEW, {
      cafeId: cafe.id,
      input: { title: "Great flat white", body: "Cozy.", rating: 4 },
    });

    // Bob can read but not edit until invited.
    const asBob = await bob.ok<{ review: Review }>(`query ($id: Int!) { review(id: $id) { canEdit } }`, {
      id: review.id,
    });
    expect(asBob.review.canEdit).toBe(false);
    const edit = { title: "x", body: "", rating: 1, version: 1 };
    expect((await bob.fails(UPDATE_REVIEW, { id: review.id, input: edit })).extensions.code).toBe("FORBIDDEN");
    expect((await bob.fails(ADD_COLLAB, { id: review.id, u: "carol" })).extensions.code).toBe("FORBIDDEN");

    expect((await alice.fails(ADD_COLLAB, { id: review.id, u: "nobody" })).extensions.code).toBe("NOT_FOUND");
    const { addCollaborator } = await alice.ok<AddCollaboratorData>(ADD_COLLAB, { id: review.id, u: "bob" });
    expect(addCollaborator.collaborators.map((c) => c.username)).toEqual(["bob"]);

    const { updateReview } = await bob.ok<UpdateReviewData>(UPDATE_REVIEW, {
      id: review.id,
      input: { title: "Great flat white", body: "Cozy. Pastries are excellent too.", rating: 5, version: 1 },
    });
    expect(updateReview).toMatchObject({ version: 2, updatedByName: "bob" });

    // Shows up in Bob's "my reviews"; not in Carol's.
    expect((await bob.ok<MyReviewsData>(MY_REVIEWS)).myReviews).toHaveLength(1);
    expect((await carol.ok<MyReviewsData>(MY_REVIEWS)).myReviews).toHaveLength(0);

    // Cafe list aggregates ratings, and a cafe lists its reviews.
    const { cafes } = await carol.ok<{ cafes: Cafe[] }>(`{ cafes { name reviewCount avgRating } }`);
    expect(cafes[0]).toMatchObject({ name: "Bean There", reviewCount: 1, avgRating: 5 });
    const detail = await carol.ok<{ cafe: Cafe }>(
      `query ($id: Int!) { cafe(id: $id) { address reviews { title canEdit } } }`,
      { id: cafe.id },
    );
    expect(detail.cafe).toMatchObject({ address: "1 Main St", reviews: [{ title: "Great flat white", canEdit: false }] });

    // Only the owner deletes.
    const del = `mutation ($id: Int!) { deleteReview(id: $id) }`;
    expect((await bob.fails(del, { id: review.id })).extensions.code).toBe("FORBIDDEN");
    expect((await alice.ok<{ deleteReview: boolean }>(del, { id: review.id })).deleteReview).toBe(true);
  });

  it("rejects a stale save instead of overwriting a collaborator's edit", async () => {
    const alice = await signup("alice");
    const bob = await signup("bob");
    const { review } = await cafeWithReview(alice);
    await alice.ok(ADD_COLLAB, { id: review.id, u: "bob" });

    await bob.ok(UPDATE_REVIEW, { id: review.id, input: { title: "Bob's take", body: "", rating: 4, version: 1 } });
    const stale = await alice.fails(UPDATE_REVIEW, {
      id: review.id,
      input: { title: "Alice's take", body: "", rating: 2, version: 1 },
    });
    expect(stale.message).toMatch(/bob saved changes/);
    expect(stale.extensions).toMatchObject({ code: "CONFLICT", status: 409 });
    expect(stale.extensions.current?.title).toBe("Bob's take");
  });

  it("lets a collaborator leave a review", async () => {
    const alice = await signup("alice");
    const bob = await signup("bob");
    const { review } = await cafeWithReview(alice);
    const { addCollaborator } = await alice.ok<AddCollaboratorData>(ADD_COLLAB, { id: review.id, u: "bob" });
    const bobId = addCollaborator.collaborators[0].id;
    const { removeCollaborator } = await bob.ok<{ removeCollaborator: Review }>(
      `mutation ($id: Int!, $userId: Int!) { removeCollaborator(reviewId: $id, userId: $userId) { ${REVIEW_FIELDS} } }`,
      { id: review.id, userId: bobId },
    );
    expect(removeCollaborator).toMatchObject({ collaborators: [], canEdit: false });
  });
});

describe("adding cafes from Google Maps links", () => {
  const PREVIEW = `query ($url: String!) { cafePreview(mapsUrl: $url) { name lat lng existing { id name } } }`;
  interface PreviewData {
    cafePreview: PlacePreview;
  }

  it("previews and saves a cafe from a full link, and blocks duplicates", async () => {
    const alice = await signup("alice");
    const link =
      "https://www.google.com/maps/place/Monmouth+Coffee+Company/@51.5054,-0.0918,17z/data=!3m1!4b1!4m6!3m5!1s0x487603569f8f1b03:0x2d1c8e3f5f2b1a2c!8m2!3d51.50546!4d-0.09185";
    const { cafePreview } = await alice.ok<PreviewData>(PREVIEW, { url: link });
    expect(cafePreview).toMatchObject({ name: "Monmouth Coffee Company", lat: 51.50546, lng: -0.09185, existing: null });

    const { createCafe } = await alice.ok<CreateCafeData>(CREATE_CAFE, {
      input: { mapsUrl: link, name: "Monmouth Coffee", address: "2 Park St, London" },
    });
    expect(createCafe).toMatchObject({ name: "Monmouth Coffee", address: "2 Park St, London", mapsUrl: link });

    // Same place again, even via a slightly different link.
    const again = link.replace("@51.5054,-0.0918,17z", "@51.506,-0.092,15z");
    expect((await alice.ok<PreviewData>(PREVIEW, { url: again })).cafePreview.existing?.id).toBe(createCafe.id);
    const dup = await alice.fails(CREATE_CAFE, { input: { mapsUrl: again } });
    expect(dup.extensions.code).toBe("CONFLICT");
    expect(dup.extensions.existing?.id).toBe(createCafe.id);
  });

  it("rejects links that are not Google Maps", async () => {
    const alice = await signup("alice");
    for (const mapsUrl of ["https://example.com/cafe", "not a link"]) {
      expect((await alice.fails(CREATE_CAFE, { input: { mapsUrl } })).extensions.code).toBe("BAD_USER_INPUT");
    }
  });
});

describe("schema", () => {
  it("rejects fields that are not in the schema", async () => {
    const res = await client().gql(`{ nope }`);
    expect(res.errors?.[0].message).toMatch(/Cannot query field "nope"/);
  });
});

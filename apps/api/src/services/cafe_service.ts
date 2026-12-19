import { z } from "zod";
import { queryAll, queryOne, type DB } from "../db.ts";
import { ConflictError, NotFoundError, ValidationError } from "../errors.ts";
import type { Cafe, CafeRef, User } from "../types.ts";
import { validate } from "../validation.ts";
import { lookupMapsLink, MapsLinkError, type FetchFn, type PlaceInfo } from "../utils/map_utils.ts";

const mapsUrlSchema = z.string().trim().min(1, "Paste a Google Maps link for the cafe");

const createSchema = z.object({
  mapsUrl: mapsUrlSchema,
  // Optional overrides, e.g. after the person fixed the name or address in the form.
  name: z.string().trim().max(100).nullish(),
  address: z.string().trim().max(200).nullish(),
});

export type CreateCafeInput = z.input<typeof createSchema>;

// Every cafe query returns the same shape, including its rating summary.
const CAFE_SELECT = `
  SELECT c.id, c.name, c.address, c.maps_url AS mapsUrl, c.lat, c.lng, c.created_at AS createdAt,
         u.username AS createdByName,
         COUNT(r.id) AS reviewCount, ROUND(AVG(r.rating), 1) AS avgRating
  FROM cafes c
  JOIN users u ON u.id = c.created_by
  LEFT JOIN reviews r ON r.cafe_id = c.id`;

/** Roughly 10 metres; two pins this close are treated as the same place. */
const SAME_PLACE_DEGREES = 0.0001;

export interface PlacePreview extends PlaceInfo {
  existing: CafeRef | null;
}

export function createCafeService(db: DB, deps: { fetch?: FetchFn } = {}) {
  const fetchFn = deps.fetch ?? fetch;

  async function lookupPlace(mapsUrl: string): Promise<PlaceInfo> {
    try {
      return await lookupMapsLink(mapsUrl, fetchFn);
    } catch (err) {
      if (err instanceof MapsLinkError) throw new ValidationError(err.message);
      throw err;
    }
  }

  /** A cafe already saved for the same place: same Google place id, or a pin within ~10 m. */
  function findExisting(place: PlaceInfo): CafeRef | undefined {
    if (place.placeKey) {
      const hit = queryOne<CafeRef>(db, "SELECT id, name FROM cafes WHERE place_key = ?", place.placeKey);
      if (hit) return hit;
    }
    if (place.lat !== null && place.lng !== null) {
      const d = SAME_PLACE_DEGREES;
      return queryOne<CafeRef>(
        db,
        "SELECT id, name FROM cafes WHERE lat BETWEEN ? AND ? AND lng BETWEEN ? AND ? LIMIT 1",
        place.lat - d,
        place.lat + d,
        place.lng - d,
        place.lng + d,
      );
    }
    return undefined;
  }

  function get(id: number): Cafe {
    const cafe = queryOne<Cafe>(db, `${CAFE_SELECT} WHERE c.id = ? GROUP BY c.id`, id);
    if (!cafe) throw new NotFoundError("Cafe not found");
    return cafe;
  }

  return {
    list(): Cafe[] {
      return queryAll<Cafe>(db, `${CAFE_SELECT} GROUP BY c.id ORDER BY c.name COLLATE NOCASE`);
    },

    get,

    /** Preview what a Google Maps link contains before saving it as a cafe. */
    async preview(link: string): Promise<PlacePreview> {
      const mapsUrl = validate(mapsUrlSchema, link);
      const place = await lookupPlace(mapsUrl);
      return { ...place, existing: findExisting(place) ?? null };
    },

    async create(input: CreateCafeInput, creator: User): Promise<Cafe> {
      const { mapsUrl, name: nameOverride, address: addressOverride } = validate(createSchema, input);
      const place = await lookupPlace(mapsUrl);
      const existing = findExisting(place);
      if (existing) throw new ConflictError(`${existing.name} is already here`, { existing });

      const name = nameOverride || place.name;
      if (!name) throw new ValidationError("Couldn't read the cafe's name from that link; please type it");
      const address = addressOverride ?? place.address;
      const result = db
        .prepare(
          `INSERT INTO cafes (name, address, maps_url, lat, lng, place_key, created_by)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(name, address, place.mapsUrl, place.lat, place.lng, place.placeKey, creator.id);
      return get(Number(result.lastInsertRowid));
    },
  };
}

export type CafeService = ReturnType<typeof createCafeService>;

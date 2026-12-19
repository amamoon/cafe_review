import { useCallback, useState, type FormEvent } from "react";
import { go } from "../../app/router.ts";
import { gql } from "../../graphql/client.ts";
import { graphql } from "../../graphql/generated/gql.ts";
import { useQuery } from "../../graphql/use_query.ts";
import { errorText } from "../../lib/format.ts";
import type { PlacePreview } from "../../types.ts";

const CAFES = graphql(`
  query Cafes {
    cafes {
      ...CafeFields
    }
  }
`);

const CAFE_PREVIEW = graphql(`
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
`);

const CREATE_CAFE = graphql(`
  mutation CreateCafe($input: CreateCafeInput!) {
    createCafe(input: $input) {
      ...CafeFields
    }
  }
`);

export function useCafesViewModel() {
  const load = useCallback(async () => (await gql(CAFES)).cafes, []);
  const cafes = useQuery(load);

  return { cafes: cafes.data, error: cafes.error, addCafe: useAddCafe() };
}

/** The "add a cafe from a Google Maps link" flow: paste link → check details → save. */
function useAddCafe() {
  const [link, setLink] = useState("");
  const [preview, setPreview] = useState<PlacePreview | undefined>();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function reset() {
    setLink("");
    setPreview(undefined);
    setName("");
    setAddress("");
    setError("");
  }

  async function run(action: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  function lookUp(e: FormEvent) {
    e.preventDefault();
    return run(async () => {
      const { cafePreview } = await gql(CAFE_PREVIEW, { mapsUrl: link });
      setPreview(cafePreview);
      setName(cafePreview.name);
      setAddress(cafePreview.address);
    });
  }

  function save(e: FormEvent) {
    e.preventDefault();
    if (!preview) return;
    return run(async () => {
      const { createCafe } = await gql(CREATE_CAFE, {
        input: { mapsUrl: preview.mapsUrl, name, address },
      });
      reset();
      go(`#/cafe/${createCafe.id}`);
    });
  }

  return { link, setLink, preview, name, setName, address, setAddress, error, busy, lookUp, save, reset };
}

export type AddCafeViewModel = ReturnType<typeof useAddCafe>;

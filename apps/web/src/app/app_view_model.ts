import { useEffect, useState } from "react";
import { gql } from "../graphql/client.ts";
import { graphql } from "../graphql/generated/gql.ts";
import type { User } from "../types.ts";
import { go } from "./router.ts";

const ME = graphql(`
  query Me {
    me {
      ...UserFields
    }
  }
`);

const LOGOUT = graphql(`
  mutation Logout {
    logout
  }
`);

export function useAppViewModel() {
  /** undefined while checking the session, null when logged out. */
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    gql(ME).then(
      (data) => setUser(data.me),
      () => setUser(null),
    );
  }, []);

  async function logout() {
    await gql(LOGOUT);
    setUser(null);
    go("#/");
  }

  return { user, setUser, logout };
}

import { useState, type FormEvent } from "react";
import { gql } from "../../graphql/client.ts";
import { graphql } from "../../graphql/generated/gql.ts";
import { errorText } from "../../lib/format.ts";
import type { User } from "../../types.ts";

const SIGNUP = graphql(`
  mutation Signup($username: String!, $password: String!) {
    signup(username: $username, password: $password) {
      ...UserFields
    }
  }
`);

const LOGIN = graphql(`
  mutation Login($username: String!, $password: String!) {
    login(username: $username, password: $password) {
      ...UserFields
    }
  }
`);

export type AuthMode = "login" | "signup";

export function useAuthViewModel(onAuthed: (user: User) => void) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const variables = { username, password };
      const user =
        mode === "login"
          ? (await gql(LOGIN, variables)).login
          : (await gql(SIGNUP, variables)).signup;
      onAuthed(user);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  function toggleMode() {
    setMode(mode === "login" ? "signup" : "login");
    setError("");
  }

  return { mode, username, setUsername, password, setPassword, error, busy, submit, toggleMode };
}

import { createContext, useContext } from "react";
import type { User } from "../types.ts";

export const UserContext = createContext<User | null>(null);

export function useCurrentUser() {
  return useContext(UserContext);
}

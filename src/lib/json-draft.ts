import { createContext } from "svelte";

// Scoped to the current tab's layout. User documents never go into browser storage.
export const [getJsonDraft, setJsonDraft] = createContext<{
  input?: string;
  schema?: string;
  validate?: boolean;
}>();

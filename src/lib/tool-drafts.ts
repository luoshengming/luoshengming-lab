import { createContext, onMount } from 'svelte';
import type { Codec, Direction } from './codec.ts';
import type { RegexInput } from './regex.ts';
import type { TimeUnit } from './time-tool.ts';

interface Drafts {
  json: { input: string; schema: string; validate: boolean };
  regex: RegexInput;
  codec: { input: string; format: Codec; direction: Direction };
  time: { input: string; unit: TimeUnit; offset: number };
  color: { inputs: string[]; active: number };
}

const [getDrafts, setDrafts] = createContext<Partial<Drafts>>();

export function provideDrafts() {
  setDrafts({});
}

// Store input only on unmount. SvelteKit history snapshots may be serialized,
// so document contents belong to the live layout instance instead.
export function useDraft<K extends keyof Drafts>(key: K) {
  const drafts = getDrafts();
  return {
    saved: drafts[key],
    capture(read: () => Drafts[K]) {
      onMount(() => () => {
        drafts[key] = read();
      });
    },
  };
}

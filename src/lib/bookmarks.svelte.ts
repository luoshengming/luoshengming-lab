import { createContext, onMount } from 'svelte';
import { savedKey, savedResourceIds } from './resources.ts';

class Bookmarks {
  ids = $state<string[]>([]);
  temporary = $state(false);

  // Keep only this tab's unsaved intentions. An edit in another tab can
  // still change any untouched ID while writing here is unavailable.
  private readonly changes = new Map<string, boolean>();

  private merge(stored: string[]) {
    const merged = new Set(stored);
    for (const [id, add] of this.changes) {
      if (add) merged.add(id);
      else merged.delete(id);
    }
    return [...merged];
  }

  reload() {
    const stored = savedResourceIds();
    if (stored) this.ids = this.merge(stored);
  }

  toggle(id: string) {
    this.changes.set(id, !this.ids.includes(id));
    const stored = savedResourceIds();
    this.ids = this.merge(stored ?? this.ids);
    this.temporary = true;
    if (!stored) return;
    try {
      localStorage.setItem(savedKey, JSON.stringify(this.ids));
      this.changes.clear();
      this.temporary = false;
    } catch {
      // Keep the pending changes for the next edit.
    }
  }
}

const [getBookmarks, setBookmarks] = createContext<Bookmarks>();

export { getBookmarks };

export function provideBookmarks() {
  const state = new Bookmarks();
  setBookmarks(state);
  onMount(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === null || event.key === savedKey) state.reload();
    };
    const refresh = () => state.reload();
    refresh();
    window.addEventListener('storage', sync);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', refresh);
    };
  });
}

import type { ContinueWatchingEntry } from '$lib/types';
import { getAllEntries, saveProgress, clearEntry } from '$lib/continueWatching';

class CWStore {
  entries = $state<Record<string, ContinueWatchingEntry>>({});

  load() {
    this.entries = getAllEntries();
  }

  set(videoId: string, progress: number, duration: number) {
    saveProgress(videoId, progress, duration);
    this.entries = getAllEntries();
  }

  remove(videoId: string) {
    clearEntry(videoId);
    this.entries = getAllEntries();
  }
}

export const cwStore = new CWStore();

import { computed } from '@angular/core'
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals'

export interface BuggyState {
  readonly selectedHashes: string[] // <-- the bug: mutable array element type
}

const initialState: BuggyState = { selectedHashes: [] }

export const BuggyStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(store => ({
    count: computed(() => store.selectedHashes().length),
  })),
  withMethods(store => ({
    setHashes(hashes: string[]): void {
      patchState(store, { selectedHashes: hashes })
    },
  })),
)

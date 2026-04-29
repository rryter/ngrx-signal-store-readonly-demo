import { computed } from '@angular/core'
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals'

export interface SafeState {
  readonly selectedHashes: readonly string[] // <-- compile-time guard
}

const initialState: SafeState = { selectedHashes: [] }

export const SafeStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(store => ({
    count: computed(() => store.selectedHashes().length),
  })),
  withMethods(store => ({
    // readonly parameter — accepts BOTH mutable and readonly arrays from callers
    setHashes(hashes: readonly string[]): void {
      patchState(store, { selectedHashes: hashes })
    },
  })),
)

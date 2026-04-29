# NgRx SignalStore Array-Reference Leak Demo

This app demonstrates a subtle but dangerous state-mutation bug in `@ngrx/signals` SignalStore.

## Three Takeaways

### 1. Signal Store does not deep-freeze state; consumers receive the live reference

When you call `store.selectedHashes()`, SignalStore returns the actual array stored in state — not a defensive copy. Any code that holds this reference can mutate the store's internal state in-place, bypassing `patchState` entirely and breaking the unidirectional data-flow guarantee.

### 2. `readonly string[]` is the only compile-time guard against in-place mutation of store-owned arrays

Declaring the state property as `readonly string[]` causes TypeScript to infer the signal's return type as `readonly string[]`. Methods like `.push()`, `.splice()`, and `.sort()` are absent from that type, so any attempt to call them produces a compile error — stopping the bug before it reaches runtime.

### 3. A `@ts-expect-error` test pins the invariant against future regressions

`safe-mutation.spec.ts` contains:

```ts
// @ts-expect-error - readonly array must reject .push at compile time.
hashes.push('LEAK')
```

- While `selectedHashes` is `readonly string[]`, `.push` is a type error, so `@ts-expect-error` is satisfied and the test compiles cleanly.
- If someone weakens the type back to `string[]`, `.push` becomes valid, `@ts-expect-error` no longer suppresses a real error, and the TypeScript compiler fails the build — catching the regression automatically.

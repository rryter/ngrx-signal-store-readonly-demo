import { TestBed } from '@angular/core/testing'
import { SafeStore } from './safe.store'

describe('SafeStore readonly invariant', () => {
  it('refuses in-place mutation at compile time', () => {
    const store = TestBed.inject(SafeStore)
    store.setHashes(['a'])

    const hashes = store.selectedHashes()
    // @ts-expect-error - readonly array must reject .push at compile time.
    // If this line ever compiles, someone weakened the readonly contract.
    hashes.push('LEAK')
  })
})

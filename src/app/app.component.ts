import { Component, inject, signal } from '@angular/core'
import { BuggyStore } from './buggy.store'
import { SafeStore } from './safe.store'

@Component({
  selector: 'app-root',
  standalone: true,
  styles: [`
    :host {
      display: block;
      font-family: 'Inter', system-ui, sans-serif;
      max-width: 760px;
      margin: 48px auto;
      padding: 0 24px;
      color: #1a1a2e;
    }
    h1 {
      font-size: 1.6rem;
      font-weight: 700;
      margin-bottom: 32px;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 16px;
    }
    h2 {
      font-size: 1.15rem;
      font-weight: 600;
      margin: 32px 0 12px;
    }
    p {
      margin: 8px 0;
      line-height: 1.6;
    }
    code {
      background: #f1f5f9;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 0.9em;
    }
    .bug { color: #c0392b; font-weight: 600; }
    .safe { color: #27ae60; font-weight: 600; }
    .card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 20px 24px;
      margin-top: 8px;
    }
  `],
  template: `
    <h1>NgRx SignalStore array-reference leak demo</h1>

    <h2>1. Buggy store (mutable <code>string[]</code>)</h2>
    <div class="card">
      <p>Initial count: {{ buggyInitialCount() }}</p>
      <p>After external <code>.push('LEAK')</code> on the returned array: {{ buggyLeakedCount() }}</p>
      <p>
        <strong>Was the store mutated from outside without patchState?</strong>
        <span [class]="buggyLeaked() ? 'bug' : 'safe'">
          {{ buggyLeaked() ? 'YES — bug confirmed' : 'no' }}
        </span>
      </p>
    </div>

    <h2>2. Safe store (<code>readonly string[]</code>)</h2>
    <div class="card">
      <p>Trying the same <code>.push()</code> trick fails to compile. See <code>safe-mutation.spec.ts</code>.</p>
      <p>Count: <span class="safe">{{ safeCount() }}</span></p>
    </div>
  `,
})
export class AppComponent {
  private buggy = inject(BuggyStore)
  private safe = inject(SafeStore)

  buggyInitialCount = signal(0)
  buggyLeakedCount = signal(0)
  buggyLeaked = signal(false)
  safeCount = this.safe.count

  constructor() {
    this.buggy.setHashes(['a', 'b', 'c'])
    this.buggyInitialCount.set(this.buggy.selectedHashes().length)

    // The leak: getter returns the live reference, not a copy
    const liveRef = this.buggy.selectedHashes()
    liveRef.push('LEAK') // cast only needed because TS doesn't know it's mutable
    
    this.buggyLeakedCount.set(this.buggy.selectedHashes().length)
    this.buggyLeaked.set(this.buggy.selectedHashes().includes('LEAK'))

    this.safe.setHashes(['x', 'y'])

    // Does not compile
    // this.safe.selectedHashes().push('asdfasdf');
  }
}

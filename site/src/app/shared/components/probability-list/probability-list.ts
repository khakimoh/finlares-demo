import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** One row of a probability distribution. Generic: callers supply labels and display text. */
export interface ProbabilityItem {
  readonly key: string;
  /** Primary label (kept in its original language, e.g. "Uptrend"). */
  readonly label: string;
  /** Optional secondary label, e.g. a Persian gloss. */
  readonly gloss?: string;
  /** Value in [0, 1]; drives the bar width only. */
  readonly value: number;
  /** Text shown for the value, e.g. "51.6%". */
  readonly display: string;
  /** Tone key consumed by the global [data-tone] styles. */
  readonly tone: string;
}

/**
 * Accessible list of horizontal bars, one per class, with a visible label and
 * value on every row (colour is supplementary). The highest stored value is
 * marked in text, never described as a guaranteed outcome.
 */
@Component({
  selector: 'fl-probability-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="fl-prob" [attr.aria-label]="caption()">
      @for (item of items(); track item.key) {
        <li class="fl-prob__row" [attr.data-tone]="item.tone" [attr.data-top]="item.key === topKey() ? '' : null">
          <span class="fl-prob__label">
            <span lang="en" dir="ltr">{{ item.label }}</span>
            @if (item.gloss) {
              <span class="fl-prob__gloss">{{ item.gloss }}</span>
            }
            @if (item.key === topKey()) {
              <span class="visually-hidden">(بیشترین احتمال)</span>
            }
          </span>
          <span class="fl-prob__track" aria-hidden="true">
            <span class="fl-prob__fill" [style.inline-size.%]="item.value * 100"></span>
          </span>
          <span class="fl-prob__value" dir="ltr">{{ item.display }}</span>
        </li>
      }
    </ul>
  `,
})
export class ProbabilityList {
  readonly items = input.required<readonly ProbabilityItem[]>();
  readonly caption = input.required<string>();

  protected readonly topKey = computed(() => {
    let best: ProbabilityItem | null = null;
    for (const item of this.items()) if (!best || item.value > best.value) best = item;
    return best?.key ?? null;
  });
}

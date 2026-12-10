import { CLASS_TONE, classFa, classLabel, pct } from '../../core/report/report-format';
import { Distribution } from '../../core/report/report.model';
import { ProbabilityItem } from '../../shared/components/probability-list/probability-list';

/** Maps one distribution (five-class or binary, never both) to list rows in the models' class order. */
export function probabilityItems(dist: Distribution): ProbabilityItem[] {
  return dist.probabilities.map((p) => ({
    key: p.name,
    label: classLabel(p.name),
    gloss: classFa(p.name),
    value: p.value,
    display: pct(p.value) ?? '—',
    tone: CLASS_TONE[p.name] ?? 'neutral',
  }));
}

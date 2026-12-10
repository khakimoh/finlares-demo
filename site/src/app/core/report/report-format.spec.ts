import { classFa, classLabel, paragraphs, pct, price, summaryText, tehranDateTime, utcDateTime } from './report-format';
import { AssetReport, HorizonReport } from './report.model';

describe('report-format', () => {
  it('formats probabilities like the bot (x100, one decimal)', () => {
    expect(pct(0.6791112481280361)).toBe('67.9%');
    expect(pct(0)).toBe('0.0%');
    expect(pct(null)).toBeNull();
    expect(pct(Number.NaN)).toBeNull();
  });

  it('formats prices like the bot', () => {
    expect(price(59959.484375)).toBe('59,959.48');
    expect(price(0.0000216)).toBe('0.00002160');
    expect(price(undefined)).toBeNull();
  });

  it('shows Tehran time (UTC+03:30) and UTC', () => {
    expect(tehranDateTime('2026-12-02T15:26:21+00:00')).toBe('2026-12-02 · 18:56');
    expect(tehranDateTime('2026-12-02T22:00:00')).toBe('2026-12-03 · 01:30');
    expect(utcDateTime('2026-12-02T15:26:21+00:00')).toBe('2026-12-02 15:26 UTC');
    expect(tehranDateTime('not a date')).toBeNull();
  });

  it('labels classes', () => {
    expect(classLabel('uptrend')).toBe('Uptrend');
    expect(classLabel('UP')).toBe('UP');
    expect(classFa('UP')).toBe('صعودی');
  });

  it('splits notes at blank lines only', () => {
    expect(paragraphs('a\nb\n\n\nc\n  \nd')).toEqual(['a\nb', 'c', 'd']);
  });

  it('builds the bot summary sentence from the binary outputs', () => {
    const h = (ok: boolean, confidence: number): HorizonReport =>
      ({ ok, binary: ok ? { label: 'UP', confidence, probabilities: [] } : null }) as unknown as HorizonReport;
    const asset = { name: 'Bitcoin', horizons: { '1wk': h(true, 0.679), '1d': h(true, 0.816) } } as unknown as AssetReport;
    expect(summaryText(asset)).toBe(
      'Bitcoin در تایم‌فریم هفتگی با اطمینان 67.9% صعودی و در تایم‌فریم روزانه با اطمینان 81.6% صعودی است.',
    );
    const none = { name: 'X', horizons: { '1wk': h(false, 0), '1d': h(false, 0) } } as unknown as AssetReport;
    expect(summaryText(none)).toBeNull();
  });
});

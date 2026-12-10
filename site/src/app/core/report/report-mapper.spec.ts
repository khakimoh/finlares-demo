import { assertLiveReport, assetId, buildReportView, readMedia, ReportFormatError } from './report-mapper';
import { EstimateDto, LiveReportDto, ReportMediaDto } from './report.model';

// Test fixtures only: shaped like live_report.json (schema 2) but with made-up numbers.
function estimate(asset: string, timeframe: string, overrides: Partial<EstimateDto> = {}): EstimateDto {
  return {
    asset,
    timeframe,
    status: 'SUCCESS',
    reason: null,
    horizon: `next ${timeframe === '1wk' ? 'weekly' : 'daily'} candle`,
    candle_date: timeframe === '1wk' ? '2026-01-05' : '2026-01-09',
    candle_status: 'closed',
    close: timeframe === '1wk' ? 100 : 110,
    five_class: {
      label: 'neutral',
      confidence: 0.4,
      probabilities: { bearish: 0.1, downtrend: 0.2, neutral: 0.4, uptrend: 0.2, bullish: 0.1 },
    },
    binary: { label: 'UP', confidence: 0.6, probabilities: { DOWN: 0.4, UP: 0.6 } },
    out_of_sample: true,
    temporal_relation: 'after_evaluation',
    ...overrides,
  };
}

function priceBlock(timeframe: string, candle: string) {
  return {
    type: 'charts',
    items: [
      {
        kind: 'price',
        timeframe,
        candle,
        excluded: null,
        data: { dates: ['2026-01-01', '2026-01-02', '2026-01-03'], midpoint: [1, 2, 3], moving_averages: { '50': [null, 1.5, 2.5] } },
      },
    ],
  };
}

function report(overrides: Partial<LiveReportDto> = {}): LiveReportDto {
  return {
    report_schema_version: 2,
    run_id: 'run-1',
    execution_time_utc: '2026-01-10T12:00:00+00:00',
    status: 'SUCCESS',
    timeframes: ['1wk', '1d'],
    results: {
      '1wk': { status: 'SUCCESS', timeframe_name: 'weekly', estimates: [estimate('AAA-USD', '1wk'), estimate('^IDX', '1wk')] },
      '1d': {
        status: 'PARTIAL',
        timeframe_name: 'daily',
        estimates: [
          estimate('AAA-USD', '1d'),
          estimate('^IDX', '1d', { status: 'NO_ESTIMATE', reason: 'no closed candle', five_class: null, binary: null, close: null }),
        ],
      },
    } as unknown as LiveReportDto['results'],
    blocks: [
      { type: 'h1', text: '3. Latest estimates' },
      { type: 'h2', text: 'AAA-USD - weekly - SUCCESS' },
      priceBlock('1wk', '2026-01-05'),
      { type: 'h2', text: 'AAA-USD - daily - SUCCESS' },
      priceBlock('1d', '2026-01-09'),
      { type: 'h2', text: '^IDX - weekly - SUCCESS' },
      priceBlock('1wk', '2025-12-29'), // stale candle: must not be attached
    ],
    ...overrides,
  };
}

const media: ReportMediaDto = {
  media_schema_version: 1,
  run_id: 'run-1',
  assets: [
    { symbol: 'AAA-USD', id: 'aaa-usd', name: 'Triple A', asset_type: 'crypto', chart_image: 'images/reports/run-1/aaa-usd.png', analyst_note: '  one\n\ntwo  ' },
    { symbol: '^IDX', id: 'idx', name: 'Index', asset_type: 'index_etf', chart_image: 'https://evil.example/x.png', analyst_note: '   ' },
  ],
};

describe('assetId', () => {
  it('matches the export script slug rule', () => {
    expect(assetId('BTC-USD')).toBe('btc-usd');
    expect(assetId('^GSPC')).toBe('gspc');
    expect(assetId('GC=F')).toBe('gc-f');
  });
});

describe('assertLiveReport', () => {
  it('accepts a schema 2 report', () => {
    expect(() => assertLiveReport(report())).not.toThrow();
  });
  it('rejects other schema versions and broken envelopes', () => {
    expect(() => assertLiveReport({ ...report(), report_schema_version: 3 })).toThrow(ReportFormatError);
    expect(() => assertLiveReport([])).toThrow(ReportFormatError);
    expect(() => assertLiveReport({ ...report(), blocks: undefined })).toThrow(ReportFormatError);
  });
});

describe('readMedia', () => {
  it('ignores media of another run', () => {
    expect(readMedia(media, 'run-1')).toBe(media);
    expect(readMedia(media, 'run-2')).toBeNull();
    expect(readMedia('nope', 'run-1')).toBeNull();
  });
});

describe('buildReportView', () => {
  it('keeps the report order and maps both horizons', () => {
    const view = buildReportView(report(), media);
    expect(view.assets.map((a) => a.id)).toEqual(['aaa-usd', 'idx']);
    const a = view.assets[0];
    expect(a.name).toBe('Triple A');
    expect(a.horizons['1wk'].fiveClass?.probabilities.map((p) => p.name)).toEqual([
      'bearish', 'downtrend', 'neutral', 'uptrend', 'bullish',
    ]);
    expect(a.horizons['1d'].binary?.label).toBe('UP');
    expect(a.latestClose).toEqual({ value: 110, timeframe: '1d', candleDate: '2026-01-09' });
  });

  it('anchors price series to the heading and requires the same candle', () => {
    const view = buildReportView(report(), media);
    expect(view.assets[0].horizons['1wk'].series?.midpoint).toEqual([1, 2, 3]);
    expect(view.assets[0].horizons['1wk'].series?.sma200).toBeNull();
    expect(view.assets[0].horizons['1d'].series).not.toBeNull();
    expect(view.assets[1].horizons['1wk'].series).toBeNull();
  });

  it('keeps a non-estimate with its reason and falls back to the weekly close', () => {
    const idx = buildReportView(report(), media).assets[1];
    expect(idx.horizons['1d'].ok).toBe(false);
    expect(idx.horizons['1d'].reason).toBe('no closed candle');
    expect(idx.latestClose?.timeframe).toBe('1wk');
  });

  it('marks a horizon FAILED when the distribution is invalid', () => {
    const bad = report();
    const weekly = bad.results['1wk'].estimates as EstimateDto[];
    weekly[0] = estimate('AAA-USD', '1wk', {
      binary: { label: 'UP', confidence: 1.4, probabilities: { DOWN: 0.4, UP: 1.4 } },
    });
    const h = buildReportView(bad, media).assets[0].horizons['1wk'];
    expect(h.status).toBe('FAILED');
    expect(h.ok).toBe(false);
    expect(h.binary).toBeNull();
  });

  it('drops unsafe image paths and blank notes, trims real notes', () => {
    const [a, idx] = buildReportView(report(), media).assets;
    expect(a.chartImage).toBe('images/reports/run-1/aaa-usd.png');
    expect(a.analystNote).toBe('one\n\ntwo');
    expect(idx.chartImage).toBeNull();
    expect(idx.analystNote).toBeNull();
  });

  it('works without media', () => {
    const view = buildReportView(report(), null);
    expect(view.mediaMissing).toBe(true);
    expect(view.assets[0].name).toBe('AAA-USD');
    expect(view.assets[0].chartImage).toBeNull();
  });
});

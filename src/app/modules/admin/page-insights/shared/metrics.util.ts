// src/app/modules/admin/page-insights/shared/metrics.util.ts
// Espejo exacto de trends/trends/src/page-insights/metrics.util.ts (sumDeltaMetrics/
// averageDeltaMetrics) — se usa para agregar métricas por página en el frontend cuando hace
// falta agrupar por medio (varias redes) sin pedirle al backend un endpoint nuevo.
import { DeltaMetric } from '../page-insights.models';
import { EMPTY_METRIC } from './platform.util';

function previousValue(d: DeltaMetric): number {
  return d.delta_abs !== null ? (d.value as number) - d.delta_abs : (d.value as number);
}

export function sumDeltaMetrics(deltas: (DeltaMetric | null | undefined)[]): DeltaMetric {
  const withValue = deltas.filter((d): d is DeltaMetric => !!d && d.value !== null);
  if (withValue.length === 0) return EMPTY_METRIC;
  const totalCurrent = withValue.reduce((sum, d) => sum + (d.value as number), 0);
  const totalPrevious = withValue.reduce((sum, d) => sum + previousValue(d), 0);
  const delta_abs = totalCurrent - totalPrevious;
  const delta_pct = totalPrevious > 0 ? (delta_abs / totalPrevious) * 100 : null;
  const trend = delta_abs > 0 ? 'up' : delta_abs < 0 ? 'down' : 'flat';
  return { value: totalCurrent, delta_abs, delta_pct, trend };
}

export function averageDeltaMetrics(deltas: (DeltaMetric | null | undefined)[]): DeltaMetric {
  const withValue = deltas.filter((d): d is DeltaMetric => !!d && d.value !== null);
  if (withValue.length === 0) return EMPTY_METRIC;
  const avgCurrent = withValue.reduce((sum, d) => sum + (d.value as number), 0) / withValue.length;
  const avgPrevious = withValue.reduce((sum, d) => sum + previousValue(d), 0) / withValue.length;
  const delta_abs = avgCurrent - avgPrevious;
  const delta_pct = avgPrevious > 0 ? (delta_abs / avgPrevious) * 100 : avgPrevious === 0 && delta_abs === 0 ? 0 : null;
  const trend = delta_abs > 0 ? 'up' : delta_abs < 0 ? 'down' : 'flat';
  return { value: avgCurrent, delta_abs, delta_pct, trend };
}

import { inr } from './calc';

export type Series = [label: string, amount: number, tone: 'positive' | 'outflow' | 'deduction'];
type ChartMode = 'parts' | 'comparison';

export function chart(series: Series[], title: string, mode: ChartMode = 'parts') {
  const stacked = mode === 'parts' && series.every(([, value]) => value >= 0);
  const total = stacked ? series.reduce((sum, [, value]) => sum + value, 0) : Math.max(...series.map(([, value]) => Math.abs(value)));
  const segment = ([label, value, tone]: Series) => '<i data-segment="' + label + '" class="segment tone-' + tone + '" style="width:' + (total ? Math.abs(value) / total * 100 : 0) + '%"></i>';
  const entry = ([label, value, tone]: Series) => '<div class="chart-label"><span><i class="chart-swatch tone-' + tone + '" aria-hidden="true"></i>' + label + '</span><b>' + inr.format(value) + '</b></div>';
  const track = (parts: Series[]) => '<div class="chart-track" aria-hidden="true">' + parts.map(segment).join('') + '</div>';
  return '<figure class="value-chart"><figcaption>' + title + '</figcaption>' +
    (stacked ? track(series) + '<div class="chart-legend">' + series.map(entry).join('') + '</div>' :
      '<div class="chart-legend comparison">' + series.map(item => '<div>' + entry(item) + track([item]) + '</div>').join('') + '</div>') +
    '</figure>';
}

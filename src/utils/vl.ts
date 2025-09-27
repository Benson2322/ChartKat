import type { ChartSpec, Dataset, Mapping } from '@/types'

// Build a minimal Vega-Lite spec from our ChartSpec/Mapping and data
export function buildVegaLiteSpec(spec: ChartSpec, dataset: Dataset, mapping: Mapping) {
  const data = dataset.rows
  const enc: any = {}

  // X encoding
  enc.x = { field: spec.x.field, type: vegaType(spec.x.type) }
  if (spec.x.type === 'time' && spec.x.timeUnit) enc.x.timeUnit = spec.x.timeUnit

  // Y encoding
  if (spec.y) {
    enc.y = { field: spec.y.field, type: 'quantitative' }
    if (spec.y.aggregate) enc.y.aggregate = aggMap(spec.y.aggregate)
  }

  // Color (series)
  if (spec.series?.field) {
    enc.color = { field: spec.series.field, type: 'nominal', legend: spec.options.legend !== 'none' ? {} : null }
  } else if (spec.options.legend === 'none') {
    enc.color = { value: '#2563eb' } // default blue
  }

  const vl: any = {
    $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
    data: { values: data },
    mark: markMap(spec.mark),
    encoding: enc,
    config: baseConfig(spec.options.theme || 'light', spec.options.grid !== false),
  }
  if (spec.options.title) vl.title = spec.options.title

  return vl
}

function vegaType(t: ChartSpec['x']['type']) {
  if (t === 'time') return 'temporal'
  if (t === 'number') return 'quantitative'
  return 'nominal'
}

function markMap(mark: ChartSpec['mark']) {
  switch (mark) {
    case 'line': return { type: 'line', tooltip: true }
    case 'area': return { type: 'area', tooltip: true }
    case 'bar': return { type: 'bar', tooltip: true }
    case 'bar-horizontal': return { type: 'bar', tooltip: true }
    case 'scatter': return { type: 'point', tooltip: true }
    case 'pie':
      // Vega-Lite pie uses arc + theta
      return { type: 'arc', tooltip: true }
  }
}

function aggMap(a: NonNullable<ChartSpec['y']>['aggregate']) {
  switch (a) {
    case 'avg': return 'average'
    default: return a
  }
}

function baseConfig(theme: 'light'|'dark', grid: boolean) {
  const isDark = theme === 'dark'
  return {
    font: 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans SC", Arial, sans-serif',
    axis: { labelColor: isDark ? '#e5e7eb' : '#374151', titleColor: isDark ? '#e5e7eb' : '#111827', grid },
    legend: { labelColor: isDark ? '#e5e7eb' : '#374151', titleColor: isDark ? '#e5e7eb' : '#111827' },
    view: { stroke: null },
    background: isDark ? '#0b0f19' : '#ffffff',
  }
}

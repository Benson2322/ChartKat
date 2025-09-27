import type { ChartSpec, Dataset, Mapping } from '@/types'

function scoreSpec(spec: ChartSpec, dataset: Dataset, mapping: Mapping): number {
  let score = 0

  // Base preferences
  const preferences: Record<string, number> = {
    'line': 3,
    'bar': 3,
    'bar-horizontal': 2,
    'area': 2,
    'scatter': 1,
    'pie': 0
  }
  score += preferences[spec.mark] || 0

  // Bonus for series/stacked charts when appropriate
  if (mapping.series) {
    score += 2
    if (spec.mark === 'line' || spec.mark === 'area' || spec.mark === 'bar') {
      score += 1
    }
  }

  // Data type appropriateness
  if (spec.x.type === 'time' && (spec.mark === 'line' || spec.mark === 'area' || spec.mark === 'bar')) {
    score += 2
  }
  if (spec.x.type === 'category' && (spec.mark === 'bar' || spec.mark === 'bar-horizontal' || spec.mark === 'pie')) {
    score += 2
  }

  // Penalize pie for too many categories or when series exists
  if (spec.mark === 'pie') {
    const uniqueCategories = new Set(dataset.rows.map(r => r[spec.x.field])).size
    if (uniqueCategories > 8) score -= 2
    if (mapping.series) score -= 3
  }

  // Prefer horizontal bars for long category names
  if (spec.mark === 'bar-horizontal' && spec.x.type === 'category') {
    const avgNameLength = dataset.rows
      .slice(0, 10)
      .reduce((sum, r) => sum + String(r[spec.x.field]).length, 0) / 10
    if (avgNameLength > 8) score += 1
  }

  return score
}

export function recommendCharts(dataset: Dataset, mapping: Mapping): ChartSpec[] {
  const xField = mapping.x
  const ys = mapping.ys || []
  const fieldsByName = Object.fromEntries(dataset.fields.map(f=>[f.name, f]))
  const xType = xField ? fieldsByName[xField]?.type : undefined
  const seriesField = mapping.series

  const candidates: ChartSpec[] = []

  // Helper to push common variants safely
  function push(spec: ChartSpec) {
    candidates.push(spec)
  }

  // Rule: time + 1~3 numbers → line/area/bar with aggregation
  if (xField && xType === 'time' && ys.length >= 1) {
    for (const y of ys.slice(0, 3)) {
      const base = { x: { field: xField, type: 'time' as const }, y: { field: y, type: 'number' as const } }

      // Line chart
      push({
        mark: 'line',
        ...base,
        series: seriesField ? { field: seriesField, type: 'category' } : undefined,
        options: {
          theme: 'light',
          legend: seriesField ? 'top' : 'none',
          title: `${y} 趋势图`
        }
      })

      // Area chart
      push({
        mark: 'area',
        ...base,
        series: seriesField ? { field: seriesField, type: 'category' } : undefined,
        options: {
          theme: 'light',
          legend: seriesField ? 'top' : 'none',
          title: `${y} 面积图`
        }
      })

      // Bar chart
      push({
        mark: 'bar',
        ...base,
        series: seriesField ? { field: seriesField, type: 'category' } : undefined,
        options: {
          theme: 'light',
          legend: seriesField ? 'top' : 'none',
          title: `${y} 柱状图`
        }
      })
    }
  }

  // Rule: category + 1 number → bar-horizontal/bar/pie
  if (xField && xType === 'category' && ys.length === 1) {
    const y = ys[0]

    // Horizontal bar (good for long labels)
    push({
      mark: 'bar-horizontal',
      x: { field: xField, type: 'category' },
      y: { field: y, type: 'number' },
      options: {
        theme: 'light',
        legend: 'none',
        title: `${y} 水平柱状图`
      }
    })

    // Vertical bar
    push({
      mark: 'bar',
      x: { field: xField, type: 'category' },
      y: { field: y, type: 'number' },
      options: {
        theme: 'light',
        legend: 'none',
        title: `${y} 柱状图`
      }
    })

    // Pie chart (for composition)
    const uniqueCategories = new Set(dataset.rows.map(r => r[xField])).size
    if (uniqueCategories <= 8) {
      push({
        mark: 'pie',
        x: { field: xField, type: 'category' },
        y: { field: y, type: 'number' },
        options: {
          theme: 'light',
          legend: 'right',
          title: `${y} 饼图`
        }
      })
    }
  }

  // Rule: two numbers (no x) → scatter (use first numeric fields)
  if ((!xField || xType === 'number') && ys.length >= 2) {
    const [y1, y2] = ys
    push({ mark: 'scatter', x: { field: y1, type: 'number' }, y: { field: y2, type: 'number' }, options: { theme: 'light', legend: 'none' } })
  }

  // Rule: share (pie) when category + percentages
  if (xField && xType === 'category' && ys.length === 1) {
    const y = ys[0]
    // naive: allow pie candidate always; consumers can choose
    push({ mark: 'pie', x: { field: xField, type: 'category' }, y: { field: y, type: 'number' }, options: { theme: 'light', legend: 'right' } })
  }

  // De-duplicate by mark+encodings
  const unique = new Map<string, ChartSpec>()
  for (const spec of candidates) {
    const key = `${spec.mark}|${spec.x.field}|${spec.y?.field||''}|${spec.series?.field||''}`
    if (!unique.has(key)) unique.set(key, spec)
  }

  const scored = Array.from(unique.values()).map(spec => ({ spec, score: scoreSpec(spec, dataset, mapping) }))
  scored.sort((a,b)=> b.score - a.score)
  return scored.slice(0,3).map(s=>s.spec)
}


export type FieldType = 'time' | 'number' | 'category'

export interface FieldMeta {
  name: string
  type: FieldType
  sample?: string
  nullRatio?: number
}

export interface Dataset {
  name: string
  rows: Record<string, any>[]
  fields: FieldMeta[]
  errors?: any[]
}

export interface Mapping {
  x?: string // time | category
  ys: string[] // number
  series?: string // category
  unit?: string
  decimals?: number
  percent?: boolean
}

export interface ChartSpec {
  mark: 'line'|'bar'|'bar-horizontal'|'area'|'scatter'|'pie'
  x: { field: string; type: FieldType; timeUnit?: 'day'|'week'|'month' }
  y?: { field: string; type: 'number'; aggregate?: 'sum'|'avg'|'max'|'min' }
  series?: { field?: string; type?: 'category' }
  options: { title?: string; theme: 'light'|'dark'; legend?: 'top'|'right'|'none'; currency?: boolean; percent?: boolean; grid?: boolean }
}

export interface Insight {
  summary: string
  bullets: string[]
  artifacts?: any
}


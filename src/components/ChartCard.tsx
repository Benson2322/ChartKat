import type { ChartSpec } from '@/types'

interface Props {
  spec: ChartSpec
  onSelect?: (s: ChartSpec) => void
}

export default function ChartCard({ spec, onSelect }: Props) {
  const title = (() => {
    switch (spec.mark) {
      case 'line': return '折线图'
      case 'area': return '面积图'
      case 'bar': return '柱状图'
      case 'bar-horizontal': return '条形图'
      case 'scatter': return '散点图'
      case 'pie': return '饼/环图'
    }
  })()
  const desc = `${spec.x.field} → ${spec.y?.field ?? ''}${spec.series?.field ? ` · 系列: ${spec.series.field}` : ''}`
  return (
    <div className="rounded-2xl border p-4">
      <div className="h-40 rounded-lg bg-gray-100" />
      <div className="mt-2 font-medium">{title}</div>
      <div className="text-xs text-gray-500">{desc}</div>
      {onSelect && <button className="mt-2 rounded-lg bg-blue-600 px-3 py-1.5 text-white" onClick={() => onSelect(spec)}>选择</button>}
    </div>
  )
}


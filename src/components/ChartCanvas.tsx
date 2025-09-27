import { VegaLite } from 'react-vega'
import type { ChartSpec, Dataset, Mapping } from '@/types'
import { buildVegaLiteSpec } from '@/utils/vl'
import { useRef } from 'react'

interface Props {
  spec: ChartSpec
  dataset: Dataset
  mapping: Mapping
  onView?: (view: any | null) => void
}

export default function ChartCanvas({ spec, dataset, mapping, onView }: Props) {
  // Special case: pie requires theta
  let vl = buildVegaLiteSpec(spec, dataset, mapping)
  if (spec.mark === 'bar-horizontal') {
    // swap x/y to make horizontal bars
    const x = vl.encoding.x
    vl.encoding.x = vl.encoding.y
    vl.encoding.y = x
  }
  if (spec.mark === 'pie') {
    const yField = spec.y?.field
    vl = {
      ...vl,
      encoding: {
        theta: { field: yField, type: 'quantitative' },
        color: spec.series?.field ? { field: spec.series.field, type: 'nominal' } : vl.encoding.x,
      },
      mark: { type: 'arc', tooltip: true, innerRadius: 40 },
    }
  }
  return <VegaLite spec={vl as any} actions={false} onNewView={(view) => onView?.(view)} />
}

import FieldTyping from '@/components/FieldTyping'
import DataPreview from '@/components/DataPreview'
import ChartCard from '@/components/ChartCard'
import WideToLongConverter from '@/components/WideToLongConverter'
import { useAppStore } from '@/state/store'
import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { recommendCharts } from '@/utils/recommend'

export default function Recommend() {
  const dataset = useAppStore(s=>s.dataset)
  const mapping = useAppStore(s=>s.mapping)
  const setRecommendations = useAppStore(s=>s.setRecommendations)
  const recommendations = useAppStore(s=>s.recommendations)
  const setSelectedSpec = useAppStore(s=>s.setSelectedSpec)
  const navigate = useNavigate()
  useEffect(()=>{ if (!dataset) navigate('/') }, [dataset])
  useEffect(()=>{
    if (dataset) {
      const recs = recommendCharts(dataset, mapping)
      setRecommendations(recs)
    }
  }, [dataset, mapping.x, mapping.ys.join(','), mapping.series])

  const disabled = useMemo(()=> !dataset || !mapping.x || (mapping.ys?.length ?? 0) === 0, [dataset, mapping])
  return (
    <div className="space-y-8">
      <div>
        <h2 className="mb-4 text-xl font-bold">字段识别与列映射</h2>
        <FieldTyping />
      </div>

      <WideToLongConverter />

      <div>
        <h2 className="mb-3 text-xl font-bold">数据预览（前 100 行）</h2>
        <DataPreview />
      </div>

      <div>
        <h2 className="mb-3 text-xl font-bold">推荐图表</h2>
        {disabled && <div className="text-sm text-gray-500 mb-4">请先完成 X 与 Y 的映射。</div>}
        <div className="grid gap-4 md:grid-cols-3">
          {recommendations.map((spec, idx) => (
            <ChartCard key={idx} spec={spec} onSelect={(s)=>{ setSelectedSpec(s); navigate('/edit/new') }} />
          ))}
        </div>
      </div>
    </div>
  )
}

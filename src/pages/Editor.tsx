import { useAppStore } from '@/state/store'
import ChartCanvas from '@/components/ChartCanvas'
import InsightsPanel from '@/components/InsightsPanel'
import ShareDialog from '@/components/ShareDialog'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { downloadBlob } from '@/utils/download'
import type { ChartSpec, Mapping } from '@/types'

const CHART_TYPES = [
  { value: 'line', label: '折线图' },
  { value: 'bar', label: '柱状图' },
  { value: 'bar-horizontal', label: '条形图' },
  { value: 'area', label: '面积图' },
  { value: 'scatter', label: '散点图' },
  { value: 'pie', label: '饼图' }
]

const AGGREGATIONS = [
  { value: undefined, label: '无' },
  { value: 'sum', label: '求和' },
  { value: 'avg', label: '平均值' },
  { value: 'max', label: '最大值' },
  { value: 'min', label: '最小值' }
]

const TIME_UNITS = [
  { value: undefined, label: '无' },
  { value: 'day', label: '日' },
  { value: 'week', label: '周' },
  { value: 'month', label: '月' }
]

export default function Editor() {
  const dataset = useAppStore(s => s.dataset)
  const mapping = useAppStore(s => s.mapping)
  const selectedSpec = useAppStore(s => s.selectedSpec)
  const setSelectedSpec = useAppStore(s => s.setSelectedSpec)
  const navigate = useNavigate()
  const { id } = useParams()
  const viewRef = useRef<any | null>(null)
  const [exporting, setExporting] = useState<null | 'png' | 'svg'>(null)
  const [tempSpec, setTempSpec] = useState<ChartSpec | null>(null)
  const [showShareDialog, setShowShareDialog] = useState(false)

  useEffect(() => {
    if (!dataset) navigate('/')
    if (selectedSpec) setTempSpec(selectedSpec)
  }, [dataset, selectedSpec, navigate])

  const currentSpec = tempSpec || selectedSpec

  async function doExport(kind: 'png' | 'svg') {
    if (!viewRef.current || !dataset || !currentSpec) return
    try {
      setExporting(kind)
      const nameBase = `${dataset.name.replace(/\W+/g, '_')}_${currentSpec.mark}`
      if (kind === 'png') {
        const canvas: HTMLCanvasElement = await viewRef.current.toCanvas(2)
        canvas.toBlob((blob) => {
          if (blob) downloadBlob(`${nameBase}.png`, blob)
        })
      } else {
        const svgString: string = await viewRef.current.toSVG()
        const blob = new Blob([svgString], { type: 'image/svg+xml' })
        downloadBlob(`${nameBase}.svg`, blob)
      }
    } finally {
      setExporting(null)
    }
  }

  function updateSpec(updates: Partial<ChartSpec>) {
    if (!currentSpec) return
    const newSpec = { ...currentSpec, ...updates }
    setTempSpec(newSpec)
    setSelectedSpec(newSpec)
  }

  function updateOptions(updates: Partial<ChartSpec['options']>) {
    if (!currentSpec) return
    updateSpec({ options: { ...currentSpec.options, ...updates } })
  }

  if (!dataset || !currentSpec) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-gray-500">请选择推荐图表或返回上一步</div>
      </div>
    )
  }

  const timeFields = dataset.fields.filter(f => f.type === 'time').map(f => f.name)
  const numberFields = dataset.fields.filter(f => f.type === 'number').map(f => f.name)
  const categoryFields = dataset.fields.filter(f => f.type === 'category').map(f => f.name)

  return (
    <>
      <div className="grid h-screen grid-cols-12">
        <aside className="col-span-3 border-r p-5 overflow-y-auto">
          <h3 className="mb-4 font-semibold text-gray-900">图表设置</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">标题</label>
              <input
                className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                value={currentSpec.options.title || ''}
                onChange={(e) => updateOptions({ title: e.target.value })}
                placeholder="输入图表标题"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">图表类型</label>
              <select
                className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                value={currentSpec.mark}
                onChange={(e) => updateSpec({ mark: e.target.value as ChartSpec['mark'] })}
              >
                {CHART_TYPES.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">X 轴</label>
              <select
                className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                value={currentSpec.x.field}
                onChange={(e) => updateSpec({
                  x: { ...currentSpec.x, field: e.target.value }
                })}
              >
                {[...timeFields, ...categoryFields].map(field => (
                  <option key={field} value={field}>{field}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Y 轴</label>
              <select
                className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                value={currentSpec.y?.field || ''}
                onChange={(e) => updateSpec({
                  y: currentSpec.y ? { ...currentSpec.y, field: e.target.value } : { field: e.target.value, type: 'number' }
                })}
              >
                {numberFields.map(field => (
                  <option key={field} value={field}>{field}</option>
                ))}
              </select>
            </div>

            {currentSpec.y && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">聚合方式</label>
                <select
                  className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                  value={currentSpec.y.aggregate || ''}
                  onChange={(e) => updateSpec({
                    y: { ...currentSpec.y!, aggregate: e.target.value as any || undefined }
                  })}
                >
                  {AGGREGATIONS.map(agg => (
                    <option key={agg.value || 'none'} value={agg.value || ''}>{agg.label}</option>
                  ))}
                </select>
              </div>
            )}

            {currentSpec.x.type === 'time' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">时间粒度</label>
                <select
                  className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                  value={currentSpec.x.timeUnit || ''}
                  onChange={(e) => updateSpec({
                    x: { ...currentSpec.x, timeUnit: e.target.value as any || undefined }
                  })}
                >
                  {TIME_UNITS.map(unit => (
                    <option key={unit.value || 'none'} value={unit.value || ''}>{unit.label}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">系列（分组）</label>
              <select
                className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                value={currentSpec.series?.field || ''}
                onChange={(e) => updateSpec({
                  series: e.target.value ? { field: e.target.value, type: 'category' } : undefined
                })}
              >
                <option value="">无</option>
                {categoryFields.map(field => (
                  <option key={field} value={field}>{field}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <button
                className={`flex-1 rounded-lg px-3 py-2 text-sm ${
                  currentSpec.options.theme === 'light'
                    ? 'bg-blue-600 text-white'
                    : 'border border-gray-300 text-gray-700'
                }`}
                onClick={() => updateOptions({ theme: 'light' })}
              >
                亮色主题
              </button>
              <button
                className={`flex-1 rounded-lg px-3 py-2 text-sm ${
                  currentSpec.options.theme === 'dark'
                    ? 'bg-blue-600 text-white'
                    : 'border border-gray-300 text-gray-700'
                }`}
                onClick={() => updateOptions({ theme: 'dark' })}
              >
                暗色主题
              </button>
            </div>
          </div>
        </aside>

        <main className="col-span-6 p-5">
          <div className="h-full rounded-2xl border p-4 bg-white">
            <ChartCanvas
              spec={currentSpec}
              dataset={dataset}
              mapping={mapping}
              onView={(v) => (viewRef.current = v)}
            />
          </div>
        </main>

        <aside className="col-span-3 border-l p-5 overflow-y-auto">
          <h3 className="mb-3 font-semibold text-gray-900">中文洞察</h3>
          <InsightsPanel />

          <div className="mt-6">
            <h4 className="text-sm font-medium text-gray-700 mb-2">导出选项</h4>
            <div className="space-y-2">
              <button
                disabled={!currentSpec || exporting !== null}
                onClick={() => doExport('png')}
                className="w-full rounded-lg bg-blue-600 px-3 py-2 text-white text-sm disabled:opacity-60 hover:bg-blue-700 transition-colors"
              >
                {exporting === 'png' ? '导出中…' : '导出 PNG (2x)'}
              </button>
              <button
                disabled={!currentSpec || exporting !== null}
                onClick={() => doExport('svg')}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 disabled:opacity-60 hover:bg-gray-50 transition-colors"
              >
                {exporting === 'svg' ? '导出中…' : '导出 SVG'}
              </button>
            </div>
          </div>

          <div className="mt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">操作</h4>
            <div className="space-y-2">
              <button
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                onClick={() => setShowShareDialog(true)}
              >
                分享图表
              </button>
              <button
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                onClick={() => navigate('/recommend')}
              >
                返回推荐页
              </button>
            </div>
          </div>
        </aside>
      </div>

      <ShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
      />
    </>
  )
}

import { useAppStore } from '@/state/store'
import type { FieldType } from '@/types'

const OPTIONS: FieldType[] = ['time','number','category']
const TYPE_LABELS: Record<FieldType, string> = {
  time: '时间',
  number: '数值',
  category: '分类'
}

export default function FieldTyping() {
  const dataset = useAppStore((s) => s.dataset)
  const setFields = useAppStore((s) => s.setFields)
  const mapping = useAppStore((s) => s.mapping)
  const updateMapping = useAppStore((s) => s.updateMapping)
  if (!dataset) return null

  function changeType(name: string, type: FieldType) {
    const next = dataset!.fields.map((f) => f.name === name ? { ...f, type } : f)
    setFields(next)
  }

  const timeFields = dataset.fields.filter(f=>f.type==='time').map(f=>f.name)
  const numberFields = dataset.fields.filter(f=>f.type==='number').map(f=>f.name)
  const categoryFields = dataset.fields.filter(f=>f.type==='category').map(f=>f.name)

  const hasWarnings = dataset.fields.some(f => (f.nullRatio || 0) > 0.3)
  const hasErrors = dataset.errors && dataset.errors.length > 0

  return (
    <div className="grid gap-4">
      {hasErrors && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="mb-2 font-medium text-red-800">解析警告</div>
          <div className="text-sm text-red-600">
            {dataset!.errors!.map((error, idx) => (
              <div key={idx}>• {error.message || error.type}</div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border p-4">
        <div className="mb-2 font-medium">字段与类型</div>
        <div className="grid md:grid-cols-2 gap-3">
          {dataset.fields.map((f) => (
            <div key={f.name} className="flex items-center justify-between gap-2">
              <div className="truncate flex-1">
                <div className="font-mono text-sm flex items-center gap-2">
                  {f.name}
                  {(f.nullRatio || 0) > 0.3 && (
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-1 rounded">
                      空:{((f.nullRatio || 0) * 100).toFixed(0)}%
                    </span>
                  )}
                </div>
                {f.sample && (
                  <div className="text-xs text-gray-500 truncate">
                    示例：{f.sample}
                  </div>
                )}
              </div>
              <select
                className="rounded-lg border p-2 text-sm min-w-24"
                value={f.type}
                onChange={(e)=>changeType(f.name, e.target.value as FieldType)}
              >
                {OPTIONS.map(o => (
                  <option key={o} value={o}>{TYPE_LABELS[o]}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border p-4">
        <div className="mb-2 font-medium">列映射</div>
        <div className="grid md:grid-cols-3 gap-3 text-sm">
          <label className="flex items-center gap-2">
            <span className="min-w-16">X 轴</span>
            <select
              className="ml-auto rounded-lg border p-2 w-full"
              value={mapping.x ?? ''}
              onChange={(e)=>updateMapping({ x: e.target.value || undefined })}
            >
              <option value="">未选择</option>
              {[...timeFields, ...categoryFields].map(n=> (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <span className="min-w-16">Y 轴</span>
            <select
              multiple
              className="ml-auto rounded-lg border p-2 w-full h-24"
              value={mapping.ys}
              onChange={(e)=>{
                const arr = Array.from(e.target.selectedOptions).map(o=>o.value)
                updateMapping({ ys: arr })
              }}
            >
              {numberFields.map(n => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <span className="min-w-16">系列</span>
            <select
              className="ml-auto rounded-lg border p-2 w-full"
              value={mapping.series ?? ''}
              onChange={(e)=>updateMapping({ series: e.target.value || undefined })}
            >
              <option value="">无</option>
              {categoryFields.map(n=> (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </div>
  )
}


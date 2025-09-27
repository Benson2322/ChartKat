import { useAppStore } from '@/state/store'
import { detectWideTablePattern, wideToLong } from '@/utils/csv'
import { useEffect, useState } from 'react'
import type { Dataset } from '@/types'

export default function WideToLongConverter() {
  const dataset = useAppStore(s => s.dataset)
  const setDataset = useAppStore(s => s.setDataset)
  const [showSuggestion, setShowSuggestion] = useState(false)
  const [pattern, setPattern] = useState<{ shouldConvert: boolean; idColumns: string[]; valueColumns: string[] } | null>(null)

  useEffect(() => {
    if (dataset) {
      const detected = detectWideTablePattern(dataset)
      setPattern(detected)
      setShowSuggestion(detected.shouldConvert)
    }
  }, [dataset])

  if (!dataset || !pattern || !showSuggestion) return null

  const handleConvert = () => {
    if (pattern.shouldConvert) {
      const longDataset = wideToLong(dataset, pattern.idColumns, pattern.valueColumns)
      setDataset(longDataset)
      setShowSuggestion(false)
    }
  }

  const handleKeepOriginal = () => {
    setShowSuggestion(false)
  }

  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
      <div className="mb-3">
        <div className="font-medium text-blue-900 mb-1">检测到宽表格式</div>
        <div className="text-sm text-blue-700 mb-3">
          发现 {pattern.valueColumns.length} 个数值列，建议转换为长表格式以便更好地进行图表展示
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="font-medium text-blue-800 mb-1">标识列</div>
            <div className="text-blue-600">
              {pattern.idColumns.join(', ') || '无'}
            </div>
          </div>
          <div>
            <div className="font-medium text-blue-800 mb-1">数值列</div>
            <div className="text-blue-600">
              {pattern.valueColumns.join(', ')}
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleConvert}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
        >
          转换为长表
        </button>
        <button
          onClick={handleKeepOriginal}
          className="px-4 py-2 bg-white text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors text-sm"
        >
          保持原格式
        </button>
      </div>
    </div>
  )
}
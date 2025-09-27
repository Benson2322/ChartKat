import { useEffect, useState } from 'react'
import { useAppStore } from '@/state/store'
import { generateInsights } from '@/utils/insights'
import type { Insight } from '@/types'

export default function InsightsPanel() {
  const dataset = useAppStore(s => s.dataset)
  const selectedSpec = useAppStore(s => s.selectedSpec)
  const mapping = useAppStore(s => s.mapping)
  const [insights, setInsights] = useState<Insight | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (dataset && selectedSpec) {
      setLoading(true)
      try {
        const generatedInsights = generateInsights(dataset, selectedSpec, mapping)
        setInsights(generatedInsights)
      } catch (error) {
        console.error('Failed to generate insights:', error)
        setInsights({
          summary: '洞察生成失败',
          bullets: ['请检查数据格式是否正确']
        })
      } finally {
        setLoading(false)
      }
    } else {
      setInsights(null)
    }
  }, [dataset, selectedSpec, mapping])

  const handleCopy = async () => {
    if (!insights) return

    const text = `${insights.summary}\n\n关键发现：\n${insights.bullets.map((bullet, i) => `${i + 1}. ${bullet}`).join('\n')}`

    try {
      await navigator.clipboard.writeText(text)
      // Show success feedback (you could add a toast here)
    } catch (error) {
      console.error('Failed to copy to clipboard:', error)
    }
  }

  if (!dataset || !selectedSpec) {
    return (
      <div className="rounded-xl border p-4 text-sm text-gray-500">
        请先选择图表类型和数据映射
      </div>
    )
  }

  if (loading) {
    return (
      <div className="rounded-xl border p-4 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
          正在生成洞察...
        </div>
      </div>
    )
  }

  if (!insights) {
    return (
      <div className="rounded-xl border p-4 text-sm text-gray-500">
        暂无洞察数据
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border p-4 bg-gray-50">
        <div className="text-sm text-gray-700 leading-relaxed">
          {insights.summary}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-2">关键发现</h4>
        <ul className="space-y-1">
          {insights.bullets.map((bullet, index) => (
            <li
              key={index}
              className="text-sm text-gray-600 flex items-start gap-2"
            >
              <span className="text-blue-600 mt-1">•</span>
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        onClick={handleCopy}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
        复制洞察内容
      </button>

      <div className="text-xs text-gray-500 text-center">
        洞察基于数据分析自动生成，供参考
      </div>
    </div>
  )
}
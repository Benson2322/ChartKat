import { useState } from 'react'
import { createSharedChart, getShareableUrl } from '@/utils/share'
import { generateInsights } from '@/utils/insights'
import { useAppStore } from '@/state/store'

interface Props {
  isOpen: boolean
  onClose: () => void
}

export default function ShareDialog({ isOpen, onClose }: Props) {
  const dataset = useAppStore(s => s.dataset)
  const selectedSpec = useAppStore(s => s.selectedSpec)
  const mapping = useAppStore(s => s.mapping)
  const [sharing, setSharing] = useState(false)
  const [shareUrl, setShareUrl] = useState<string>('')
  const [copied, setCopied] = useState(false)

  if (!isOpen || !dataset || !selectedSpec) return null

  const handleShare = async () => {
    setSharing(true)
    try {
      // Generate insights for sharing
      const insights = generateInsights(dataset, selectedSpec, mapping)

      const title = selectedSpec.options.title || `${dataset.name} 图表`
      const sharedChart = createSharedChart(title, selectedSpec, dataset, mapping, insights)
      const url = getShareableUrl(sharedChart.token)

      setShareUrl(url)
    } catch (error) {
      console.error('Failed to create share:', error)
    } finally {
      setSharing(false)
    }
  }

  const handleCopy = async () => {
    if (!shareUrl) return

    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy URL:', error)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">分享图表</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {!shareUrl ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                创建一个分享链接，其他人可以通过此链接查看您的图表。
                分享链接将在 30 天后自动过期。
              </p>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex">
                  <svg className="w-5 h-5 text-blue-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm text-blue-800">
                    <strong>隐私提示：</strong>分享的图表不包含原始数据文件，仅包含图表配置和必要的显示数据。
                  </div>
                </div>
              </div>

              <button
                onClick={handleShare}
                disabled={sharing}
                className="w-full rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {sharing ? '创建中...' : '创建分享链接'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex">
                  <svg className="w-5 h-5 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm text-green-800">
                    分享链接已创建成功！
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  分享链接
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={shareUrl}
                    readOnly
                    className="flex-1 rounded-lg border border-gray-300 p-2 text-sm bg-gray-50"
                  />
                  <button
                    onClick={handleCopy}
                    className="px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-1"
                  >
                    {copied ? (
                      <>
                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        已复制
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        复制
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="text-xs text-gray-500">
                • 链接将在 30 天后自动过期<br/>
                • 任何人都可以通过链接查看图表<br/>
                • 数据已限制为前 1000 行以确保加载速度
              </div>

              <button
                onClick={onClose}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                完成
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
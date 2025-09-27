import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getSharedChart } from '@/utils/share'
import ChartCanvas from '@/components/ChartCanvas'
import InsightsPanel from '@/components/InsightsPanel'

export default function Share() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const [sharedChart, setSharedChart] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) {
      setError('分享链接无效')
      setLoading(false)
      return
    }

    try {
      const chart = getSharedChart(token)
      if (!chart) {
        setError('分享链接已过期或不存在')
      } else {
        setSharedChart(chart)
      }
    } catch (err) {
      setError('加载分享内容失败')
      console.error('Failed to load shared chart:', err)
    } finally {
      setLoading(false)
    }
  }, [token])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-500">正在加载图表...</p>
        </div>
      </div>
    )
  }

  if (error || !sharedChart) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">😔</div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">分享链接失效</h1>
          <p className="text-gray-500 mb-6">{error || '此分享链接已过期或不存在'}</p>
          <button
            onClick={() => navigate('/')}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition-colors"
          >
            返回首页
          </button>
        </div>
      </div>
    )
  }

  const { spec, dataset, mapping, insights, title, createdAt, expiresAt, viewCount } = sharedChart
  const isExpired = new Date() > new Date(expiresAt)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
            <div className="text-sm text-gray-500">
              {viewCount} 次查看
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {isExpired && (
          <div className="mb-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
            <div className="flex">
              <div className="text-yellow-800">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-800">
                  此分享链接已过期，但仍可查看内容
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
          <div className="h-96">
            <ChartCanvas
              spec={spec}
              dataset={dataset}
              mapping={mapping}
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">数据洞察</h3>
            <InsightsPanel />
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">分享信息</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">创建时间</span>
                <span className="text-gray-900">
                  {new Date(createdAt).toLocaleString('zh-CN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">过期时间</span>
                <span className={`text-gray-900 ${isExpired ? 'text-red-600' : ''}`}>
                  {new Date(expiresAt).toLocaleString('zh-CN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">查看次数</span>
                <span className="text-gray-900">{viewCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">数据来源</span>
                <span className="text-gray-900">{dataset.name}</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t">
              <button
                onClick={() => navigate('/')}
                className="w-full rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition-colors"
              >
                创建我的图表
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-gray-500">
          由 ChartKat 生成 · 分享链接
        </div>
      </div>
    </div>
  )
}


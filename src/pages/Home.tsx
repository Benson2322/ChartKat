import { Link } from 'react-router-dom'
import UploadBox from '@/components/UploadBox'
import { useAppStore } from '@/state/store'
import { GMV_SAMPLE_DATA, STORE_TRAFFIC_DATA, CHANNEL_CONVERSION_DATA } from '@/data/sampleData'
import { parseCSV } from '@/utils/csv'
import { useNavigate } from 'react-router-dom'

export default function Home() {
  const setDataset = useAppStore(s => s.setDataset)
  const updateMapping = useAppStore(s => s.updateMapping)
  const navigate = useNavigate()

  const loadSampleData = async (data: string, name: string, mapping?: any) => {
    try {
      const dataset = await parseCSV(data, name)
      setDataset(dataset)
      if (mapping) {
        updateMapping(mapping)
      }
      navigate('/recommend')
    } catch (error) {
      console.error('Failed to load sample data:', error)
    }
  }

  return (
    <div className="space-y-8">
      <header className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">ChartKat</h1>
        <p className="text-lg text-gray-600">CSV 一键出图，智能图表推荐</p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <UploadBox />

        <div className="rounded-2xl border p-6 bg-white">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">试试示例数据</h2>
          <ul className="list-disc pl-5 text-sm text-gray-600 mb-6">
            <li>电商 GMV（按日）- 展示时间序列趋势</li>
            <li>门店客流（按周）- 多维度对比分析</li>
            <li>渠道转化（分类）- 分类数据可视化</li>
          </ul>
          <div className="space-y-3">
            <button
              onClick={() => loadSampleData(
                GMV_SAMPLE_DATA,
                '电商GMV数据',
                { x: 'date', ys: ['gmv'], series: 'category' }
              )}
              className="w-full rounded-xl bg-blue-600 text-white px-4 py-2 hover:bg-blue-700 transition-colors text-sm"
            >
              加载 GMV 示例
            </button>
            <button
              onClick={() => loadSampleData(
                STORE_TRAFFIC_DATA,
                '门店客流数据',
                { x: 'week', ys: ['traffic'], series: 'store_type' }
              )}
              className="w-full rounded-xl border border-gray-300 text-gray-700 px-4 py-2 hover:bg-gray-50 transition-colors text-sm"
            >
              加载客流示例
            </button>
            <button
              onClick={() => loadSampleData(
                CHANNEL_CONVERSION_DATA,
                '渠道转化数据',
                { x: 'channel', ys: ['conversion_rate'] }
              )}
              className="w-full rounded-xl border border-gray-300 text-gray-700 px-4 py-2 hover:bg-gray-50 transition-colors text-sm"
            >
              加载转化示例
            </button>
          </div>
        </div>
      </div>

      <section className="bg-white rounded-2xl border p-6">
        <h3 className="mb-4 text-base font-semibold text-gray-900">最近项目</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {[1,2,3].map(i => (
            <div key={i} className="rounded-xl border p-4 bg-gray-50">
              <div className="h-28 rounded-lg bg-gray-200 mb-2" />
              <div className="text-sm text-gray-600">GMV 趋势（上次编辑 昨天）</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

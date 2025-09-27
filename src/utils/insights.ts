import type { Dataset, ChartSpec, Mapping, Insight } from '@/types'

interface DataPoint {
  x: any
  y: number
  date?: Date
}

interface TrendAnalysis {
  slope: number
  direction: 'up' | 'down' | 'stable'
  changePercent: number
  r2: number
}

interface PeakAnalysis {
  peaks: DataPoint[]
  valleys: DataPoint[]
  globalMax?: DataPoint
  globalMin?: DataPoint
}

interface AnomalyDetection {
  anomalies: DataPoint[]
  method: 'z-score' | 'iqr'
  threshold: number
}

export function generateInsights(
  dataset: Dataset,
  chartSpec: ChartSpec,
  mapping: Mapping
): Insight {
  const bullets: string[] = []

  // Extract and prepare data
  const data = prepareData(dataset, chartSpec)
  if (data.length === 0) {
    return {
      summary: '数据不足，无法生成洞察',
      bullets: ['请检查数据是否完整']
    }
  }

  // Trend analysis for time series
  if (chartSpec.x.type === 'time') {
    const trend = analyzeTrend(data)
    if (trend) {
      const direction = trend.direction === 'up' ? '上升' : trend.direction === 'down' ? '下降' : '平稳'
      const changeStr = Math.abs(trend.changePercent).toFixed(1)
      bullets.push(`${direction}趋势（${trend.changePercent > 0 ? '+' : ''}${changeStr}%）`)
    }

    // Peak analysis
    const peaks = analyzePeaks(data)
    if (peaks.globalMax) {
      const dateStr = formatDate(peaks.globalMax.x)
      bullets.push(`最高值出现在${dateStr}（${formatValue(peaks.globalMax.y)}）`)
    }
    if (peaks.globalMin) {
      const dateStr = formatDate(peaks.globalMin.x)
      bullets.push(`最低值出现在${dateStr}（${formatValue(peaks.globalMin.y)}）`)
    }

    // Anomaly detection
    const anomalies = detectAnomalies(data)
    if (anomalies.anomalies.length > 0) {
      bullets.push(`发现${anomalies.anomalies.length}个异常值`)
    }

    // Time-based comparisons
    const timeComparison = analyzeTimeComparison(data)
    if (timeComparison) {
      bullets.push(timeComparison)
    }
  }

  // Category-based insights
  if (chartSpec.x.type === 'category') {
    const categoryInsights = analyzeCategories(data, chartSpec)
    bullets.push(...categoryInsights)
  }

  // Top-N analysis
  const topN = analyzeTopN(data, chartSpec)
  if (topN) {
    bullets.push(topN)
  }

  // Distribution insights
  const distribution = analyzeDistribution(data)
  if (distribution) {
    bullets.push(distribution)
  }

  // Generate summary
  const summary = generateSummary(data, chartSpec, bullets)

  return {
    summary,
    bullets: bullets.slice(0, 6) // Limit to 6 bullets
  }
}

function prepareData(dataset: Dataset, chartSpec: ChartSpec): DataPoint[] {
  const data: DataPoint[] = []
  const xField = chartSpec.x.field
  const yField = chartSpec.y?.field

  if (!yField) return []

  for (const row of dataset.rows) {
    const xValue = row[xField]
    const yValue = toNumberSafe(row[yField])

    if (yValue !== null) {
      const point: DataPoint = {
        x: xValue,
        y: yValue
      }

      if (chartSpec.x.type === 'time') {
        point.date = new Date(xValue)
      }

      data.push(point)
    }
  }

  // Sort by x for time series
  if (chartSpec.x.type === 'time') {
    data.sort((a, b) => (a.date?.getTime() || 0) - (b.date?.getTime() || 0))
  }

  return data
}

function analyzeTrend(data: DataPoint[]): TrendAnalysis | null {
  if (data.length < 3) return null

  const n = data.length
  const sumX = data.reduce((sum, _, i) => sum + i, 0)
  const sumY = data.reduce((sum, point) => sum + point.y, 0)
  const sumXY = data.reduce((sum, point, i) => sum + (i * point.y), 0)
  const sumXX = data.reduce((sum, _, i) => sum + (i * i), 0)

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
  const intercept = (sumY - slope * sumX) / n

  // Calculate R-squared
  const meanY = sumY / n
  const totalSumSquares = data.reduce((sum, point) => sum + Math.pow(point.y - meanY, 2), 0)
  const residualSumSquares = data.reduce((sum, point, i) => {
    const predicted = slope * i + intercept
    return sum + Math.pow(point.y - predicted, 2)
  }, 0)
  const r2 = totalSumSquares > 0 ? 1 - (residualSumSquares / totalSumSquares) : 0

  // Calculate change percentage
  const firstY = data[0].y
  const lastY = data[data.length - 1].y
  const changePercent = firstY !== 0 ? ((lastY - firstY) / firstY) * 100 : 0

  let direction: 'up' | 'down' | 'stable' = 'stable'
  if (Math.abs(changePercent) > 5) {
    direction = changePercent > 0 ? 'up' : 'down'
  }

  return { slope, direction, changePercent, r2 }
}

function analyzePeaks(data: DataPoint[]): PeakAnalysis {
  const peaks: DataPoint[] = []
  const valleys: DataPoint[] = []
  let globalMax: DataPoint | undefined
  let globalMin: DataPoint | undefined

  for (let i = 1; i < data.length - 1; i++) {
    const prev = data[i - 1].y
    const curr = data[i].y
    const next = data[i + 1].y

    if (curr > prev && curr > next) {
      peaks.push(data[i])
    } else if (curr < prev && curr < next) {
      valleys.push(data[i])
    }
  }

  // Find global max and min
  globalMax = data.reduce((max, point) => !max || point.y > max.y ? point : max, data[0])
  globalMin = data.reduce((min, point) => !min || point.y < min.y ? point : min, data[0])

  return { peaks, valleys, globalMax, globalMin }
}

function detectAnomalies(data: DataPoint[]): AnomalyDetection {
  const anomalies: DataPoint[] = []
  const values = data.map(d => d.y)

  // Calculate Z-scores
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length
  const stdDev = Math.sqrt(variance)

  const threshold = 2.5 // 2.5 standard deviations

  for (let i = 0; i < data.length; i++) {
    const zScore = Math.abs((data[i].y - mean) / stdDev)
    if (zScore > threshold) {
      anomalies.push(data[i])
    }
  }

  return { anomalies, method: 'z-score', threshold }
}

function analyzeTimeComparison(data: DataPoint[]): string | null {
  if (data.length < 14) return null // Need at least 2 weeks of data

  const recent = data.slice(-7) // Last 7 days
  const previous = data.slice(-14, -7) // Previous 7 days

  const recentAvg = recent.reduce((sum, point) => sum + point.y, 0) / recent.length
  const previousAvg = previous.reduce((sum, point) => sum + point.y, 0) / previous.length

  if (previousAvg === 0) return null

  const changePercent = ((recentAvg - previousAvg) / previousAvg) * 100

  if (Math.abs(changePercent) > 10) {
    const direction = changePercent > 0 ? '增长' : '下降'
    return `近7日${direction}${Math.abs(changePercent).toFixed(1)}%`
  }

  return null
}

function analyzeCategories(data: DataPoint[], chartSpec: ChartSpec): string[] {
  const insights: string[] = []

  // Group by category
  const categoryMap = new Map<any, number[]>()
  data.forEach(point => {
    if (!categoryMap.has(point.x)) {
      categoryMap.set(point.x, [])
    }
    categoryMap.get(point.x)!.push(point.y)
  })

  // Find top performer
  let topCategory: any = null
  let topValue = -Infinity
  let bottomCategory: any = null
  let bottomValue = Infinity

  categoryMap.forEach((values, category) => {
    const avg = values.reduce((sum, val) => sum + val, 0) / values.length
    if (avg > topValue) {
      topValue = avg
      topCategory = category
    }
    if (avg < bottomValue) {
      bottomValue = avg
      bottomCategory = category
    }
  })

  if (topCategory !== null) {
    insights.push(`表现最佳：${topCategory}（${formatValue(topValue)}）`)
  }

  return insights
}

function analyzeTopN(data: DataPoint[], chartSpec: ChartSpec): string | null {
  if (chartSpec.x.type !== 'category') return null

  // Sort by value and get top 3
  const sorted = [...data].sort((a, b) => b.y - a.y)
  const top3 = sorted.slice(0, 3)

  if (top3.length === 0) return null

  const top3Str = top3.map((point, i) => `${i + 1}.${point.x}(${formatValue(point.y)})`).join('、')
  return `Top-3：${top3Str}`
}

function analyzeDistribution(data: DataPoint[]): string | null {
  if (data.length === 0) return null

  const values = data.map(d => d.y)
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length
  const stdDev = Math.sqrt(variance)

  const cv = stdDev / mean // Coefficient of variation

  if (cv > 0.5) {
    return '数据波动较大'
  } else if (cv < 0.1) {
    return '数据分布相对均匀'
  }

  return null
}

function generateSummary(data: DataPoint[], chartSpec: ChartSpec, bullets: string[]): string {
  if (bullets.length === 0) return '数据已加载，暂无显著发现'

  const total = data.reduce((sum, point) => sum + point.y, 0)
  const avg = total / data.length

  const markType = chartSpec.mark
  let chartType = ''

  switch (markType) {
    case 'line': chartType = '趋势图'; break
    case 'bar': chartType = '柱状图'; break
    case 'bar-horizontal': chartType = '条形图'; break
    case 'area': chartType = '面积图'; break
    case 'scatter': chartType = '散点图'; break
    case 'pie': chartType = '饼图'; break
  }

  const period = chartSpec.x.type === 'time' ? '时间序列' : '数据分布'

  return `${chartType}显示${period}整体表现良好，平均值为${formatValue(avg)}，总计${formatValue(total)}。主要发现包括：${bullets.slice(0, 2).join('、')}等${bullets.length}个关键点。`
}

function toNumberSafe(value: any): number | null {
  if (value == null) return null
  if (typeof value === 'number') return isFinite(value) ? value : null
  const num = Number(String(value).replace(/,/g, ''))
  return isNaN(num) ? null : num
}

function formatValue(value: number): string {
  if (Math.abs(value) >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`
  } else if (Math.abs(value) >= 1000) {
    return `${(value / 1000).toFixed(1)}K`
  }
  return Math.round(value).toLocaleString()
}

function formatDate(date: any): string {
  if (date instanceof Date) {
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
  }
  return String(date)
}
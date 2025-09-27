import type { ChartSpec, Dataset, Mapping, Insight } from '@/types'

export interface SharedChart {
  id: string
  token: string
  title: string
  spec: ChartSpec
  dataset: Dataset
  mapping: Mapping
  insights?: Insight
  createdAt: string
  expiresAt: string
  viewCount: number
}

// Simple token generation for MVP (in production, use proper crypto)
function generateToken(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2)
}

// Store shared charts in localStorage for MVP
const STORAGE_KEY = 'chartkat_shared_charts'

export function createSharedChart(
  title: string,
  spec: ChartSpec,
  dataset: Dataset,
  mapping: Mapping,
  insights?: Insight,
  expiresInDays = 30
): SharedChart {
  const now = new Date()
  const expiresAt = new Date(now.getTime() + expiresInDays * 24 * 60 * 60 * 1000)

  const sharedChart: SharedChart = {
    id: generateId(),
    token: generateToken(),
    title,
    spec,
    dataset: {
      ...dataset,
      // Limit data to first 1000 rows for sharing
      rows: dataset.rows.slice(0, 1000)
    },
    mapping,
    insights,
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    viewCount: 0
  }

  // Save to localStorage
  const existing = getStoredCharts()
  existing.push(sharedChart)

  // Keep only last 50 shared charts
  const trimmed = existing.slice(-50)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))

  return sharedChart
}

export function getSharedChart(token: string): SharedChart | null {
  const charts = getStoredCharts()
  const chart = charts.find(c => c.token === token)

  if (!chart) return null

  // Check if expired
  if (new Date() > new Date(chart.expiresAt)) {
    return null
  }

  // Increment view count
  chart.viewCount += 1
  localStorage.setItem(STORAGE_KEY, JSON.stringify(charts))

  return chart
}

export function getStoredCharts(): SharedChart[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []

    const charts: SharedChart[] = JSON.parse(stored)

    // Filter out expired charts
    const now = new Date()
    const validCharts = charts.filter(c => new Date(c.expiresAt) > now)

    // Update storage if we removed expired charts
    if (validCharts.length !== charts.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(validCharts))
    }

    return validCharts
  } catch (error) {
    console.error('Failed to load shared charts:', error)
    return []
  }
}

export function deleteSharedChart(id: string): boolean {
  const charts = getStoredCharts()
  const filtered = charts.filter(c => c.id !== id)

  if (filtered.length === charts.length) {
    return false // Chart not found
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
  return true
}

export function getShareableUrl(token: string): string {
  const baseUrl = window.location.origin
  return `${baseUrl}/share/${token}`
}
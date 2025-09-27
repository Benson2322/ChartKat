import Papa from 'papaparse'
import type { Dataset, FieldMeta, FieldType } from '@/types'

const DATE_REGEX = /^(\d{4}[-\/]\d{1,2}([\/-]\d{1,2})?|\d{1,2}:\d{2}(:\d{2})?)$/

function toNumberSafe(v: any): number | null {
  if (v == null) return null
  if (typeof v === 'number') return isFinite(v) ? v : null
  const s = String(v).trim()
  if (s === '') return null
  const cleaned = s
    .replace(/,/g, '')
    .replace(/%$/, '')
    .replace(/^[￥¥$]/, '')
  const n = Number(cleaned)
  return isNaN(n) ? null : (/%$/.test(s) ? n / 100 : n)
}

function inferFieldType(values: any[]): FieldType {
  let numCount = 0
  let dateCount = 0
  let strSet = new Set<string>()
  const sample = values.slice(0, 100)
  for (const v of sample) {
    if (v == null || v === '') continue
    const s = String(v).trim()
    if (s === '') continue
    const num = toNumberSafe(s)
    if (num !== null) numCount++
    if (DATE_REGEX.test(s) || !isNaN(Date.parse(s))) dateCount++
    strSet.add(s)
  }
  if (dateCount > 0 && dateCount >= numCount) return 'time'
  if (numCount > 0 && numCount >= sample.length * 0.5) return 'number'
  if (strSet.size < 1000) return 'category'
  return 'category'
}

async function detectEncoding(file: File): Promise<string> {
  const buffer = await file.slice(0, 1024).arrayBuffer()
  const arr = new Uint8Array(buffer)

  if (arr[0] === 0xFF && arr[1] === 0xFE) return 'utf-16le'
  if (arr[0] === 0xFE && arr[1] === 0xFF) return 'utf-16be'
  if (arr[0] === 0xEF && arr[1] === 0xBB && arr[2] === 0xBF) return 'utf-8'

  let hasHighByte = false
  for (let i = 0; i < arr.length && i < 1024; i++) {
    if (arr[i] > 127) {
      hasHighByte = true
      break
    }
  }

  if (hasHighByte) {
    try {
      const decoder = new TextDecoder('gbk', { fatal: true })
      decoder.decode(arr)
      return 'gbk'
    } catch {
      return 'utf-8'
    }
  }

  return 'utf-8'
}

async function decodeFile(file: File, encoding: string): Promise<string> {
  const buffer = await file.arrayBuffer()
  const decoder = new TextDecoder(encoding, { fatal: true })
  return decoder.decode(buffer)
}

export function wideToLong(dataset: Dataset, idColumns: string[], valueColumns: string[]): Dataset {
  const newRows: Record<string, any>[] = []

  for (const row of dataset.rows) {
    for (const valueCol of valueColumns) {
      const newRow: Record<string, any> = {}

      for (const idCol of idColumns) {
        newRow[idCol] = row[idCol]
      }

      newRow['series'] = valueCol
      newRow['value'] = row[valueCol]

      newRows.push(newRow)
    }
  }

  const newFields: FieldMeta[] = [
    ...idColumns.map(col => {
      const originalField = dataset.fields.find(f => f.name === col)
      return originalField || { name: col, type: 'category' as const }
    }),
    { name: 'series', type: 'category' as const },
    { name: 'value', type: 'number' as const }
  ]

  return {
    name: `${dataset.name}_long`,
    rows: newRows,
    fields: newFields
  }
}

export function detectWideTablePattern(dataset: Dataset): { shouldConvert: boolean; idColumns: string[]; valueColumns: string[] } {
  const numericFields = dataset.fields.filter(f => f.type === 'number').map(f => f.name)
  const otherFields = dataset.fields.filter(f => f.type !== 'number').map(f => f.name)

  if (numericFields.length >= 3 && otherFields.length >= 1) {
    return {
      shouldConvert: true,
      idColumns: otherFields,
      valueColumns: numericFields
    }
  }

  return {
    shouldConvert: false,
    idColumns: [],
    valueColumns: []
  }
}

export async function parseCSV(fileOrText: File | string, name = 'dataset'): Promise<Dataset> {
  let content: string

  if (typeof fileOrText === 'string') {
    content = fileOrText
  } else {
    const encoding = await detectEncoding(fileOrText)
    content = await decodeFile(fileOrText, encoding)
  }

  const worker = false
  const result = Papa.parse<Record<string, any>>(content, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
    delimiter: '',
    worker,
  })

  if (result.errors && result.errors.length) {
    console.warn('CSV parsing errors:', result.errors)
  }

  const rows = result.data.filter(Boolean)
  const columns = result.meta.fields || Object.keys(rows[0] || {})

  const fields: FieldMeta[] = columns.map((col: string) => {
    const values = rows.map((r: any) => r[col])
    const type = inferFieldType(values)
    const sample = values.find((v: any) => v != null && String(v).trim() !== '')
    const nonNullCount = values.filter((v: any) => v != null && String(v).trim() !== '').length
    const nullRatio = rows.length > 0 ? (rows.length - nonNullCount) / rows.length : 1

    return {
      name: col,
      type,
      sample: sample ? String(sample) : undefined,
      nullRatio
    }
  })

  return {
    name,
    rows,
    fields,
    errors: result.errors.filter((e: any) => e.type === 'Delimiter' || e.type === 'FieldMismatch')
  }
}


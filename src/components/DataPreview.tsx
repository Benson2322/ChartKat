import { useAppStore } from '@/state/store'

export default function DataPreview() {
  const dataset = useAppStore((s) => s.dataset)
  if (!dataset) return null
  const rows = dataset.rows.slice(0, 100)
  const cols = dataset.fields.map((f) => f.name)
  return (
    <div className="overflow-auto rounded-xl border">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50">
          <tr>
            {cols.map((c) => <th key={c} className="px-3 py-2 text-left font-semibold border-b">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="odd:bg-white even:bg-gray-50">
              {cols.map((c) => <td key={c} className="px-3 py-1.5 border-b whitespace-nowrap">{String(r[c] ?? '')}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}


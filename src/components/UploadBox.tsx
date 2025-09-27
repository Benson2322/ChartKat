import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { parseCSV } from '@/utils/csv'
import { useAppStore } from '@/state/store'

export default function UploadBox() {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const setDataset = useAppStore((s) => s.setDataset)
  const reset = useAppStore((s) => s.reset)
  const navigate = useNavigate()

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setErr(null); setBusy(true); reset()
    try {
      const ds = await parseCSV(f, f.name)
      setDataset(ds)
      navigate('/recommend')
    } catch (e:any) {
      setErr(e?.message || '解析失败')
    } finally {
      setBusy(false)
    }
  }

  async function handlePaste() {
    setErr(null); setBusy(true); reset()
    try {
      const text = await navigator.clipboard.readText()
      if (!text?.trim()) throw new Error('剪贴板为空')
      const ds = await parseCSV(text, 'pasted.csv')
      setDataset(ds)
      navigate('/recommend')
    } catch (e:any) {
      setErr(e?.message || '粘贴失败')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-2xl border p-6">
      <h2 className="mb-2 text-lg font-semibold">上传或粘贴 CSV</h2>
      <div className="mt-4 flex gap-3 items-center">
        <label className="rounded-xl bg-blue-600 px-4 py-2 text-white cursor-pointer">
          <input type="file" accept=".csv,.tsv,text/csv" className="hidden" onChange={handleFile} />
          选择文件
        </label>
        <button onClick={handlePaste} className="rounded-xl border px-4 py-2" disabled={busy}>粘贴文本</button>
        {busy && <span className="text-sm text-gray-500">解析中…</span>}
      </div>
      <p className="mt-3 text-sm text-gray-500">支持 .csv / .tsv · 数据默认仅在本地浏览器处理</p>
      {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
    </div>
  )
}


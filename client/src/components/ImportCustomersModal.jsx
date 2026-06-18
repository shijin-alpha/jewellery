import { useState, useRef } from 'react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import {
  X, Upload, FileSpreadsheet, Download, CheckCircle,
  AlertCircle, ChevronDown, ChevronUp, Loader2
} from 'lucide-react'

export default function ImportCustomersModal({ onClose, onImported }) {
  const fileRef = useRef()
  const [file, setFile]           = useState(null)
  const [loading, setLoading]     = useState(false)
  const [result, setResult]       = useState(null)   // import result from server
  const [showErrors, setShowErrors] = useState(false)

  const handleFile = (e) => {
    const f = e.target.files[0]
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['xlsx', 'xls', 'csv'].includes(ext)) {
      toast.error('Only .xlsx, .xls or .csv files are accepted')
      return
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error('File must be under 5 MB')
      return
    }
    setFile(f)
    setResult(null)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) handleFile({ target: { files: [f] } })
  }

  const handleUpload = async () => {
    if (!file) return
    setLoading(true)
    setResult(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.post('/customers/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setResult(res.data)
      if (res.data.data?.inserted > 0) {
        toast.success(`${res.data.data.inserted} customers imported!`)
        onImported()
      } else {
        toast.error('No new customers were added')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Import failed')
    } finally {
      setLoading(false)
    }
  }

  const downloadTemplate = () => {
    window.open('/api/customers/import/template', '_blank')
  }

  const reset = () => {
    setFile(null)
    setResult(null)
    setShowErrors(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <FileSpreadsheet size={20} className="text-amber-500" />
            <h2 className="font-bold text-gray-800">Import Customers from Excel</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Download template */}
          <div className="flex items-center justify-between bg-amber-50 rounded-xl px-4 py-3">
            <div className="text-sm text-amber-800">
              <span className="font-semibold">Need a template?</span> Download our sample Excel file.
            </div>
            <button onClick={downloadTemplate}
              className="flex items-center gap-1.5 text-xs bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg font-medium transition-colors">
              <Download size={13} /> Template
            </button>
          </div>

          {/* Format info */}
          <div className="bg-gray-50 rounded-xl px-4 py-3 text-xs text-gray-500 space-y-1">
            <div className="font-semibold text-gray-600 mb-1.5">Required columns:</div>
            <div className="grid grid-cols-2 gap-1">
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-amber-500 rounded-full inline-block"/>name — customer full name</span>
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-amber-500 rounded-full inline-block"/>phone — 10-digit mobile</span>
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-gray-400 rounded-full inline-block"/>status — active / inactive (optional)</span>
            </div>
          </div>

          {/* Drop zone */}
          {!result && (
            <div
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
              onClick={() => fileRef.current.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                file
                  ? 'border-amber-400 bg-amber-50'
                  : 'border-gray-200 hover:border-amber-400 hover:bg-amber-50'
              }`}
            >
              {file ? (
                <div className="flex flex-col items-center gap-2">
                  <FileSpreadsheet size={32} className="text-amber-500" />
                  <div className="font-medium text-gray-800 text-sm">{file.name}</div>
                  <div className="text-xs text-gray-400">{(file.size / 1024).toFixed(1)} KB</div>
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); reset() }}
                    className="text-xs text-red-400 hover:text-red-600 mt-1 underline"
                  >
                    Remove file
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload size={32} className="text-gray-300" />
                  <div className="text-sm text-gray-500">
                    <span className="text-amber-600 font-medium">Click to browse</span> or drag & drop
                  </div>
                  <div className="text-xs text-gray-400">.xlsx, .xls, .csv — max 5 MB</div>
                </div>
              )}
            </div>
          )}
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} className="hidden" />

          {/* Result panel */}
          {result && (
            <div className="rounded-xl border border-gray-100 overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 flex items-center gap-2">
                <CheckCircle size={16} className="text-green-500" />
                <span className="font-semibold text-gray-700 text-sm">Import Result</span>
              </div>
              <div className="px-4 py-4 grid grid-cols-2 gap-3">
                <div className="bg-green-50 rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold text-green-600">{result.data?.inserted ?? 0}</div>
                  <div className="text-xs text-green-700 mt-0.5">Customers Added</div>
                </div>
                <div className="bg-red-50 rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold text-red-500">{result.data?.skipped ?? 0}</div>
                  <div className="text-xs text-red-600 mt-0.5">Rows Skipped</div>
                </div>
              </div>

              {result.data?.errors?.length > 0 && (
                <div className="border-t border-gray-100">
                  <button
                    onClick={() => setShowErrors(p => !p)}
                    className="w-full flex items-center justify-between px-4 py-3 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    <span className="flex items-center gap-1.5">
                      <AlertCircle size={14} className="text-amber-500" />
                      {result.data.errors.length} skipped rows — click to view
                    </span>
                    {showErrors ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  {showErrors && (
                    <div className="max-h-40 overflow-y-auto px-4 pb-3 space-y-1">
                      {result.data.errors.map((err, i) => (
                        <div key={i} className="text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded-lg">
                          {typeof err === 'object'
                            ? `Row ${err.row}: ${err.reason}${err.name ? ` (${err.name})` : ''}${err.phone ? ` — ${err.phone}` : ''}`
                            : err
                          }
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex gap-3">
          {result ? (
            <>
              <button onClick={reset}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                Import Another File
              </button>
              <button onClick={onClose}
                className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-semibold transition-colors">
                Done
              </button>
            </>
          ) : (
            <>
              <button onClick={onClose}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleUpload} disabled={!file || loading}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white rounded-xl text-sm font-semibold transition-colors">
                {loading
                  ? <><Loader2 size={15} className="animate-spin" /> Importing...</>
                  : <><Upload size={15} /> Import Customers</>
                }
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

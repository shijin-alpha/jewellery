import { useEffect, useState, useCallback } from 'react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { History, Phone, Clock, CheckCircle } from 'lucide-react'

const typeColors = {
  GoldRate:  'bg-yellow-100 text-yellow-700',
  Festival:  'bg-pink-100 text-pink-700',
  NewDesign: 'bg-purple-100 text-purple-700',
  Event:     'bg-blue-100 text-blue-700',
  Quick:     'bg-green-100 text-green-700',
}

export default function CampaignHistoryPage() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({})

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/campaigns/logs', { params: { page, limit: 50 } })
      setLogs(res.data.data)
      setPagination(res.data.pagination)
    } catch { toast.error('Failed to load history') }
    finally { setLoading(false) }
  }, [page])

  useEffect(() => { fetchLogs() }, [fetchLogs])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Campaign History</h1>
        <p className="text-gray-500 text-sm mt-0.5">All message logs ({pagination.total || 0} total)</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin w-7 h-7 border-4 border-amber-400 border-t-transparent rounded-full" />
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <History size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No message history yet</p>
            <p className="text-sm mt-1">Send a campaign to see logs here</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Customer','Phone','Campaign','Type','Status','Time'].map(h => (
                      <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {logs.map(log => (
                    <tr key={log._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5 font-medium text-gray-800">{log.customerName}</td>
                      <td className="px-5 py-3.5 text-gray-500">
                        <span className="flex items-center gap-1"><Phone size={12} className="text-gray-400" />{log.phone}</span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-700 max-w-[180px] truncate">
                        {log.campaignId?.campaignName || '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        {log.campaignId?.campaignType && (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[log.campaignId.campaignType]}`}>
                            {log.campaignId.campaignType}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-medium">
                          <CheckCircle size={11} /> {log.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">
                        <span className="flex items-center gap-1">
                          <Clock size={11} />
                          {new Date(log.timestamp).toLocaleString('en-IN', {
                            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                          })}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="sm:hidden divide-y divide-gray-100">
              {logs.map(log => (
                <div key={log._id} className="px-4 py-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-medium text-gray-800 text-sm">{log.customerName}</div>
                      <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><Phone size={11}/>{log.phone}</div>
                      <div className="text-xs text-gray-400 mt-1">{log.campaignId?.campaignName}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                        <CheckCircle size={10} /> {log.status}
                      </span>
                      {log.campaignId?.campaignType && (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[log.campaignId.campaignType]}`}>
                          {log.campaignId.campaignType}
                        </span>
                      )}
                      <span className="text-xs text-gray-400">
                        {new Date(log.timestamp).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
                <span className="text-sm text-gray-500">Page {page} of {pagination.pages}</span>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                    className="px-4 py-2 text-sm border border-gray-200 rounded-xl disabled:opacity-40 hover:bg-gray-50 transition-colors">
                    Previous
                  </button>
                  <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages}
                    className="px-4 py-2 text-sm border border-gray-200 rounded-xl disabled:opacity-40 hover:bg-gray-50 transition-colors">
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

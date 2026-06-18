import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { Megaphone, Plus, Trash2, Eye, Users, Calendar, X } from 'lucide-react'

const typeColors = {
  GoldRate:  'bg-yellow-100 text-yellow-700',
  Festival:  'bg-pink-100 text-pink-700',
  NewDesign: 'bg-purple-100 text-purple-700',
  Event:     'bg-blue-100 text-blue-700',
  Quick:     'bg-green-100 text-green-700',
}
const statusColors = {
  sent:      'bg-green-100 text-green-700',
  scheduled: 'bg-blue-100 text-blue-700',
  draft:     'bg-gray-100 text-gray-600',
}

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
          <Trash2 size={22} className="text-red-500" />
        </div>
        <h3 className="text-center font-bold text-gray-800 text-base mb-1">Delete Campaign</h3>
        <p className="text-center text-sm text-gray-500 mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm}
            className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors">
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

function CampaignDetailModal({ campaign, onClose }) {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/campaigns/${campaign._id}/logs`)
      .then(res => setLogs(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [campaign._id])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-800">{campaign.campaignName}</h2>
            <div className="flex gap-2 mt-1">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[campaign.campaignType]}`}>{campaign.campaignType}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[campaign.status]}`}>{campaign.status}</span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500"><X size={18} /></button>
        </div>
        <div className="overflow-y-auto flex-1 p-6 space-y-4">
          {campaign.posterImage && (
            <img src={campaign.posterImage} alt="Poster"
              className="w-full max-h-48 object-cover rounded-xl border border-gray-200" />
          )}
          {campaign.videoFile && (
            <div className="rounded-xl overflow-hidden border border-gray-200 bg-black">
              <video src={campaign.videoFile} controls className="w-full max-h-48 object-contain" />
            </div>
          )}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-xs font-semibold text-gray-400 uppercase mb-1">Caption</div>
            <p className="text-sm text-gray-700 whitespace-pre-line">{campaign.caption}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="text-xs text-gray-400 mb-0.5">Recipients</div>
              <div className="font-semibold text-gray-700">{campaign.recipientCount} customers</div>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <div className="text-xs text-gray-400 mb-0.5">Created</div>
              <div className="font-semibold text-gray-700">{new Date(campaign.createdAt).toLocaleDateString('en-IN')}</div>
            </div>
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-700 mb-2">Message Logs ({logs.length})</div>
            {loading ? (
              <div className="text-center py-4"><div className="animate-spin w-5 h-5 border-2 border-amber-400 border-t-transparent rounded-full mx-auto" /></div>
            ) : logs.length === 0 ? (
              <div className="text-sm text-gray-400 text-center py-4">No logs available</div>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {logs.map(log => (
                  <div key={log._id} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 text-xs">
                    <span className="font-medium text-gray-700">{log.customerName}</span>
                    <span className="text-gray-400">{log.phone}</span>
                    <span className="text-green-600 bg-green-100 px-2 py-0.5 rounded-full font-medium">{log.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null) // null | { id, name }

  const fetchCampaigns = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (statusFilter !== 'all') params.status = statusFilter
      if (typeFilter !== 'all') params.type = typeFilter
      const res = await api.get('/campaigns', { params })
      setCampaigns(res.data.data)
    } catch { toast.error('Failed to load campaigns') }
    finally { setLoading(false) }
  }, [statusFilter, typeFilter])

  useEffect(() => { fetchCampaigns() }, [fetchCampaigns])

  const handleDelete = async (id, name) => {
    setConfirmDelete({ id, name })
  }

  const confirmDeleteAction = async () => {
    const { id } = confirmDelete
    setConfirmDelete(null)
    try {
      await api.delete(`/campaigns/${id}`)
      toast.success('Campaign deleted')
      fetchCampaigns()
    } catch { toast.error('Failed to delete') }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Campaigns</h1>
          <p className="text-gray-500 text-sm mt-0.5">{campaigns.length} campaigns</p>
        </div>
        <Link to="/campaigns/create"
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md transition-colors">
          <Plus size={16} /> New Campaign
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white">
          <option value="all">All Status</option>
          <option value="sent">Sent</option>
          <option value="scheduled">Scheduled</option>
          <option value="draft">Draft</option>
        </select>
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white">
          <option value="all">All Types</option>
          {['GoldRate','Festival','NewDesign','Event','Quick'].map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Campaign list */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin w-7 h-7 border-4 border-amber-400 border-t-transparent rounded-full" /></div>
        ) : campaigns.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 text-center py-16 text-gray-400">
            <Megaphone size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No campaigns found</p>
            <Link to="/campaigns/create" className="mt-3 inline-block text-amber-500 hover:underline text-sm">Create your first campaign</Link>
          </div>
        ) : campaigns.map(c => (
          <div key={c._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              {c.posterImage ? (
                <img src={c.posterImage} alt="poster"
                  className="w-16 h-16 object-cover rounded-xl border border-gray-200 flex-shrink-0" />
              ) : c.videoFile ? (
                <div className="w-16 h-16 bg-gray-900 rounded-xl flex items-center justify-center flex-shrink-0 border border-gray-700">
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                </div>
              ) : (
                <div className="w-16 h-16 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Megaphone size={24} className="text-amber-400" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-gray-800 truncate">{c.campaignName}</h3>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button onClick={() => setSelected(c)}
                      className="p-1.5 hover:bg-amber-50 text-amber-600 rounded-lg transition-colors">
                      <Eye size={15} />
                    </button>
                    <button onClick={() => handleDelete(c._id, c.campaignName)}
                      className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-500 line-clamp-2 mt-1">{c.caption}</p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[c.campaignType]}`}>{c.campaignType}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[c.status]}`}>{c.status}</span>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Users size={11} /> {c.recipientCount}
                  </span>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Calendar size={11} /> {new Date(c.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selected && <CampaignDetailModal campaign={selected} onClose={() => setSelected(null)} />}

      {confirmDelete && (
        <ConfirmModal
          message={`Delete "${confirmDelete.name}"? This cannot be undone.`}
          onConfirm={confirmDeleteAction}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  )
}

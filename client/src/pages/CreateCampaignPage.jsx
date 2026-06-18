import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { Upload, X, Send, Clock, ImageIcon, Video, FileVideo, Loader2 } from 'lucide-react'

const CAMPAIGN_TYPES = ['GoldRate', 'Festival', 'NewDesign', 'Event', 'Quick']

const typeInfo = {
  GoldRate:  { emoji: '🥇', label: 'Gold Rate Update' },
  Festival:  { emoji: '🎉', label: 'Festival Offer' },
  NewDesign: { emoji: '💎', label: 'New Design' },
  Event:     { emoji: '📅', label: 'Event Announcement' },
  Quick:     { emoji: '⚡', label: 'Quick Message' },
}

const IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska', 'video/webm', 'video/3gpp']
const VIDEO_EXTS  = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.3gp']

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

export default function CreateCampaignPage() {
  const navigate  = useNavigate()
  const fileRef   = useRef()
  const [loading, setLoading]   = useState(false)
  const [mediaTab, setMediaTab] = useState('image') // 'image' | 'video' | 'none'
  const [file, setFile]         = useState(null)
  const [preview, setPreview]   = useState(null)   // object URL
  const [uploadProgress, setUploadProgress] = useState(0)
  const [form, setForm] = useState({
    campaignName: '',
    campaignType: '',
    caption: '',
    sendType: 'now',
    scheduledAt: '',
  })

  const setField = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const clearFile = () => {
    if (preview) URL.revokeObjectURL(preview)
    setFile(null)
    setPreview(null)
    setUploadProgress(0)
    if (fileRef.current) fileRef.current.value = ''
  }

  const switchTab = (tab) => {
    clearFile()
    setMediaTab(tab)
  }

  const handleFile = (e) => {
    const f = e.target.files[0]
    if (!f) return

    const isImage = IMAGE_TYPES.includes(f.type)
    const isVideo = VIDEO_TYPES.includes(f.type) ||
      VIDEO_EXTS.includes('.' + f.name.split('.').pop().toLowerCase())

    if (mediaTab === 'image' && !isImage) {
      toast.error('Please select an image file (JPEG, PNG, GIF, WebP)')
      return
    }
    if (mediaTab === 'video' && !isVideo) {
      toast.error('Please select a video file (MP4, MOV, AVI, MKV, WebM)')
      return
    }

    const maxSize = mediaTab === 'video' ? 100 * 1024 * 1024 : 10 * 1024 * 1024
    if (f.size > maxSize) {
      toast.error(`File too large. Max size: ${mediaTab === 'video' ? '100 MB' : '10 MB'}`)
      return
    }

    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) handleFile({ target: { files: [f] } })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.campaignName.trim())  return toast.error('Campaign name is required')
    if (!form.campaignType)         return toast.error('Select a campaign type')
    if (!form.caption.trim())       return toast.error('Caption is required')
    if (form.sendType === 'schedule' && !form.scheduledAt)
      return toast.error('Select a scheduled date/time')

    setLoading(true)
    setUploadProgress(0)
    try {
      const data = new FormData()
      data.append('campaignName', form.campaignName)
      data.append('campaignType', form.campaignType)
      data.append('caption',      form.caption)
      data.append('sendType',     form.sendType)
      if (form.sendType === 'schedule') data.append('scheduledAt', form.scheduledAt)
      if (file) data.append('posterImage', file) // backend field name unchanged — works for both

      const res = await api.post('/campaigns', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (ev) => {
          if (ev.total) setUploadProgress(Math.round((ev.loaded * 100) / ev.total))
        }
      })
      toast.success(res.data.message)
      navigate('/campaigns')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create campaign')
    } finally {
      setLoading(false)
      setUploadProgress(0)
    }
  }

  // ---- accept string for the hidden input
  const acceptAttr = mediaTab === 'image'
    ? 'image/jpeg,image/jpg,image/png,image/gif,image/webp'
    : 'video/mp4,video/quicktime,video/x-msvideo,video/x-matroska,video/webm,video/3gpp,.mp4,.mov,.avi,.mkv,.webm,.3gp'

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Create Campaign</h1>
        <p className="text-gray-500 text-sm mt-0.5">Design and send a marketing campaign to your customers</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* ── Campaign Details ── */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-gray-700 text-sm uppercase tracking-wide">Campaign Details</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Campaign Name *</label>
            <input value={form.campaignName} onChange={e => setField('campaignName', e.target.value)}
              placeholder="e.g. Diwali Offer 2024"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Campaign Type *</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CAMPAIGN_TYPES.map(type => (
                <button key={type} type="button" onClick={() => setField('campaignType', type)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                    form.campaignType === type
                      ? 'border-amber-500 bg-amber-50 text-amber-700 shadow-sm'
                      : 'border-gray-200 text-gray-600 hover:border-amber-300 hover:bg-amber-50'
                  }`}>
                  <span>{typeInfo[type].emoji}</span> {typeInfo[type].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Caption / Message *</label>
            <textarea value={form.caption} onChange={e => setField('caption', e.target.value)}
              placeholder="Write your marketing message here..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" />
            <div className="text-xs text-gray-400 text-right mt-1">{form.caption.length} chars</div>
          </div>
        </div>

        {/* ── Media Upload ── */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-gray-700 text-sm uppercase tracking-wide">Campaign Media</h2>

          {/* Tab switcher */}
          <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
            {[
              { id: 'image', icon: ImageIcon, label: 'Image Poster' },
              { id: 'video', icon: Video,     label: 'Video' },
              { id: 'none',  icon: null,      label: 'No Media' },
            ].map(({ id, icon: Icon, label }) => (
              <button key={id} type="button" onClick={() => switchTab(id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  mediaTab === id
                    ? 'bg-white text-amber-700 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}>
                {Icon && <Icon size={14} />} {label}
              </button>
            ))}
          </div>

          {/* Image upload zone */}
          {mediaTab === 'image' && (
            <>
              {file && preview ? (
                <div className="relative">
                  <img src={preview} alt="Preview"
                    className="w-full max-h-64 object-cover rounded-xl border border-gray-200" />
                  <button type="button" onClick={clearFile}
                    className="absolute top-2 right-2 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow">
                    <X size={14} />
                  </button>
                  <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                    <span>{file.name}</span>
                    <span>{formatBytes(file.size)}</span>
                  </div>
                </div>
              ) : (
                <div onDrop={handleDrop} onDragOver={e => e.preventDefault()}
                  onClick={() => fileRef.current.click()}
                  className="border-2 border-dashed border-gray-200 hover:border-amber-400 rounded-xl p-8 text-center cursor-pointer transition-colors group">
                  <ImageIcon size={32} className="mx-auto text-gray-300 group-hover:text-amber-400 mb-2 transition-colors" />
                  <div className="text-sm text-gray-500 group-hover:text-amber-600">
                    <span className="font-medium">Click to upload</span> or drag & drop
                  </div>
                  <div className="text-xs text-gray-400 mt-1">JPEG, PNG, GIF, WebP — max 10 MB</div>
                </div>
              )}
            </>
          )}

          {/* Video upload zone */}
          {mediaTab === 'video' && (
            <>
              {file && preview ? (
                <div className="space-y-2">
                  {/* Native video player */}
                  <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-black">
                    <video src={preview} controls className="w-full max-h-64 object-contain" />
                    <button type="button" onClick={clearFile}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow z-10">
                      <X size={14} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500 px-1">
                    <span className="flex items-center gap-1">
                      <FileVideo size={12} className="text-amber-500" /> {file.name}
                    </span>
                    <span>{formatBytes(file.size)}</span>
                  </div>
                </div>
              ) : (
                <div onDrop={handleDrop} onDragOver={e => e.preventDefault()}
                  onClick={() => fileRef.current.click()}
                  className="border-2 border-dashed border-gray-200 hover:border-amber-400 rounded-xl p-8 text-center cursor-pointer transition-colors group">
                  <FileVideo size={32} className="mx-auto text-gray-300 group-hover:text-amber-400 mb-2 transition-colors" />
                  <div className="text-sm text-gray-500 group-hover:text-amber-600">
                    <span className="font-medium">Click to upload</span> or drag & drop
                  </div>
                  <div className="text-xs text-gray-400 mt-1">MP4, MOV, AVI, MKV, WebM — max 100 MB</div>
                </div>
              )}

              {/* Upload progress bar (shown while submitting) */}
              {loading && uploadProgress > 0 && uploadProgress < 100 && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Uploading video...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-amber-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2 bg-blue-50 rounded-xl px-4 py-3 text-xs text-blue-700">
                <span className="text-base leading-none mt-0.5">ℹ️</span>
                <span>Videos are stored on the server and will be attached to the campaign. Large files may take a moment to upload.</span>
              </div>
            </>
          )}

          {mediaTab === 'none' && (
            <div className="bg-gray-50 rounded-xl px-4 py-4 text-sm text-gray-500 text-center">
              No media — caption-only campaign
            </div>
          )}

          {/* Hidden file input */}
          <input
            ref={fileRef}
            type="file"
            accept={acceptAttr}
            onChange={handleFile}
            className="hidden"
          />
        </div>

        {/* ── Send Options ── */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-gray-700 text-sm uppercase tracking-wide">Send Options</h2>
          <div className="flex gap-3">
            {[
              { id: 'now',      icon: Send,  label: 'Send Now' },
              { id: 'schedule', icon: Clock, label: 'Schedule' },
            ].map(({ id, icon: Icon, label }) => (
              <button key={id} type="button" onClick={() => setField('sendType', id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium transition-all ${
                  form.sendType === id
                    ? 'border-amber-500 bg-amber-50 text-amber-700'
                    : 'border-gray-200 text-gray-600 hover:border-amber-300'
                }`}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>

          {form.sendType === 'schedule' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Schedule Date & Time *</label>
              <input type="datetime-local" value={form.scheduledAt}
                onChange={e => setField('scheduledAt', e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
            </div>
          )}

          <div className="flex items-center gap-2 bg-amber-50 rounded-xl px-4 py-3 text-sm text-amber-700">
            <span className="text-base">👥</span>
            <span>This campaign will be sent to <strong>all active customers</strong></span>
          </div>
        </div>

        {/* ── Actions ── */}
        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/campaigns')}
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white py-3 rounded-xl text-sm font-semibold shadow-md transition-colors">
            {loading
              ? <><Loader2 size={15} className="animate-spin" />
                  {uploadProgress > 0 && uploadProgress < 100
                    ? `Uploading ${uploadProgress}%`
                    : 'Creating...'}
                </>
              : <><Send size={15} /> {form.sendType === 'now' ? 'Send Campaign' : 'Schedule Campaign'}</>
            }
          </button>
        </div>
      </form>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { Users, Megaphone, MessageSquare, Clock, TrendingUp, PlusCircle } from 'lucide-react'

const typeColors = {
  GoldRate: 'bg-yellow-100 text-yellow-700',
  Festival: 'bg-pink-100 text-pink-700',
  NewDesign: 'bg-purple-100 text-purple-700',
  Event: 'bg-blue-100 text-blue-700',
  Quick: 'bg-green-100 text-green-700',
}

const statusColors = {
  sent: 'bg-green-100 text-green-700',
  scheduled: 'bg-blue-100 text-blue-700',
  draft: 'bg-gray-100 text-gray-600',
}

function StatCard({ label, value, icon: Icon, color, sub }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-start gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <div className="text-2xl font-bold text-gray-800">{value ?? '—'}</div>
        <div className="text-sm text-gray-500">{label}</div>
        {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard')
      .then(res => setStats(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full" />
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">Your campaign overview</p>
        </div>
        <Link to="/campaigns/create"
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md transition-colors">
          <PlusCircle size={16} /> New Campaign
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Customers" value={stats?.totalCustomers} icon={Users} color="bg-amber-500"
          sub={`${stats?.activeCustomers} active`} />
        <StatCard label="Total Campaigns" value={stats?.totalCampaigns} icon={Megaphone} color="bg-purple-500"
          sub={`${stats?.sentCampaigns} sent`} />
        <StatCard label="Messages Sent" value={stats?.totalMessagesSent} icon={MessageSquare} color="bg-green-500" />
        <StatCard label="Scheduled" value={stats?.scheduledCampaigns} icon={Clock} color="bg-blue-500" />
      </div>

      {/* Recent campaigns */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 font-semibold text-gray-800">
            <TrendingUp size={18} className="text-amber-500" /> Recent Campaigns
          </div>
          <Link to="/campaigns" className="text-sm text-amber-600 hover:underline font-medium">View all</Link>
        </div>

        {stats?.recentCampaigns?.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Megaphone size={40} className="mx-auto mb-3 opacity-30" />
            <p>No campaigns yet. <Link to="/campaigns/create" className="text-amber-500 hover:underline">Create one</Link></p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {stats?.recentCampaigns?.map(c => (
              <div key={c._id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Megaphone size={18} className="text-amber-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-800 text-sm">{c.campaignName}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{new Date(c.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${typeColors[c.campaignType] || 'bg-gray-100 text-gray-600'}`}>
                    {c.campaignType}
                  </span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[c.status]}`}>
                    {c.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

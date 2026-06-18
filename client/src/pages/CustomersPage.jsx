import { useEffect, useState, useCallback } from 'react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { Users, Plus, Search, Pencil, Trash2, Phone, CheckCircle, XCircle, X, FileSpreadsheet } from 'lucide-react'
import ImportCustomersModal from '../components/ImportCustomersModal'

const emptyForm = { name: '', phone: '', status: 'active' }

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
          <Trash2 size={22} className="text-red-500" />
        </div>
        <h3 className="text-center font-bold text-gray-800 text-base mb-1">Delete Customer</h3>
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

function CustomerModal({ customer, onClose, onSaved }) {
  const [form, setForm] = useState(customer || emptyForm)
  const [loading, setLoading] = useState(false)
  const isEdit = !!customer

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return toast.error('Name is required')
    if (!form.phone.trim()) return toast.error('Phone is required')
    if (!/^[6-9]\d{9}$/.test(form.phone)) return toast.error('Enter a valid 10-digit mobile number')
    setLoading(true)
    try {
      if (isEdit) {
        await api.put(`/customers/${customer._id}`, form)
        toast.success('Customer updated')
      } else {
        await api.post('/customers', form)
        toast.success('Customer added')
      }
      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save customer')
    } finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-800">{isEdit ? 'Edit Customer' : 'Add Customer'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder="Customer name" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
              placeholder="10-digit mobile number" maxLength={10} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="input-field">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-semibold disabled:bg-amber-300 transition-colors">
              {loading ? 'Saving...' : isEdit ? 'Update' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
      <style>{`.input-field { width:100%; padding: 0.625rem 1rem; border-radius:0.75rem; border:1px solid #e5e7eb; font-size:0.875rem; outline:none; transition:all 0.15s; } .input-field:focus { ring: 2px; border-color:transparent; box-shadow: 0 0 0 2px #f59e0b; }`}</style>
    </div>
  )
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [modal, setModal] = useState(null) // null | 'add' | customer object
  const [showImport, setShowImport] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null) // null | { id, name }

  const fetchCustomers = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (search) params.search = search
      if (statusFilter !== 'all') params.status = statusFilter
      const res = await api.get('/customers', { params })
      setCustomers(res.data.data)
    } catch { toast.error('Failed to load customers') }
    finally { setLoading(false) }
  }, [search, statusFilter])

  useEffect(() => { fetchCustomers() }, [fetchCustomers])

  const handleDelete = async (id, name) => {
    setConfirmDelete({ id, name })
  }

  const confirmDeleteAction = async () => {
    const { id } = confirmDelete
    setConfirmDelete(null)
    try {
      await api.delete(`/customers/${id}`)
      toast.success('Customer deleted')
      fetchCustomers()
    } catch { toast.error('Failed to delete') }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
          <p className="text-gray-500 text-sm mt-0.5">{customers.length} customers found</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowImport(true)}
            className="flex items-center gap-2 border border-amber-400 text-amber-600 hover:bg-amber-50 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors">
            <FileSpreadsheet size={16} /> Import Excel
          </button>
          <button onClick={() => setModal('add')}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-md transition-colors">
            <Plus size={16} /> Add Customer
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or phone..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin w-7 h-7 border-4 border-amber-400 border-t-transparent rounded-full" /></div>
        ) : customers.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Users size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">No customers found</p>
            <button onClick={() => setModal('add')} className="mt-3 text-amber-500 hover:underline text-sm">Add your first customer</button>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Name','Phone','Status','Added','Actions'].map(h => (
                      <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {customers.map(c => (
                    <tr key={c._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4 font-medium text-gray-800">{c.name}</td>
                      <td className="px-5 py-4 text-gray-600"><span className="flex items-center gap-1.5"><Phone size={13} className="text-gray-400" />{c.phone}</span></td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {c.status === 'active' ? <CheckCircle size={11} /> : <XCircle size={11} />} {c.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-gray-400 text-xs">{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setModal(c)} className="p-1.5 hover:bg-amber-50 text-amber-600 rounded-lg transition-colors"><Pencil size={15} /></button>
                          <button onClick={() => handleDelete(c._id, c.name)} className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile cards */}
            <div className="sm:hidden divide-y divide-gray-100">
              {customers.map(c => (
                <div key={c._id} className="px-4 py-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-medium text-gray-800">{c.name}</div>
                      <div className="text-sm text-gray-500 flex items-center gap-1 mt-1"><Phone size={12}/>{c.phone}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{c.status}</span>
                      <button onClick={() => setModal(c)} className="p-1.5 hover:bg-amber-50 text-amber-600 rounded-lg"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(c._id, c.name)} className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg"><Trash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {modal && (
        <CustomerModal
          customer={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); fetchCustomers() }}
        />
      )}

      {showImport && (
        <ImportCustomersModal
          onClose={() => setShowImport(false)}
          onImported={() => { setShowImport(false); fetchCustomers() }}
        />
      )}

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

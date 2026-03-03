import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
 
const TYPES = ['TransferCancel','AccountChange','KYC Issue','Other'];
const STATUS_COLORS = {
  Pending:'bg-yellow-100 text-yellow-700',
  Approved:'bg-green-100 text-green-700',
  Rejected:'bg-red-100 text-red-700',
};
 
export default function ChangeRequest() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type:'TransferCancel', description:'', relatedTransactionId:'' });
  const qc = useQueryClient();
 
  const { data: requests=[] } = useQuery({
    queryKey: ['change-requests'],
    queryFn: () => api.get('/change-request/my').then(r => r.data?.data || []),
  });
 
  const mut = useMutation({
    mutationFn: (data) => api.post('/change-request', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey:['change-requests'] });
      toast.success('Request submitted to bank!');
      setShowForm(false);
      setForm({ type:'TransferCancel', description:'', relatedTransactionId:'' });
    },
    onError: () => toast.error('Failed to submit request'),
  });
 
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
 
  return (
    <div className="p-4 sm:p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Change Requests</h2>
          <p className="text-gray-500 text-sm">Submit a request to your bank for changes</p>
        </div>
        <button onClick={()=>setShowForm(s=>!s)}
          className="bg-bank-accent text-white px-4 py-2 rounded-xl text-sm font-semibold">
          + New Request
        </button>
      </div>
 
      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <h3 className="font-bold text-gray-800">Submit Change Request to Bank</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Request Type</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.type} onChange={e=>set('type',e.target.value)}>
                {TYPES.map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Related Transaction ID (optional)</label>
              <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono"
                placeholder="TXN-XXXX" value={form.relatedTransactionId}
                onChange={e=>set('relatedTransactionId',e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
            <textarea className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm h-24 resize-none"
              placeholder="Explain what change you need..."
              value={form.description} onChange={e=>set('description',e.target.value)} />
          </div>
          <div className="flex gap-3">
            <button onClick={()=>setShowForm(false)} className="flex-1 border border-gray-200 py-2 rounded-xl text-sm">Cancel</button>
            <button onClick={()=>mut.mutate(form)} disabled={mut.isPending||!form.description}
              className="flex-1 bg-bank-accent text-white py-2 rounded-xl text-sm font-semibold disabled:opacity-60">
              {mut.isPending?'Submitting...':'Submit to Bank'}
            </button>
          </div>
        </div>
      )}
 
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {requests.length===0 ? (
          <div className="p-10 text-center">
            <p className="text-4xl mb-3">📝</p>
            <p className="text-gray-600 font-medium">No requests submitted yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {requests.map(r => (
              <div key={r.id} className="p-4 hover:bg-gray-50">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex gap-2 items-center">
                      <p className="font-semibold text-sm text-gray-800">{r.type}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[r.status]}`}>
                        {r.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 font-mono mt-0.5">{r.requestNumber}</p>
                    <p className="text-sm text-gray-500 mt-1">{r.description}</p>
                    {r.adminNote && (
                      <p className="text-xs text-blue-600 mt-1 italic">Bank reply: {r.adminNote}</p>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 flex-shrink-0">
                    {new Date(r.requestedAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


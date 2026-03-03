import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTickets, createTicket } from '../api/supportApi';
import toast from 'react-hot-toast';
 
const CATEGORIES = ['Transfer Issue','Account Issue','KYC Issue','Card Issue','Other'];
const STATUS_COLORS = {
  Open:       'bg-blue-100 text-blue-700',
  InProgress: 'bg-yellow-100 text-yellow-700',
  Resolved:   'bg-green-100 text-green-700',
  Closed:     'bg-gray-100 text-gray-600',
};
 
export default function Support() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject:'', description:'', category:'Other', priority:'Medium' });
  const qc = useQueryClient();
 
  const { data: tickets=[] } = useQuery({
    queryKey: ['tickets'],
    queryFn: () => getTickets().then(r => r.data?.data || []),
  });
 
  const mut = useMutation({
    mutationFn: createTicket,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey:['tickets'] });
      toast.success('Ticket raised! We will respond within 24 hours.');
      setShowForm(false);
      setForm({ subject:'', description:'', category:'Other', priority:'Medium' });
    },
    onError: () => toast.error('Failed to raise ticket'),
  });
 
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
 
  return (
    <div className="p-4 sm:p-6 space-y-5">
 
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Support & Tickets</h2>
          <p className="text-gray-500 text-sm">Raise an issue or track existing tickets</p>
        </div>
        <button onClick={()=>setShowForm(s=>!s)}
          className="bg-bank-accent text-white px-4 py-2 rounded-xl text-sm font-semibold">
          + New Ticket
        </button>
      </div>
 
      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <h3 className="font-bold text-gray-800">Raise a Ticket</h3>
          <div><label className="block text-xs font-semibold text-gray-600 mb-1">Subject</label>
            <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-bank-accent"
              placeholder="Brief description of issue"
              value={form.subject} onChange={e=>set('subject',e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-semibold text-gray-600 mb-1">Category</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.category} onChange={e=>set('category',e.target.value)}>
                {CATEGORIES.map(c=><option key={c}>{c}</option>)}
              </select></div>
            <div><label className="block text-xs font-semibold text-gray-600 mb-1">Priority</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.priority} onChange={e=>set('priority',e.target.value)}>
                {['Low','Medium','High'].map(p=><option key={p}>{p}</option>)}
              </select></div>
          </div>
          <div><label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
            <textarea className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm h-24 resize-none focus:outline-none focus:ring-2 focus:ring-bank-accent"
              placeholder="Describe your issue in detail..."
              value={form.description} onChange={e=>set('description',e.target.value)} /></div>
          <div className="flex gap-3">
            <button onClick={()=>setShowForm(false)} className="flex-1 border border-gray-200 py-2 rounded-xl text-sm">Cancel</button>
            <button onClick={()=>mut.mutate(form)} disabled={mut.isPending||!form.subject||!form.description}
              className="flex-1 bg-bank-accent text-white py-2 rounded-xl text-sm font-semibold disabled:opacity-60">
              {mut.isPending?'Raising...':'Submit Ticket'}
            </button>
          </div>
        </div>
      )}
 
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {tickets.length===0 ? (
          <div className="p-10 text-center">
            <p className="text-4xl mb-3">🎟️</p>
            <p className="text-gray-600 font-medium">No tickets raised</p>
            <p className="text-gray-400 text-sm mt-1">Need help? Raise a support ticket above</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {tickets.map(t=>(
              <div key={t.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-800 text-sm">{t.subject}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[t.status]||'bg-gray-100'}`}>{t.status}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5 font-mono">{t.ticketNumber} · {t.category}</p>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{t.description}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${
                    t.priority==='High'?'bg-red-100 text-red-600':t.priority==='Medium'?'bg-yellow-100 text-yellow-600':'bg-gray-100 text-gray-600'
                  }`}>{t.priority}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
 
export default function AdminTickets() {
  const qc = useQueryClient();
  const { data:tickets=[] } = useQuery({
    queryKey:['admin-tickets'],
    queryFn: () => api.get('/admin/tickets').then(r=>r.data?.data||[]),
  });
  const mut = useMutation({
    mutationFn: ({id,status}) => api.patch(`/admin/tickets/${id}/status`, JSON.stringify(status),
      { headers:{'Content-Type':'application/json'} }),
    onSuccess: () => { qc.invalidateQueries({queryKey:['admin-tickets']}); toast.success('Updated'); }
  });
 
  const STATUS_COLORS = {
    Open:'bg-blue-100 text-blue-700', InProgress:'bg-yellow-100 text-yellow-700',
    Resolved:'bg-green-100 text-green-700', Closed:'bg-gray-100 text-gray-600',
  };
 
  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-bold text-gray-800">All Support Tickets ({tickets.length})</h2>
      <div className="bg-white rounded-2xl border overflow-hidden">
        <div className="divide-y divide-gray-50">
          {tickets.map(t => (
            <div key={t.id} className="p-4 hover:bg-gray-50">
              <div className="flex justify-between items-start gap-3">
                <div className="flex-1">
                  <div className="flex gap-2 flex-wrap items-center">
                    <p className="font-semibold text-sm text-gray-800">{t.subject}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[t.status]}`}>{t.status}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{t.ticketNumber} · {t.userName} · {t.category}</p>
                </div>
                <select
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 flex-shrink-0"
                  value={t.status}
                  onChange={e => mut.mutate({id:t.id, status:e.target.value})}>
                  {['Open','InProgress','Resolved','Closed'].map(s=><option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

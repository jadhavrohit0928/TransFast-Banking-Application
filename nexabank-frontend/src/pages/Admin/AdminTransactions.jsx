import { useQuery } from '@tanstack/react-query';
import api from '../../api/axiosInstance';
import { formatCurrency } from '../../utils/formatCurrency';
 
export default function AdminTransactions() {
  const { data:txns=[], isLoading } = useQuery({
    queryKey:['admin-txns'],
    queryFn: () => api.get('/admin/transactions').then(r=>r.data?.data||[]),
  });
 
  return (
    <div className="p-6 space-y-4">
      <h2 className="text-xl font-bold text-gray-800">All Transactions ({txns.length})</h2>
      <div className="bg-white rounded-2xl border overflow-hidden">
        {isLoading ? <div className="p-10 text-center">Loading...</div> : (
          <div className="divide-y divide-gray-50">
            {txns.map(t => (
              <div key={t.id} className="p-4 hover:bg-gray-50">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-mono text-xs text-blue-600">{t.transactionId}</p>
                    <p className="text-sm text-gray-700 mt-0.5">{t.fromUser} → {t.toUser}</p>
                    <p className="text-xs text-gray-400">{t.transferType} · {new Date(t.createdAt).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-800">{formatCurrency(t.amount)}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${ t.status==='Completed'?
                      'bg-green-100 text-green-700':'bg-red-100 text-red-700'}`}>{t.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

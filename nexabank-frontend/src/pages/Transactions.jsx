import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getHistory } from '../api/transactionApi';
import { getMyAccounts } from '../api/accountApi';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDateTime } from '../utils/formatDate';

const FILTERS = ['All', 'Sent', 'Received'];

export default function Transactions() {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const { data: accounts } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => getMyAccounts().then(r => r.data?.data || r.data),
  });

  const { data: transactions, isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => getHistory().then(r => r.data?.data || r.data),
  });

  const account = accounts?.[0];

  const filtered = (transactions || []).filter(txn => {
    const isCredit = txn.toAccountId === account?.id;
    const matchFilter =
      filter === 'All' ||
      (filter === 'Received' && isCredit) ||
      (filter === 'Sent' && !isCredit);
    const matchSearch =
      !search ||
      txn.transactionId?.toLowerCase().includes(search.toLowerCase()) ||
      txn.description?.toLowerCase().includes(search.toLowerCase()) ||
      txn.toAccountNumber?.toLowerCase().includes(search.toLowerCase()) ||
      txn.fromAccountNumber?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalSent     = (transactions || []).filter(t => t.fromAccountId === account?.id).reduce((s, t) => s + t.amount, 0);
  const totalReceived = (transactions || []).filter(t => t.toAccountId   === account?.id).reduce((s, t) => s + t.amount, 0);

  return (
    <div className="p-4 sm:p-6 space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Sent',     value: formatCurrency(totalSent),     icon: '📤', bg: 'bg-red-50',   text: 'text-red-600' },
          { label: 'Total Received', value: formatCurrency(totalReceived),  icon: '📥', bg: 'bg-green-50', text: 'text-green-600' },
          { label: 'Transactions',   value: (transactions || []).length,    icon: '🔢', bg: 'bg-blue-50',  text: 'text-bank-accent' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4 text-center border border-transparent`}>
            <p className="text-xl mb-1">{s.icon}</p>
            <p className={`font-bold text-lg sm:text-xl ${s.text}`}>{s.value}</p>
            <p className="text-gray-500 text-xs mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Filters & Search */}
        <div className="p-4 border-b border-gray-100 space-y-3">
          <div className="flex items-center gap-2">
            {FILTERS.map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${
                  filter === f
                    ? 'bg-bank-accent text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}>
                {f}
              </button>
            ))}
          </div>
          <input
            placeholder="Search by TXN ID, description, or account..."
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-bank-accent"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Transaction List */}
        {isLoading ? (
          <div className="p-10 text-center">
            <div className="w-10 h-10 border-3 border-bank-accent border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-400 text-sm">Loading transactions...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-4xl mb-3">{search || filter !== 'All' ? '🔍' : '📭'}</p>
            <p className="text-gray-600 font-medium">No transactions found</p>
            <p className="text-gray-400 text-sm mt-1">
              {search ? 'Try a different search term' : 'Make your first transfer to see history here'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map(txn => {
              const isCredit = txn.toAccountId === account?.id;
              return (
                <div key={txn.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-white text-lg flex-shrink-0 ${
                      isCredit ? 'bg-gradient-to-br from-green-400 to-green-600' : 'bg-gradient-to-br from-red-400 to-red-600'
                    }`}>
                      {isCredit ? '↓' : '↑'}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-800 text-sm truncate">
                        {txn.description || (isCredit ? 'Money Received' : 'Fund Transfer')}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {isCredit ? `From ${txn.fromAccountNumber}` : `To ${txn.toAccountNumber}`}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5 font-mono">{txn.transactionId}</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 ml-3">
                    <p className={`font-bold text-lg ${isCredit ? 'text-green-600' : 'text-red-500'}`}>
                      {isCredit ? '+' : '-'}{formatCurrency(txn.amount)}
                    </p>
                    <p className="text-xs text-gray-400">{formatDateTime(txn.createdAt)}</p>
                    <span className={`text-xs rounded-full px-2 py-0.5 font-medium ${
                      txn.status === 'Completed' ? 'bg-green-50 text-green-700' :
                      txn.status === 'Failed'    ? 'bg-red-50 text-red-700' :
                      'bg-yellow-50 text-yellow-700'
                    }`}>
                      {txn.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {filtered.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
            <p className="text-xs text-gray-400 text-center">
              Showing {filtered.length} of {transactions?.length} transactions
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

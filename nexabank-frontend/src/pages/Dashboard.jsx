import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { getMyAccounts } from '../api/accountApi';
import { getHistory } from '../api/transactionApi';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate, timeAgo } from '../utils/formatDate';

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
};

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl mb-3 ${color}`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

function TransactionRow({ txn, currentAccountId }) {
  const isCredit = txn.toAccountId === currentAccountId;
  return (
    <div className="flex items-center justify-between py-3 px-4 hover:bg-gray-50 rounded-xl transition-colors">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0 ${isCredit ? 'bg-green-500' : 'bg-red-500'}`}>
          {isCredit ? '↓' : '↑'}
        </div>
        <div>
          <p className="font-medium text-gray-800 text-sm">
            {txn.description || (isCredit ? 'Money Received' : 'Money Sent')}
          </p>
          <p className="text-xs text-gray-400">
            {isCredit ? `From: ${txn.fromAccountNumber}` : `To: ${txn.toAccountNumber}`}
            {' · '}{timeAgo(txn.createdAt)}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className={`font-bold ${isCredit ? 'text-green-600' : 'text-red-500'}`}>
          {isCredit ? '+' : '-'}{formatCurrency(txn.amount)}
        </p>
        <span className="text-xs bg-green-50 text-green-700 rounded-full px-2 py-0.5">
          {txn.status}
        </span>
      </div>
    </div>
  );
}

// Build chart data from transactions
function buildChartData(transactions) {
  const map = {};
  const sorted = [...(transactions || [])].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  sorted.slice(-30).forEach(txn => {
    const d = formatDate(txn.createdAt);
    if (!map[d]) map[d] = { date: d, amount: 0, count: 0 };
    map[d].amount += txn.amount;
    map[d].count++;
  });
  return Object.values(map).slice(-7);
}

export default function Dashboard() {
  const { user } = useAuth();

  const { data: accounts, isLoading: accLoading } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => getMyAccounts().then(r => r.data?.data || r.data),
  });

  const { data: transactions, isLoading: txnLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => getHistory().then(r => r.data?.data || r.data),
  });

  const account    = accounts?.[0];
  const recentTxns = (transactions || []).slice(0, 5);
  const chartData  = buildChartData(transactions);

  const totalSent     = (transactions || []).filter(t => t.fromAccountId === account?.id).reduce((s, t) => s + t.amount, 0);
  const totalReceived = (transactions || []).filter(t => t.toAccountId   === account?.id).reduce((s, t) => s + t.amount, 0);

  if (accLoading) return (
    <div className="p-6 flex items-center justify-center h-64">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-bank-accent border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-400">Loading your dashboard...</p>
      </div>
    </div>
  );

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Hero Balance Card */}
      <div className="relative bg-gradient-to-r from-bank-blue to-bank-accent rounded-3xl p-6 sm:p-8 text-white overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full" />
        <div className="absolute -bottom-8 -right-4 w-28 h-28 bg-white/5 rounded-full" />
        <div className="relative">
          <p className="text-blue-200 text-sm font-medium">{getGreeting()},</p>
          <h2 className="text-2xl sm:text-3xl font-bold mt-0.5">{user?.firstName} 👋</h2>

          <div className="mt-6 mb-2">
            <p className="text-blue-200 text-xs uppercase tracking-widest font-medium">Available Balance</p>
            <p className="text-4xl sm:text-5xl font-extrabold mt-1 tabular-nums">
              {formatCurrency(account?.balance || 0)}
            </p>
          </div>

          <div className="flex items-center gap-4 mt-4">
            <div>
              <p className="text-blue-200 text-xs">Account No.</p>
              <p className="text-sm font-mono font-semibold">{account?.accountNumber || '—'}</p>
            </div>
            <div className="w-px h-8 bg-blue-400/40" />
            <div>
              <p className="text-blue-200 text-xs">Account Type</p>
              <p className="text-sm font-semibold">{account?.accountType || '—'}</p>
            </div>
            <div className="w-px h-8 bg-blue-400/40" />
            <div>
              <p className="text-blue-200 text-xs">Status</p>
              <p className="text-sm font-semibold text-green-300">● Active</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Link to="/transfer"
          className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center gap-3 hover:shadow-md hover:border-bank-accent/30 transition-all group">
          <div className="w-11 h-11 bg-bank-accent/10 rounded-xl flex items-center justify-center text-xl group-hover:bg-bank-accent/20 transition-colors">💸</div>
          <div>
            <p className="font-semibold text-gray-800 text-sm">Send Money</p>
            <p className="text-xs text-gray-400">Instant transfer</p>
          </div>
        </Link>
        <Link to="/transactions"
          className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center gap-3 hover:shadow-md hover:border-bank-accent/30 transition-all group">
          <div className="w-11 h-11 bg-purple-100 rounded-xl flex items-center justify-center text-xl group-hover:bg-purple-200 transition-colors">📋</div>
          <div>
            <p className="font-semibold text-gray-800 text-sm">History</p>
            <p className="text-xs text-gray-400">All transactions</p>
          </div>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <StatCard icon="📤" label="Total Sent"     value={formatCurrency(totalSent).replace('₹', '₹')} color="bg-red-50"   sub={`${(transactions||[]).filter(t=>t.fromAccountId===account?.id).length} transfers`} />
        <StatCard icon="📥" label="Total Received" value={formatCurrency(totalReceived)}               color="bg-green-50" sub={`${(transactions||[]).filter(t=>t.toAccountId===account?.id).length} receipts`} />
        <StatCard icon="🔢" label="Transactions"   value={(transactions||[]).length}                    color="bg-blue-50"  sub="all time" />
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">Transaction Activity (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
              <Tooltip formatter={(v) => [formatCurrency(v), 'Amount']} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="amount" stroke="#2563EB" strokeWidth={2.5} fill="url(#colorAmt)" dot={{ r: 4, fill: '#2563EB', strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent Transactions */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="font-bold text-gray-800">Recent Transactions</h3>
          <Link to="/transactions" className="text-sm text-bank-accent font-medium hover:underline">
            View all →
          </Link>
        </div>
        {txnLoading ? (
          <div className="p-8 text-center text-gray-400">Loading...</div>
        ) : recentTxns.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-4xl mb-3">💳</p>
            <p className="text-gray-500 font-medium">No transactions yet</p>
            <p className="text-gray-400 text-sm mt-1">Make your first transfer to get started</p>
            <Link to="/transfer" className="inline-block mt-4 bg-bank-accent text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-blue-700">
              Send Money
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50 p-2">
            {recentTxns.map(txn => (
              <TransactionRow key={txn.id} txn={txn} currentAccountId={account?.id} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

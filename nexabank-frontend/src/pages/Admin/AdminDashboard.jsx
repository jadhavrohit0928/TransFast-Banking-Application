import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axiosInstance';
import { formatCurrency } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';
 
const fetchStats = () => api.get('/admin/stats').then(r => r.data?.data || {});
const fetchBanks = () => api.get('/admin/banks').then(r => r.data?.data || []);
 
export default function AdminDashboard() {
  const qc = useQueryClient();
  const { data: stats = {} } = useQuery({ queryKey: ['admin-stats'], queryFn: fetchStats });
  const { data: banks = [], isLoading } = useQuery({ queryKey: ['admin-banks'], queryFn: fetchBanks });
 
  const toggleBank = useMutation({
    mutationFn: ({ bankName, isActive }) =>
      api.patch('/admin/banks/toggle', { bankName, isActive }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-banks'] });
      toast.success('Bank status updated');
    },
  });
 
  const systemCards = [
    { label: 'Total Banks',        value: 10,                              icon: '🏦' },
    { label: 'Total Customers',    value: stats.TotalCustomers ?? 0,       icon: '👥' },
    { label: 'Total Accounts',     value: stats.TotalAccounts ?? 0,        icon: '💳' },
    { label: 'System Balance',     value: formatCurrency(stats.SystemBalance ?? 0), icon: '💰' },
    { label: 'Open Tickets',       value: stats.OpenTickets ?? 0,          icon: '🎟️' },
    { label: 'KYC Pending',        value: stats.KycPending ?? 0,           icon: '🪪' },
  ];
 
  return (
    <div className="p-6 space-y-6">
 
      {/* System stats */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Admin — System Overview</h1>
        <p className="text-gray-500 text-sm mt-0.5">Manage all banks. Banks manage their own customers.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {systemCards.map(c => (
          <div key={c.label} className="bg-gray-900 text-white rounded-2xl p-5">
            <span className="text-3xl">{c.icon}</span>
            <p className="text-2xl font-extrabold mt-2">{c.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>
 
      {/* Banks table */}
      <div>
        <h2 className="text-lg font-bold text-gray-800 mb-3">All Banks Status</h2>
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-7 gap-2 px-4 py-3 bg-gray-900 text-white text-xs font-bold">
            <div className="col-span-2">Bank</div>
            <div className="text-center">Customers</div>
            <div className="text-center">Accounts</div>
            <div className="text-center">Balance</div>
            <div className="text-center">Tickets</div>
            <div className="text-center">Action</div>
          </div>
          {isLoading ? (
            <div className="p-10 text-center text-gray-400">Loading banks...</div>
          ) : (
            banks.map((bank, i) => (
              <div key={bank.BankName}
                className={`grid grid-cols-7 gap-2 px-4 py-4 items-center text-sm
                  ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'} border-b border-gray-100`}>
                <div className="col-span-2">
                  <p className="font-semibold text-gray-800 text-sm">{bank.BankName}</p>
                  <p className="text-xs text-gray-400 truncate">{bank.ManagerEmail}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${bank.ManagerActive
                    ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {bank.ManagerActive ? 'Active' : 'Suspended'}
                  </span>
                </div>
                <div className="text-center font-semibold text-gray-700">{bank.TotalCustomers}</div>
                <div className="text-center font-semibold text-gray-700">{bank.TotalAccounts}</div>
                <div className="text-center font-semibold text-green-700 text-xs">
                  {formatCurrency(bank.TotalBalance)}
                </div>
                <div className="text-center">
                  <span className={`text-xs font-bold ${bank.OpenTickets > 0 ? 'text-red-600' : 'text-gray-400'}`}>
                    {bank.OpenTickets}
                  </span>
                </div>
                <div className="text-center">
                  <button
                    onClick={() => toggleBank.mutate({ bankName: bank.BankName, isActive: !bank.ManagerActive })}
                    className={`text-xs px-3 py-1.5 rounded-xl font-semibold transition-colors
                      ${bank.ManagerActive
                        ? 'bg-red-100 text-red-600 hover:bg-red-200'
                        : 'bg-green-100 text-green-600 hover:bg-green-200'}`}
                  >
                    {bank.ManagerActive ? 'Suspend' : 'Activate'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

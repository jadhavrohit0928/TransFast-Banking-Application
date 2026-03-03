import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getMyAccounts } from '../api/accountApi';
import { getKycStatus } from '../api/kycApi';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
 
export default function Profile() {
  const { user } = useAuth();
  const [copied, setCopied] = useState('');
  const [pwForm, setPwForm] = useState({ current: '', newPass: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
 
  const { data: accounts = [] } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => getMyAccounts().then(r => r.data?.data || []),
  });
 
  const { data: kyc = {} } = useQuery({
    queryKey: ['kyc-status'],
    queryFn: () => getKycStatus().then(r => r.data?.data || {}),
  });
 
  const changePw = useMutation({
    mutationFn: () => api.post('/auth/change-password', {
      currentPassword: pwForm.current,
      newPassword: pwForm.newPass,
    }),
    onSuccess: () => { toast.success('Password changed!'); setPwForm({current:'',newPass:'',confirm:''}); setShowPw(false); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  });
 
  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    toast.success(`${label} copied!`);
    setTimeout(() => setCopied(''), 2000);
  };
 
  const ACCOUNT_COLORS = { Savings:'blue', Current:'purple', Deposit:'green' };
  const COLOR = {
    blue:   'from-blue-500 to-blue-700',
    purple: 'from-purple-500 to-purple-700',
    green:  'from-green-500 to-green-700',
  };
 
  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto space-y-5">
 
      {/* ── Personal Info Card ── */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700
            flex items-center justify-center text-white text-2xl font-extrabold">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">{user?.firstName} {user?.lastName}</h2>
            <p className="text-gray-500 text-sm">{user?.email}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold mt-1 inline-block
              ${kyc?.isKycComplete ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
              {kyc?.isKycComplete ? '✓ KYC Complete' : '⏳ KYC Pending'}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {[
            ['📱 Phone',   user?.phoneNumber  || 'Not set'],
            ['🏦 Bank',    user?.selectedBank  || 'Not set'],
            ['📍 Address', user?.address       || 'Not set'],
          ].map(([label, value]) => (
            <div key={label} className="bg-gray-50 rounded-xl p-3">
              <p className="text-gray-400 text-xs">{label}</p>
              <p className="font-medium text-gray-800 mt-0.5 break-all">{value}</p>
            </div>
          ))}
        </div>
      </div>
 
      {/* ── MY ACCOUNTS (account number visible to copy & share) ── */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-3">My Bank Accounts</h3>
        {accounts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
            <p className="text-3xl mb-2">🏦</p>
            <p className="text-gray-500">No accounts yet. Create one from the dashboard.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {accounts.map(acc => {
              const colorKey = ACCOUNT_COLORS[acc.accountType] || 'blue';
              return (
                <div key={acc.id}
                  className={`bg-gradient-to-r ${COLOR[colorKey]} rounded-3xl p-6 text-white shadow-lg`}>
                  {/* Account type header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="text-white/70 text-xs">Account Type</p>
                      <p className="font-bold text-lg">{acc.accountType} Account</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold
                      ${acc.status === 'Active' ? 'bg-white/20' : 'bg-red-400/50'}`}>
                      {acc.status}
                    </span>
                  </div>
 
                  {/* Balance */}
                  <div className="mb-4">
                    <p className="text-white/70 text-xs mb-1">Available Balance</p>
                    <p className="text-4xl font-extrabold">
                      ₹{acc.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
 
                  {/* Account Number — copyable */}
                  <div className="bg-white/15 rounded-2xl p-4">
                    <p className="text-white/70 text-xs mb-1">Account Number (tap to copy)</p>
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-mono font-bold text-lg tracking-wider">
                        {acc.accountNumber}
                      </p>
                      <button
                        onClick={() => copyToClipboard(acc.accountNumber, acc.accountNumber)}
                        className="bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-xl text-xs
                          font-semibold transition-colors flex items-center gap-1"
                      >
                        {copied === acc.accountNumber ? '✓ Copied' : '📋 Copy'}
                      </button>
                    </div>
                  </div>
 
                  {/* Account details row */}
                  <div className="flex gap-4 mt-3 text-xs text-white/70">
                    <span>Opened: {new Date(acc.createdAt).toLocaleDateString('en-IN')}</span>
                    <span>•</span>
                    <span>Min. Balance: ₹10,000</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
 
      {/* ── KYC Status ── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <h3 className="font-bold text-gray-800 mb-3">KYC Status</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            ['🪪 Aadhaar', kyc?.isAadhaarVerified],
            ['📋 PAN',     kyc?.isPanVerified],
            ['📱 Phone',   kyc?.isPhoneVerified],
            ['📧 Email',   kyc?.isEmailVerified],
          ].map(([label, verified]) => (
            <div key={label} className={`rounded-xl p-3 flex items-center gap-2
              ${verified ? 'bg-green-50' : 'bg-gray-50'}`}>
              <span className={`text-lg ${verified ? 'text-green-600' : 'text-gray-300'}`}>
                {verified ? '✅' : '⭕'}
              </span>
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className={`text-xs font-semibold ${verified ? 'text-green-600' : 'text-gray-400'}`}>
                  {verified ? 'Verified' : 'Pending'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
 
      {/* ── Change Password ── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <button onClick={() => setShowPw(s => !s)}
          className="w-full flex items-center justify-between">
          <span className="font-bold text-gray-800">🔑 Change Password</span>
          <span className="text-gray-400">{showPw ? '▲' : '▼'}</span>
        </button>
        {showPw && (
          <div className="mt-4 space-y-3">
            {[
              ['current', 'Current Password'],
              ['newPass', 'New Password'],
              ['confirm', 'Confirm New Password'],
            ].map(([key, label]) => (
              <div key={key}>
                <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
                <input type="password"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm
                    focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={pwForm[key]}
                  onChange={e => setPwForm(f => ({ ...f, [key]: e.target.value }))} />
              </div>
            ))}
            <button
              onClick={() => {
                if (pwForm.newPass !== pwForm.confirm) { toast.error('Passwords do not match'); return; }
                changePw.mutate();
              }}
              disabled={changePw.isPending || !pwForm.current || !pwForm.newPass}
              className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-semibold
                disabled:opacity-60 text-sm"
            >
              {changePw.isPending ? 'Changing...' : 'Update Password'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

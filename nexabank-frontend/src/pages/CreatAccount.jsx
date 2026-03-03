import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createAccount } from '../api/accountApi';
import toast from 'react-hot-toast';
 
const ACCOUNT_TYPES = [
  {
    type: 'Savings',
    icon: '💰',
    color: 'blue',
    desc: 'Best for daily use. Earn interest. No minimum transaction restrictions.',
    benefits: ['Interest on balance', 'Free NEFT/IMPS', 'Debit card included'],
  },
  {
    type: 'Current',
    icon: '🏢',
    color: 'purple',
    desc: 'Ideal for businesses. Unlimited transactions. Overdraft facility.',
    benefits: ['Unlimited transactions', 'Overdraft facility', 'Business support'],
  },
  {
    type: 'Deposit',
    icon: '📈',
    color: 'green',
    desc: 'Fixed Deposit. Higher interest rate. Lock-in period applies.',
    benefits: ['Higher interest rate', 'Guaranteed returns', 'Flexible tenure'],
  },
];
 
const COLOR_MAP = {
  blue:   { border: 'border-blue-500',   bg: 'bg-blue-50',   icon: 'bg-blue-100',   text: 'text-blue-700'   },
  purple: { border: 'border-purple-500', bg: 'bg-purple-50', icon: 'bg-purple-100', text: 'text-purple-700' },
  green:  { border: 'border-green-500',  bg: 'bg-green-50',  icon: 'bg-green-100',  text: 'text-green-700'  },
};
 
export default function CreateAccount() {
  // ✅ FIX: Use null as initial — so nothing is pre-selected
  const [selectedType, setSelectedType] = useState(null);
  const [deposit,      setDeposit]      = useState('');
  const [loading,      setLoading]      = useState(false);
  const navigate = useNavigate();
 
  const depositNum = parseFloat(deposit) || 0;
 
  const handleCreate = async () => {
    if (!selectedType) {
      toast.error('Please select an account type first');
      return;
    }
    // ✅ FIX: Minimum ₹10,000 validation on frontend too
    if (depositNum < 10000) {
      toast.error('Minimum initial deposit is ₹10,000');
      return;
    }
    setLoading(true);
    try {
      // ✅ FIX: Correct field names matching backend DTO
      await createAccount({
        accountType:    selectedType,
        initialDeposit: depositNum,
      });
      toast.success(`${selectedType} account created successfully! 🎉`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900
      flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
 
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center
            mx-auto mb-4 text-5xl">🏦</div>
          <h1 className="text-3xl font-extrabold text-white">Open Your Account</h1>
          <p className="text-blue-200 mt-2">Select account type and make your first deposit</p>
        </div>
 
        <div className="bg-white rounded-3xl shadow-2xl p-6 space-y-5">
 
          {/* ✅ FIX: Account Type Selection */}
          <div>
            <p className="text-sm font-bold text-gray-700 mb-3">Choose Account Type *</p>
            <div className="space-y-3">
              {ACCOUNT_TYPES.map((acct) => {
                const isSelected = selectedType === acct.type;
                const colors = COLOR_MAP[acct.color];
                return (
                  <div
                    key={acct.type}
                    // ✅ FIX: onClick sets state directly with the type string
                    onClick={() => setSelectedType(acct.type)}
                    className={`border-2 rounded-2xl p-4 cursor-pointer transition-all duration-200
                      ${isSelected
                        ? `${colors.border} ${colors.bg} shadow-md`
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0
                        ${isSelected ? colors.icon : 'bg-gray-100'}`}>
                        {acct.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className={`font-bold text-lg ${isSelected ? colors.text : 'text-gray-800'}`}>
                            {acct.type} Account
                          </p>
                          {/* ✅ FIX: Radio circle shows selection clearly */}
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0
                            ${isSelected ? `${colors.border} ${colors.icon}` : 'border-gray-300'}`}>
                            {isSelected && <div className={`w-3 h-3 rounded-full ${colors.text.replace('text','bg')}`} />}
                          </div>
                        </div>
                        <p className="text-gray-500 text-sm mt-0.5">{acct.desc}</p>
                        {isSelected && (
                          <div className="flex gap-2 mt-2 flex-wrap">
                            {acct.benefits.map(b => (
                              <span key={b} className={`text-xs px-2 py-0.5 rounded-full font-medium
                                ${colors.icon} ${colors.text}`}>
                                ✓ {b}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
 
          {/* Initial Deposit */}
          <div>
            <p className="text-sm font-bold text-gray-700 mb-2">
              Initial Deposit *
              <span className="text-gray-400 font-normal ml-1">(Minimum ₹10,000)</span>
            </p>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-xl">₹</span>
              <input
                type="number"
                min="10000"
                step="500"
                placeholder="10,000"
                className={`w-full border-2 rounded-xl pl-10 pr-4 py-4 text-2xl font-bold
                  focus:outline-none transition-colors
                  ${depositNum > 0 && depositNum < 10000
                    ? 'border-red-400 focus:border-red-500 bg-red-50'
                    : depositNum >= 10000
                      ? 'border-green-400 focus:border-green-500 bg-green-50'
                      : 'border-gray-200 focus:border-blue-500'
                  }`}
                value={deposit}
                onChange={(e) => setDeposit(e.target.value)}
              />
            </div>
            {/* Live validation message */}
            {depositNum > 0 && depositNum < 10000 && (
              <p className="text-red-500 text-sm mt-1">
                ⚠ Minimum deposit is ₹10,000. You need ₹{(10000-depositNum).toLocaleString('en-IN')} more.
              </p>
            )}
            {depositNum >= 10000 && (
              <p className="text-green-600 text-sm mt-1">
                ✓ Opening balance will be ₹{depositNum.toLocaleString('en-IN')}
              </p>
            )}
            {/* Quick amount buttons */}
            <div className="flex gap-2 mt-3 flex-wrap">
              {[10000, 25000, 50000, 100000].map(amt => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setDeposit(String(amt))}
                  className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-xl text-sm font-semibold
                    hover:bg-blue-100 transition-colors border border-blue-200"
                >
                  ₹{amt.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>
 
          {/* Summary */}
          {selectedType && depositNum >= 10000 && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
              <p className="text-sm font-bold text-blue-800 mb-2">📋 Account Summary</p>
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Account Type</span>
                  <span className="font-semibold text-gray-800">{selectedType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Opening Balance</span>
                  <span className="font-bold text-green-600">₹{depositNum.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          )}
 
          {/* Submit Button */}
          <button
            onClick={handleCreate}
            disabled={!selectedType || depositNum < 10000 || loading}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-800 text-white py-4
              rounded-2xl font-bold text-lg hover:shadow-xl disabled:opacity-50
              disabled:cursor-not-allowed transition-all"
          >
            {loading
              ? '⏳ Creating Account...'
              : selectedType
                ? `Open ${selectedType} Account →`
                : 'Select an Account Type First'
            }
          </button>
 
          <p className="text-center text-gray-400 text-xs">
            Minimum balance ₹10,000 must be maintained at all times
          </p>
        </div>
      </div>
    </div>
  );
}

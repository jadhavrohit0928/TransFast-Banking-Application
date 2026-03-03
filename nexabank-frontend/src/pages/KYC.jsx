import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getKycStatus, verifyAadhaar, verifyPan } from '../api/kycApi';
import toast from 'react-hot-toast';
 
export default function KYC() {
  const [aadhaar, setAadhaar] = useState('');
  const [pan,     setPan]     = useState('');
  const [loading, setLoading] = useState('');
  const qc = useQueryClient();
 
  const { data: status } = useQuery({
    queryKey: ['kyc-status'],
    queryFn: () => getKycStatus().then(r => r.data?.data || {}),
  });
 
  const verify = async (type) => {
    setLoading(type);
    try {
      if (type==='aadhaar') {
        if (aadhaar.length!==12) return toast.error('Aadhaar must be 12 digits');
        await verifyAadhaar(aadhaar);
      } else {
        if (pan.length!==10) return toast.error('PAN must be 10 characters');
        await verifyPan(pan);
      }
      toast.success(`${type==='aadhaar'?'Aadhaar':'PAN'} verified! ✅`);
      qc.invalidateQueries({ queryKey:['kyc-status'] });
    } catch(e) { toast.error(e.response?.data?.message||'Verification failed'); }
    finally { setLoading(''); }
  };
 
  const statusBadge = (verified) => verified
    ? <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-semibold">✓ Verified</span>
    : <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-0.5 rounded-full font-semibold">Pending</span>;
 
  return (
    <div className="p-4 sm:p-6 max-w-xl mx-auto space-y-5">
 
      {/* KYC Status */}
      <div className={`rounded-2xl p-5 text-white ${status?.isKycComplete?'bg-green-600':'bg-gradient-to-r from-bank-blue to-bank-accent'}`}>
        <p className="text-sm opacity-80">KYC Status</p>
        <p className="text-2xl font-bold mt-1">{status?.isKycComplete ? '✅ Complete' : '⏳ Incomplete'}</p>
        <p className="text-sm opacity-80 mt-1">
          {status?.isKycComplete ? 'Your identity is fully verified.' : 'Complete both Aadhaar and PAN to unlock all features.'}
        </p>
      </div>
 
      {/* Aadhaar Section */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🪪</span>
            <div>
              <p className="font-bold text-gray-800">Aadhaar Verification</p>
              <p className="text-xs text-gray-400">12-digit Aadhaar number</p>
            </div>
          </div>
          {statusBadge(status?.isAadhaarVerified)}
        </div>
        {!status?.isAadhaarVerified && (
          <div className="flex gap-2">
            <input className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-bank-accent"
              placeholder="Enter 12-digit Aadhaar" maxLength={12}
              value={aadhaar} onChange={e=>setAadhaar(e.target.value.replace(/\D/g,''))} />
            <button onClick={()=>verify('aadhaar')} disabled={loading==='aadhaar'}
              className="bg-bank-accent text-white px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60">
              {loading==='aadhaar' ? '...' : 'Verify'}
            </button>
          </div>
        )}
      </div>
 
      {/* PAN Section */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📋</span>
            <div>
              <p className="font-bold text-gray-800">PAN Verification</p>
              <p className="text-xs text-gray-400">10-character PAN number</p>
            </div>
          </div>
          {statusBadge(status?.isPanVerified)}
        </div>
        {!status?.isPanVerified && (
          <div className="flex gap-2">
            <input className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-bank-accent"
              placeholder="ABCDE1234F" maxLength={10}
              value={pan} onChange={e=>setPan(e.target.value.toUpperCase())} />
            <button onClick={()=>verify('pan')} disabled={loading==='pan'}
              className="bg-bank-accent text-white px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60">
              {loading==='pan' ? '...' : 'Verify'}
            </button>
          </div>
        )}
      </div>
 
      <div className="bg-gray-50 rounded-xl p-4 text-xs text-gray-500 text-center">
        Your data is encrypted and stored securely. We do not share your KYC details.
      </div>
    </div>
  );
}

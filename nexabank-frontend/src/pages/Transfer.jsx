import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { transferFunds } from '../api/transactionApi';
import { getMyAccounts } from '../api/accountApi';
import { getBeneficiaries } from '../api/beneficiaryApi';
import { formatCurrency } from '../utils/formatCurrency';
import toast from 'react-hot-toast';
 
const TRANSFER_TYPES = [
  { value:'IMPS', label:'IMPS', desc:'Instant · 24x7 · Up to ₹5L' },
  { value:'NEFT', label:'NEFT', desc:'Batch · Mon-Sat · No limit' },
  { value:'RTGS', label:'RTGS', desc:'Real-time · ₹2L minimum' },
];
const QUICK = [500, 1000, 2000, 5000, 10000];
 
export default function Transfer() {
  const [step,     setStep]     = useState(1);
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState(null);
  const [form,     setForm]     = useState({
    toAccountNumber:'', amount:'', description:'', transferType:'IMPS'
  });
  const navigate   = useNavigate();
  const qc         = useQueryClient();
 
  const { data: accounts } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => getMyAccounts().then(r => r.data?.data || []),
  });
  const { data: beneficiaries=[] } = useQuery({
    queryKey: ['beneficiaries'],
    queryFn: () => getBeneficiaries().then(r => r.data?.data || []),
  });
  const account = accounts?.[0];
  const amtNum  = parseFloat(form.amount) || 0;
  const set     = (k,v) => setForm(f=>({...f,[k]:v}));
 
  const validate = () => {
    if (!form.toAccountNumber.trim()) { toast.error('Enter recipient account number'); return false; }
    if (amtNum<=0)  { toast.error('Enter valid amount'); return false; }
    if (amtNum>(account?.balance||0)) { toast.error('Insufficient funds'); return false; }
    if (form.transferType==='RTGS' && amtNum<200000) { toast.error('RTGS minimum is ₹2,00,000'); return false; }
    return true;
  };
 
  const handleConfirm = async () => {
    setLoading(true);
    try {
      const { data } = await transferFunds({
        toAccountNumber: form.toAccountNumber.trim(),
        amount: amtNum,
        description: form.description.trim() || 'Fund Transfer',
        transferType: form.transferType,
      });
      setResult(data.data || data);
      setStep(3);
      qc.invalidateQueries({ queryKey:['accounts'] });
      qc.invalidateQueries({ queryKey:['transactions'] });
      toast.success('Transfer successful! ✅');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transfer failed');
      setStep(1);
    } finally { setLoading(false); }
  };
 
  // ── STEP 3: Success ──
  if (step===3) return (
    <div className="p-6 flex items-center justify-center min-h-[60vh]">
      <div className="bg-white rounded-3xl shadow-xl p-8 text-center max-w-md w-full">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <span className="text-5xl">✅</span></div>
        <h2 className="text-2xl font-bold text-gray-800 mb-5">Transfer Successful!</h2>
        <div className="bg-gray-50 rounded-2xl p-5 space-y-3 text-left">
          {[['TXN ID', result?.transactionId, 'font-mono text-xs text-bank-accent'],
            ['Amount', formatCurrency(amtNum), 'font-bold text-red-600 text-lg'],
            ['To', form.toAccountNumber, 'font-mono text-xs'],
            ['Type', form.transferType, 'font-semibold'],
            ['Status','Completed','text-green-600 font-semibold']].map(([k,v,cls])=>(
            <div key={k} className="flex justify-between text-sm">
              <span className="text-gray-500">{k}</span>
              <span className={cls||''}>{v}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={()=>{setStep(1);setForm({toAccountNumber:'',amount:'',description:'',transferType:'IMPS'});}}
            className="flex-1 border border-gray-200 py-3 rounded-xl">New Transfer</button>
          <button onClick={()=>navigate('/dashboard')}
            className="flex-1 bg-gradient-to-r from-bank-blue to-bank-accent text-white py-3 rounded-xl font-semibold">Dashboard</button>
        </div>
      </div>
    </div>
  );
 
  // ── STEP 2: Confirm ──
  if (step===2) return (
    <div className="p-6 flex items-center justify-center min-h-[60vh]">
      <div className="bg-white rounded-3xl shadow-xl p-6 max-w-md w-full">
        <button onClick={()=>setStep(1)} className="text-gray-400 text-sm mb-5">← Back</button>
        <h2 className="text-xl font-bold text-gray-800 mb-5">Confirm Transfer</h2>
        <div className="bg-bank-light rounded-2xl p-5 mb-5 border border-blue-100 space-y-3">
          <p className="text-center text-gray-500 text-sm">You are sending</p>
          <p className="text-center text-4xl font-extrabold text-bank-blue">{formatCurrency(amtNum)}</p>
          {[['To Account',form.toAccountNumber,'font-mono text-xs'],
            ['Transfer Type',form.transferType,'font-semibold text-bank-accent'],
            ['Description',form.description||'Fund Transfer',''],
            ['Balance After',formatCurrency((account?.balance||0)-amtNum),'font-bold']].map(([k,v,cls])=>(
            <div key={k} className="flex justify-between bg-white rounded-xl px-4 py-2.5 text-sm">
              <span className="text-gray-500">{k}</span>
              <span className={`text-gray-800 ${cls}`}>{v}</span>
            </div>
          ))}
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-5 flex gap-2">
          <span>⚠️</span><p className="text-yellow-700 text-xs">Verify account number. Transfers cannot be reversed.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={()=>setStep(1)} className="flex-1 border border-gray-200 py-3 rounded-xl">Edit</button>
          <button onClick={handleConfirm} disabled={loading}
            className="flex-1 bg-gradient-to-r from-bank-blue to-bank-accent text-white py-3 rounded-xl font-bold disabled:opacity-60">
            {loading ? 'Processing...' : 'Confirm Transfer'}
          </button>
        </div>
      </div>
    </div>
  );
 
  // ── STEP 1: Form ──
  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto space-y-4">
 
      {/* Sender card */}
      <div className="bg-gradient-to-r from-bank-blue to-bank-accent rounded-2xl p-5 text-white">
        <p className="text-blue-200 text-sm">From</p>
        <p className="font-bold">{account?.accountNumber}</p>
        <p className="text-2xl font-extrabold mt-1">{formatCurrency(account?.balance||0)}</p>
      </div>
 
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-5">
 
        {/* Beneficiary quick-pick */}
        {beneficiaries.length>0 && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Quick Select Beneficiary</p>
            <div className="flex gap-2 flex-wrap">
              {beneficiaries.map(b=>(
                <button key={b.id} onClick={()=>set('toAccountNumber',b.accountNumber)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all
                    ${form.toAccountNumber===b.accountNumber
                      ?'bg-bank-accent text-white border-bank-accent'
                      :'bg-gray-50 text-gray-600 border-gray-200 hover:border-bank-accent'}`}>
                  {b.nickname||b.name}
                </button>
              ))}
            </div>
          </div>
        )}
 
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Recipient Account Number</label>
          <input placeholder="e.g. NXB-20260227123456"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 font-mono focus:outline-none focus:ring-2 focus:ring-bank-accent"
            value={form.toAccountNumber} onChange={e=>set('toAccountNumber',e.target.value)} />
        </div>
 
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Transfer Type</label>
          <div className="grid grid-cols-3 gap-2">
            {TRANSFER_TYPES.map(t=>(
              <div key={t.value} onClick={()=>set('transferType',t.value)}
                className={`border-2 rounded-xl p-3 cursor-pointer transition-all text-center
                  ${form.transferType===t.value?'border-bank-accent bg-bank-light':'border-gray-200 hover:border-gray-300'}`}>
                <p className={`font-bold text-sm ${form.transferType===t.value?'text-bank-accent':'text-gray-700'}`}>{t.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
 
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Amount (₹)</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-lg">₹</span>
            <input type="number" min="1" placeholder="0.00"
              className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-3 text-xl font-bold focus:outline-none focus:ring-2 focus:ring-bank-accent"
              value={form.amount} onChange={e=>set('amount',e.target.value)} />
          </div>
          <div className="flex gap-2 mt-2 flex-wrap">
            {QUICK.map(a=>(
              <button key={a} onClick={()=>set('amount',String(a))}
                className="text-xs bg-bank-light text-bank-accent rounded-lg px-3 py-1.5 font-medium hover:bg-bank-accent hover:text-white transition-colors">
                ₹{a.toLocaleString('en-IN')}
              </button>
            ))}
          </div>
        </div>
 
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Description <span className="text-gray-400 font-normal">(optional)</span></label>
          <input placeholder="e.g. Rent, Groceries, Bill"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-bank-accent"
            value={form.description} onChange={e=>set('description',e.target.value)} />
        </div>
 
        <button onClick={()=>validate()&&setStep(2)} disabled={!form.toAccountNumber||!form.amount}
          className="w-full bg-gradient-to-r from-bank-blue to-bank-accent text-white py-4 rounded-xl font-bold hover:shadow-lg disabled:opacity-50">
          Continue to Confirm →
        </button>
      </div>
    </div>
  );
}

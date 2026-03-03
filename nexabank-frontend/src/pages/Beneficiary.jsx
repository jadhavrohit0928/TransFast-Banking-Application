import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getBeneficiaries, addBeneficiary, deleteBeneficiary } from '../api/beneficiaryApi';
import toast from 'react-hot-toast';
 
export default function Beneficiary() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', accountNumber:'', bankName:'', ifscCode:'', nickname:'' });
  const qc = useQueryClient();
 
  const { data: beneficiaries=[], isLoading } = useQuery({
    queryKey: ['beneficiaries'],
    queryFn: () => getBeneficiaries().then(r => r.data?.data || []),
  });
 
  const addMut = useMutation({
    mutationFn: addBeneficiary,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey:['beneficiaries'] });
      toast.success('Beneficiary added!');
      setShowForm(false);
      setForm({ name:'', accountNumber:'', bankName:'', ifscCode:'', nickname:'' });
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed to add'),
  });
 
  const delMut = useMutation({
    mutationFn: deleteBeneficiary,
    onSuccess: () => { qc.invalidateQueries({ queryKey:['beneficiaries'] }); toast.success('Removed'); },
  });
 
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
 
  return (
    <div className="p-4 sm:p-6 space-y-5">
 
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Beneficiaries</h2>
          <p className="text-gray-500 text-sm">Manage your saved payees</p>
        </div>
        <button onClick={() => setShowForm(s=>!s)}
          className="bg-bank-accent text-white px-4 py-2 rounded-xl text-sm font-semibold">
          + Add New
        </button>
      </div>
 
      {/* Add form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <h3 className="font-bold text-gray-800">Add Beneficiary</h3>
          <div className="grid grid-cols-2 gap-3">
            {[['name','Full Name'],['nickname','Nickname (e.g. Mom)'],
              ['accountNumber','Account Number'],['bankName','Bank Name'],['ifscCode','IFSC Code']].map(([k,l])=>(
              <div key={k} className={k==='accountNumber'||k==='name'?'col-span-2':''}>
                <label className="block text-xs font-semibold text-gray-600 mb-1">{l}</label>
                <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-bank-accent"
                  value={form[k]} onChange={e=>set(k,e.target.value)} />
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={()=>setShowForm(false)} className="flex-1 border border-gray-200 py-2 rounded-xl text-sm">Cancel</button>
            <button onClick={()=>addMut.mutate(form)} disabled={addMut.isPending||!form.name||!form.accountNumber}
              className="flex-1 bg-bank-accent text-white py-2 rounded-xl text-sm font-semibold disabled:opacity-60">
              {addMut.isPending ? 'Adding...' : 'Add Beneficiary'}
            </button>
          </div>
        </div>
      )}
 
      {/* List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-gray-400">Loading...</div>
        ) : beneficiaries.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-4xl mb-3">👥</p>
            <p className="text-gray-600 font-medium">No beneficiaries added yet</p>
            <p className="text-gray-400 text-sm mt-1">Add a payee to transfer money quickly</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {beneficiaries.map(b => (
              <div key={b.id} className="flex items-center justify-between p-4 hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-bank-accent/10 flex items-center justify-center font-bold text-bank-accent">
                    {b.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{b.nickname || b.name}</p>
                    <p className="text-xs text-gray-400 font-mono">{b.accountNumber}</p>
                    <p className="text-xs text-gray-400">{b.bankName} · {b.ifscCode}</p>
                  </div>
                </div>
                <button onClick={()=>delMut.mutate(b.id)}
                  className="text-red-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50">
                  🗑️
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

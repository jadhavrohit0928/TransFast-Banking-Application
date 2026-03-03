import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
 
const BANKS = ['State Bank of India','HDFC Bank','ICICI Bank','Axis Bank',
               'Bank of Baroda','Punjab National Bank','Kotak Mahindra','Yes Bank',
               'IndusInd Bank','IDFC First Bank'];
 
export default function Register() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    firstName:'', lastName:'', email:'', phoneNumber:'',
    address:'', aadhaarNumber:'', selectedBank:'', profilePhotoUrl:'', password:''
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
 
  const set = (k,v) => setForm(f => ({...f, [k]:v}));
 
  const nextStep = () => {
    if (step===1 && (!form.firstName||!form.lastName||!form.email||!form.phoneNumber))
      return toast.error('Fill all fields');
    if (step===2 && (!form.address||!form.selectedBank))
      return toast.error('Fill address and select bank');
    setStep(s => s+1);
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password min 6 characters');
    setLoading(true);
    try {
      const result = await register(form);
      toast.success('Registration successful! 🎉');
      // If no account yet → go to create account page
      navigate(result?.hasAccount ? '/dashboard' : '/create-account');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };
 
  const steps = ['Personal Info','Address & Bank','Set Password'];
 
  return (
    <div className="min-h-screen bg-gradient-to-br from-bank-blue to-bank-accent flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-8">
 
        {/* Step indicator */}
        <div className="flex items-center justify-between mb-8">
          {steps.map((s,i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                ${step>i+1?'bg-green-500 text-white':step===i+1?'bg-bank-accent text-white':'bg-gray-100 text-gray-400'}`}>
                {step>i+1?'✓':i+1}
              </div>
              <span className={`text-xs hidden sm:block ${step===i+1?'text-bank-accent font-semibold':'text-gray-400'}`}>{s}</span>
              {i<2 && <div className={`flex-1 h-0.5 mx-1 ${step>i+1?'bg-green-400':'bg-gray-200'}`} />}
            </div>
          ))}
        </div>
 
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {steps[step-1]}
        </h2>
 
        {/* STEP 1 — Personal Info */}
        {step===1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[['firstName','First Name','John'],['lastName','Last Name','Doe']].map(([k,l,p])=>(
                <div key={k}><label className="field-label">{l}</label>
                  <input className="field-input" placeholder={p}
                    value={form[k]} onChange={e=>set(k,e.target.value)} /></div>
              ))}
            </div>
            <div><label className="field-label">Email</label>
              <input type="email" className="field-input" placeholder="john@example.com"
                value={form.email} onChange={e=>set('email',e.target.value)} /></div>
            <div><label className="field-label">Phone Number (with OTP verify)</label>
              <div className="flex gap-2">
                <input type="tel" className="field-input flex-1" placeholder="+91 98765 43210"
                  value={form.phoneNumber} onChange={e=>set('phoneNumber',e.target.value)} />
                <button type="button" className="px-3 py-2 bg-bank-light text-bank-accent rounded-xl text-sm font-medium border border-bank-accent">
                  Send OTP
                </button>
              </div>
            </div>
            <div><label className="field-label">Profile Photo URL (optional)</label>
              <input className="field-input" placeholder="https://..."
                value={form.profilePhotoUrl} onChange={e=>set('profilePhotoUrl',e.target.value)} /></div>
            <button onClick={nextStep}
              className="w-full bg-gradient-to-r from-bank-blue to-bank-accent text-white py-3 rounded-xl font-semibold">
              Next →
            </button>
          </div>
        )}
 
        {/* STEP 2 — Address, Bank, Aadhaar */}
        {step===2 && (
          <div className="space-y-4">
            <div><label className="field-label">Full Address</label>
              <textarea className="field-input h-20 resize-none" placeholder="House No, Street, City, State, PIN"
                value={form.address} onChange={e=>set('address',e.target.value)} /></div>
            <div><label className="field-label">Select Bank</label>
              <select className="field-input" value={form.selectedBank} onChange={e=>set('selectedBank',e.target.value)}>
                <option value="">— Choose your bank —</option>
                {BANKS.map(b=><option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div><label className="field-label">Aadhaar Number (12 digits)</label>
              <input className="field-input" placeholder="1234 5678 9012" maxLength={12}
                value={form.aadhaarNumber} onChange={e=>set('aadhaarNumber',e.target.value.replace(/\D/,''))} /></div>
            <div className="flex gap-3">
              <button onClick={()=>setStep(1)} className="flex-1 border border-gray-200 py-3 rounded-xl">← Back</button>
              <button onClick={nextStep}
                className="flex-1 bg-gradient-to-r from-bank-blue to-bank-accent text-white py-3 rounded-xl font-semibold">
                Next →
              </button>
            </div>
          </div>
        )}
 
        {/* STEP 3 — Password */}
        {step===3 && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><label className="field-label">Create Password</label>
              <input type="password" className="field-input" placeholder="Min 6 characters"
                value={form.password} onChange={e=>set('password',e.target.value)} /></div>
            <div className="bg-blue-50 rounded-xl p-3 text-sm text-blue-700">
              <p className="font-semibold mb-1">📋 Review your details:</p>
              <p>Name: {form.firstName} {form.lastName}</p>
              <p>Bank: {form.selectedBank||'Not selected'}</p>
              <p>Phone: {form.phoneNumber}</p>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={()=>setStep(2)} className="flex-1 border border-gray-200 py-3 rounded-xl">← Back</button>
              <button type="submit" disabled={loading}
                className="flex-1 bg-gradient-to-r from-bank-blue to-bank-accent text-white py-3 rounded-xl font-semibold disabled:opacity-60">
                {loading ? 'Creating...' : 'Create Account →'}
              </button>
            </div>
          </form>
        )}
 
        <p className="text-center text-gray-500 text-sm mt-6">
          Already registered? <Link to="/login" className="text-bank-accent font-semibold">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

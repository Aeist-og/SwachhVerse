import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, User, MapPin, ArrowRight, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';
import { PrimaryButton } from '../common/Buttons';
import { FormField, Dropdown } from '../common/FormControls';

export const AuthViews: React.FC = () => {
  const { login, register, switchRole } = useApp();
  const [view, setView] = useState<'splash' | 'login' | 'register' | 'forgot'>('splash');
  
  // Form State
  const [email, setEmail] = useState('aarav.sharma@example.com');
  const [password, setPassword] = useState('swachh2026');
  const [selectedRole, setSelectedRole] = useState<Role>('citizen');
  const [name, setName] = useState('');
  const [ward, setWard] = useState('Ward 14 - Indiranagar');
  
  // Feedback
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    if (!password) {
      setError('Please enter your password');
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password, selectedRole);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!name.trim()) {
      setError('Please enter your full name');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      await register({ name, email, password, role: selectedRole, ward });
      setSuccessMsg('Account created! Logging you in...');
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSuccessMsg(`Password reset link sent to ${email}`);
    }, 600);
  };

  if (view === 'splash') {
    return (
      <div className="min-h-screen bg-[#176B4D] text-white flex flex-col justify-between p-6 select-none max-w-lg mx-auto">
        {/* Top Header */}
        <div className="pt-8 text-center">
          <div className="w-16 h-16 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center mx-auto mb-4 shadow-xl">
            <ShieldCheck className="w-10 h-10 text-emerald-300" />
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-800/80 text-emerald-200 text-xs font-semibold tracking-wider uppercase border border-emerald-600/50">
            Urban Sanitation Network
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight mt-3 text-white">
            Swachh<span className="text-[#E8A93A]">Verse</span>
          </h1>
          <p className="text-sm text-emerald-100 max-w-xs mx-auto mt-2 leading-relaxed">
            Neighborhood waste tracking & community cleanliness app.
          </p>
        </div>

        {/* Demo Persona Quick Login Cards */}
        <div className="space-y-3 my-6">
          <p className="text-xs font-semibold text-emerald-200 text-center uppercase tracking-wider">
            Choose Your Role to Start
          </p>

          <div className="grid grid-cols-1 gap-2.5 max-w-sm mx-auto">
            {[
              { role: 'citizen', title: 'Citizen', desc: 'Report waste dumps & earn rewards', icon: '🌱' },
              { role: 'worker', title: 'Field Worker', desc: 'Clear waste & complete tasks', icon: '🚛' },
              { role: 'supervisor', title: 'Supervisor', desc: 'Verify reports & assign workers', icon: '📋' },
              { role: 'processing', title: 'Processing Operator', desc: 'Recycle waste & track yield', icon: '♻️' },
              { role: 'admin', title: 'Municipal Admin', desc: 'City ward performance dashboard', icon: '🏛️' },
            ].map((p) => (
              <button
                key={p.role}
                onClick={() => switchRole(p.role as Role)}
                className="bg-white/10 hover:bg-white/20 active:bg-white/30 border border-white/20 p-3 rounded-2xl flex items-center gap-3 text-left transition-all"
              >
                <span className="text-2xl">{p.icon}</span>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-white capitalize">{p.title}</h4>
                  <p className="text-[11px] text-emerald-100 truncate">{p.desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-300 shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Custom Sign In Button */}
        <div className="space-y-2 max-w-sm mx-auto w-full pb-4">
          <PrimaryButton
            variant="accent"
            fullWidth
            onClick={() => setView('login')}
            icon={<Sparkles className="w-4 h-4" />}
          >
            Custom Sign In / Register
          </PrimaryButton>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col justify-center p-4">
      <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-200 max-w-sm mx-auto w-full">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#176B4D] text-white flex items-center justify-center mx-auto mb-2 shadow-md">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-[#17211D]">
            {view === 'login' ? 'Welcome Back' : view === 'register' ? 'Create Account' : 'Reset Password'}
          </h2>
          <p className="text-xs text-[#66736C] mt-1">
            {view === 'login' 
              ? 'Sign in to access your sanitation portal' 
              : view === 'register' 
              ? 'Join your neighborhood sanitation network'
              : 'Enter your email to receive a password reset link'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-2xl bg-red-50 text-[#C94A4A] text-xs font-semibold border border-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-2xl bg-emerald-50 text-[#176B4D] text-xs font-semibold border border-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#2E8B57]" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={view === 'login' ? handleLogin : view === 'register' ? handleRegister : handleResetPassword} className="space-y-4">
          {view === 'register' && (
            <FormField
              label="Full Name"
              type="text"
              placeholder="e.g. Aarav Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <FormField
            label="Email Address"
            type="email"
            placeholder="name@domain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {view !== 'forgot' && (
            <FormField
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          )}

          <Dropdown
            label="Account Role"
            value={selectedRole}
            onChange={(val) => setSelectedRole(val as Role)}
            options={[
              { value: 'citizen', label: 'Citizen (Report & Rewards)' },
              { value: 'worker', label: 'Field Worker (Sanitation Duty)' },
              { value: 'supervisor', label: 'Supervisor (Ward Verification)' },
              { value: 'processing', label: 'Processing / MRF Operator' },
              { value: 'admin', label: 'Admin / Municipal Authority' },
            ]}
          />

          {view === 'register' && (
            <Dropdown
              label="Municipal Ward"
              value={ward}
              onChange={setWard}
              options={[
                { value: 'Ward 14 - Indiranagar', label: 'Ward 14 - Indiranagar' },
                { value: 'Ward 22 - Koramangala', label: 'Ward 22 - Koramangala' },
                { value: 'Ward 08 - Malleshwaram', label: 'Ward 08 - Malleshwaram' },
              ]}
            />
          )}

          <PrimaryButton type="submit" fullWidth size="lg" isLoading={isLoading}>
            {view === 'login' ? 'Sign In' : view === 'register' ? 'Register Account' : 'Send Reset Link'}
          </PrimaryButton>
        </form>

        <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs font-semibold">
          {view === 'login' ? (
            <>
              <button onClick={() => { setError(''); setSuccessMsg(''); setView('forgot'); }} className="text-[#176B4D] hover:underline">
                Forgot password?
              </button>
              <button onClick={() => { setError(''); setSuccessMsg(''); setView('register'); }} className="text-[#248F82] hover:underline">
                New User? Register
              </button>
            </>
          ) : (
            <button onClick={() => { setError(''); setSuccessMsg(''); setView('login'); }} className="text-[#176B4D] hover:underline mx-auto">
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

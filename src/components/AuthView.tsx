import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import type { StudentUser } from '../../shared/types.ts';
import { api, ApiError, setAuthToken } from '../lib/api.ts';

interface AuthViewProps {
  onAuthenticated: (user: StudentUser) => void;
}

export function AuthView({ onAuthenticated }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid college or personal email address.');
      return;
    }

    if (mode === 'register') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    } else if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const response =
        mode === 'register'
          ? await api.register({ fullName: fullName.trim(), email: trimmedEmail, password })
          : await api.login({ email: trimmedEmail, password });
      setAuthToken(response.token);
      onAuthenticated(response.user);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to complete sign-in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] flex flex-col lg:flex-row">
      {/* Editorial left visual panel */}
      <div className="relative lg:w-[50%] hero-gradient text-white overflow-hidden flex flex-col justify-between p-8 sm:p-12 lg:p-16">
        {!imageFailed && (
          <img
            src="/src/assets/images/skillnova_auth_studio_1798608846000.jpg"
            alt="Modern student desk with laptop and study notebook"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-luminosity"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#070E24] via-[#0B1536]/80 to-[#1E1B4B]/70"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <div className="text-2xl font-bold tracking-tight">
            Skill<span className="text-violet-300">Nova</span>
          </div>
          <p className="mt-1 text-sm text-slate-300">Online Skill Assessment Platform</p>
        </div>

        <div className="relative z-10 my-10 lg:my-0 max-w-lg">
          <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.15] tracking-tight text-balance">
            Measure real engineering and placement readiness.
          </h1>
          <p className="mt-4 text-base text-slate-200 leading-relaxed">
            Practice across nine college skill tracks, solve coding problems in C, C++, Java, and Python, and review personalized study plans powered by server-side Gemini analysis.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-slate-100">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-violet-300 shrink-0 mt-0.5" aria-hidden="true" />
              <span>10-question timed MCQ assessments with server-side score verification</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-violet-300 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Multi-language coding challenges verified safely against hidden test cases</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-violet-300 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Private student history with factual AI performance reports</span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 text-xs text-slate-300">
          C · C++ · Java · Python · DSA · DBMS &amp; SQL · Aptitude · Logic · English
        </div>
      </div>

      {/* Auth form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#0B1536] tracking-tight">
              {mode === 'login' ? 'Sign in to SkillNova' : 'Create your student account'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              {mode === 'login'
                ? 'Access your personal dashboard, assessments, and AI reports.'
                : 'Register with your name and email to track progress across assessments.'}
            </p>
          </div>

          {/* Interactive segmented mode toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mb-6" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`py-2 text-sm font-medium rounded-md transition-colors ${
                mode === 'login'
                  ? 'bg-white text-[#0B1536] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1536]'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => switchMode('register')}
              className={`py-2 text-sm font-medium rounded-md transition-colors ${
                mode === 'register'
                  ? 'bg-white text-[#0B1536] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1536]'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-fullname" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Full name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="auth-fullname"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-[#0B1536] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/30 focus:border-[#6D28D9]"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@college.edu"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-[#0B1536] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/30 focus:border-[#6D28D9]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
                  className="w-full pl-10 pr-10 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-[#0B1536] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/30 focus:border-[#6D28D9]"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-confirm-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-[#0B1536] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/30 focus:border-[#6D28D9]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:bg-slate-400 text-white text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
            >
              {submitting
                ? mode === 'register'
                  ? 'Creating account...'
                  : 'Signing in...'
                : mode === 'register'
                  ? 'Create Account'
                  : 'Sign In'}
              {!submitting && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
            </button>
          </form>

          <p className="mt-6 text-xs text-slate-500 text-center leading-relaxed">
            Passwords are hashed with salted scrypt on the server. Each student account accesses only its own private assessment history.
          </p>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FaEye, FaEyeSlash, FaSpinner, FaArrowLeft, FaCheck } from 'react-icons/fa';

const API_BASE = import.meta.env.VITE_API_URL || 'https://creationity-backend.onrender.com/api';

const Signin = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState(1); // 1: signup form, 2: OTP verification
  const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [verifyEmail, setVerifyEmail] = useState('');

  // If redirected from login needing verification
  useEffect(() => {
    const emailParam = searchParams.get('verify');
    if (emailParam) {
      setVerifyEmail(emailParam);
      setStep(2);
    }
  }, [searchParams]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      setError('Username can only contain letters, numbers, and underscores');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await signup(formData.username, formData.email, formData.password);

      if (result?.requiresVerification) {
        setVerifyEmail(result.email || formData.email);
        setStep(2);
        setCountdown(60);
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err?.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_BASE}/auth/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: verifyEmail, otp }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Verification failed');
      }

      // Store token and navigate
      if (data.token) {
        localStorage.setItem('authToken', data.token);
      }
      navigate('/');
      window.location.reload();
    } catch (err) {
      setError(err.message || 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) return;
    setError('');

    try {
      const res = await fetch(`${API_BASE}/auth/resend-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: verifyEmail }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setCountdown(60);
    } catch (err) {
      setError(err.message || 'Failed to resend code');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative py-8">
      <div className="aurora-bg" />

      {/* Floating orbs */}
      <div className="absolute top-20 left-20 w-64 h-64 bg-pink-600/10 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-20 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">C</span>
            </div>
          </Link>

          {/* Step Indicator */}
          <div className="flex items-center justify-center space-x-3 mb-6">
            <div className={`flex items-center space-x-2 ${step >= 1 ? 'text-white' : 'text-white/30'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step > 1 ? 'bg-green-500' : step === 1 ? 'bg-gradient-to-r from-purple-600 to-pink-500' : 'bg-white/10'
                }`}>
                {step > 1 ? <FaCheck className="text-xs" /> : '1'}
              </div>
              <span className="text-sm font-medium hidden sm:block">Details</span>
            </div>
            <div className={`w-8 h-px ${step >= 2 ? 'bg-purple-500' : 'bg-white/10'}`} />
            <div className={`flex items-center space-x-2 ${step >= 2 ? 'text-white' : 'text-white/30'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step === 2 ? 'bg-gradient-to-r from-purple-600 to-pink-500' : 'bg-white/10'
                }`}>
                2
              </div>
              <span className="text-sm font-medium hidden sm:block">Verify</span>
            </div>
          </div>

          <h1 className="text-3xl font-bold text-white font-['Poppins'] mb-2">
            {step === 1 ? 'Create Account' : 'Verify Email'}
          </h1>
          <p className="text-white/40">
            {step === 1 ? 'Start your creative journey' : `We sent a code to ${verifyEmail}`}
          </p>
        </div>

        {/* Form Card */}
        <div className="glass-card-static p-8">
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20"
            >
              <p className="text-sm text-red-400">{error}</p>
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.form
                key="signup"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleSignup}
                className="space-y-5"
              >
                <div>
                  <label className="block text-sm font-medium text-white/60 mb-2">Username</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="creativemind"
                    className="input-dark"
                    required
                    minLength={3}
                    autoComplete="username"
                  />
                  <p className="text-xs text-white/30 mt-1">Letters, numbers & underscores only</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/60 mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="input-dark"
                    required
                    autoComplete="email"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/60 mb-2">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="input-dark pr-12"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                    >
                      {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                    </button>
                  </div>
                  <p className="text-xs text-white/30 mt-1">Min 6 chars, with uppercase, lowercase & number</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/60 mb-2">Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="input-dark"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full py-3.5 text-base disabled:opacity-50"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <FaSpinner className="animate-spin mr-2" />
                      Creating account...
                    </span>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </motion.form>
            ) : (
              <motion.form
                key="verify"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleVerifyOTP}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 flex items-center justify-center">
                    <span className="text-3xl">📧</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/60 mb-2 text-center">Enter 6-digit verification code</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
                    placeholder="000000"
                    className="input-dark text-center text-2xl tracking-[0.5em] font-mono"
                    maxLength={6}
                    required
                    autoFocus
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="btn-primary w-full py-3.5 text-base disabled:opacity-50"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <FaSpinner className="animate-spin mr-2" />
                      Verifying...
                    </span>
                  ) : (
                    'Verify Email'
                  )}
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={countdown > 0}
                    className="text-sm text-purple-400 hover:text-purple-300 disabled:text-white/30 disabled:cursor-not-allowed transition-colors"
                  >
                    {countdown > 0 ? `Resend code in ${countdown}s` : 'Resend verification code'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => { setStep(1); setError(''); }}
                  className="w-full flex items-center justify-center text-sm text-white/40 hover:text-white/60 transition-colors"
                >
                  <FaArrowLeft className="mr-2 text-xs" />
                  Back to signup
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {step === 1 && (
            <div className="mt-6 text-center">
              <p className="text-sm text-white/40">
                Already have an account?{' '}
                <Link to="/Login" className="text-purple-400 hover:text-purple-300 font-medium transition-colors">
                  Sign In
                </Link>
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Signin;
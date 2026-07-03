import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { login, reset } from '../redux/authSlice';
import { Mail, Lock, KeyRound, Loader2, AlertCircle } from 'lucide-react';

export default function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const { email, password } = formData;
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, isLoading, isError, message } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (user) {
      if (['Admin', 'Manager', 'Receptionist'].includes(user.role)) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }

    return () => {
      dispatch(reset());
    };
  }, [user, navigate, dispatch]);

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    dispatch(login({ email, password }));
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full glassmorphic rounded-2xl p-8 border border-obsidian-border shadow-2xl relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-gold/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-gold/5 rounded-full blur-3xl" />

        <div className="text-center mb-8 relative z-10">
          <div className="bg-goldmorphic border border-gold/30 h-12 w-12 rounded-xl flex items-center justify-center mx-auto mb-4">
            <KeyRound className="h-6 w-6 text-gold" />
          </div>
          <h2 className="font-playfair text-2xl font-bold text-ivory mb-2">Welcome Back</h2>
          <p className="text-xs text-ivory-muted tracking-wide">
            Access your premium dining reservations & tables
          </p>
        </div>

        {isError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-xs px-4 py-3 rounded-lg flex items-center gap-2 mb-6">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{message || 'Invalid email or password'}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-5 relative z-10">
          <div>
            <label className="block text-xs uppercase tracking-wider text-ivory-muted mb-2 font-medium">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-ivory-muted" />
              <input
                type="email"
                name="email"
                value={email}
                onChange={onChange}
                required
                className="w-full bg-obsidian-light border border-obsidian-border rounded-lg pl-10 pr-4 py-3 text-sm text-ivory placeholder-ivory-muted focus:outline-none focus:border-gold/50 transition-colors"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs uppercase tracking-wider text-ivory-muted font-medium">
                Password
              </label>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-ivory-muted" />
              <input
                type="password"
                name="password"
                value={password}
                onChange={onChange}
                required
                className="w-full bg-obsidian-light border border-obsidian-border rounded-lg pl-10 pr-4 py-3 text-sm text-ivory placeholder-ivory-muted focus:outline-none focus:border-gold/50 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-gold-gradient w-full py-3.5 rounded-lg flex items-center justify-center gap-2 text-xs tracking-wider uppercase font-bold cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-ivory-muted mt-6 relative z-10">
          New to DineEase?{' '}
          <Link to="/register" className="text-gold hover:underline font-medium">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}

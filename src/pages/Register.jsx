import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { register, reset } from '../redux/authSlice';
import { User, Mail, Lock, Phone, UserCheck, Loader2, AlertCircle } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'Customer',
  });

  const { name, email, password, phone, role } = formData;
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
    dispatch(register({ name, email, password, phone, role }));
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full glassmorphic rounded-2xl p-8 border border-obsidian-border shadow-2xl relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-gold/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-gold/5 rounded-full blur-3xl" />

        <div className="text-center mb-6 relative z-10">
          <div className="bg-goldmorphic border border-gold/30 h-12 w-12 rounded-xl flex items-center justify-center mx-auto mb-3">
            <UserCheck className="h-6 w-6 text-gold" />
          </div>
          <h2 className="font-playfair text-2xl font-bold text-ivory mb-1">Create Account</h2>
          <p className="text-xs text-ivory-muted tracking-wide">
            Register to lock your premium dining tables instantly
          </p>
        </div>

        {isError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-xs px-4 py-3 rounded-lg flex items-center gap-2 mb-4">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{message || 'Registration failed. Try again.'}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4 relative z-10">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-ivory-muted mb-1.5 font-medium">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ivory-muted" />
              <input
                type="text"
                name="name"
                value={name}
                onChange={onChange}
                required
                className="w-full bg-obsidian-light border border-obsidian-border rounded-lg pl-10 pr-4 py-2.5 text-xs text-ivory placeholder-ivory-muted focus:outline-none focus:border-gold/50 transition-colors"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-ivory-muted mb-1.5 font-medium">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ivory-muted" />
              <input
                type="email"
                name="email"
                value={email}
                onChange={onChange}
                required
                className="w-full bg-obsidian-light border border-obsidian-border rounded-lg pl-10 pr-4 py-2.5 text-xs text-ivory placeholder-ivory-muted focus:outline-none focus:border-gold/50 transition-colors"
                placeholder="johndoe@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-ivory-muted mb-1.5 font-medium">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ivory-muted" />
                <input
                  type="tel"
                  name="phone"
                  value={phone}
                  onChange={onChange}
                  required
                  className="w-full bg-obsidian-light border border-obsidian-border rounded-lg pl-10 pr-4 py-2.5 text-xs text-ivory placeholder-ivory-muted focus:outline-none focus:border-gold/50 transition-colors"
                  placeholder="+9199999999"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-ivory-muted mb-1.5 font-medium">
                User Role
              </label>
              <select
                name="role"
                value={role}
                onChange={onChange}
                className="w-full bg-obsidian-light border border-obsidian-border rounded-lg px-3 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold/50 transition-colors"
              >
                <option value="Customer">Customer</option>
                <option value="Receptionist">Receptionist</option>
                <option value="Manager">Manager</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-ivory-muted mb-1.5 font-medium">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ivory-muted" />
              <input
                type="password"
                name="password"
                value={password}
                onChange={onChange}
                required
                className="w-full bg-obsidian-light border border-obsidian-border rounded-lg pl-10 pr-4 py-2.5 text-xs text-ivory placeholder-ivory-muted focus:outline-none focus:border-gold/50 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-gold-gradient w-full py-3 rounded-lg flex items-center justify-center gap-2 text-xs tracking-wider uppercase font-bold cursor-pointer disabled:opacity-50 mt-2"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-ivory-muted mt-5 relative z-10">
          Already have an account?{' '}
          <Link to="/login" className="text-gold hover:underline font-medium">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

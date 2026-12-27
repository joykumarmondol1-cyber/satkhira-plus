import React, { useState } from 'react';
import { ArrowLeft, Mail, Lock, Phone, User, Droplets, Loader2 } from 'lucide-react';
import { supabase } from './supabaseClient';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export default function SignUp({ onBack, onSuccess }) {
  const [form, setForm] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    phone: '',
    email: '',
    password: '',
    blood_group: 'O+',
  });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // ইমেইল ও পাসওয়ার্ড দিয়ে সাইন আপ
  const handleSignUp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!form.first_name.trim() || !form.last_name.trim() || !form.email.trim() || !form.password) {
      setErrorMsg('দয়া করে প্রয়োজনীয় (*) ঘরগুলো পূরণ করুন।');
      return;
    }

    if (form.password.length < 6) {
      setErrorMsg('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }

    setLoading(true);

    // ১. Supabase Auth-এ অ্যাকাউন্ট তৈরি (একই ইমেইল হলে এরর দেবে)
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: form.email.trim().toLowerCase(),
      password: form.password,
      options: {
        data: {
          first_name: form.first_name.trim(),
          middle_name: form.middle_name.trim(),
          last_name: form.last_name.trim(),
          phone: form.phone.trim(),
          blood_group: form.blood_group,
        },
      },
    });

    if (authError) {
      setLoading(false);
      if (authError.message.toLowerCase().includes('already registered')) {
        setErrorMsg('এই ইমেইল দিয়ে আগেই একটি অ্যাকাউন্ট খোলা আছে! অন্য ইমেইল ব্যবহার করুন।');
      } else {
        setErrorMsg('এরর: ' + authError.message);
      }
      return;
    }

    // ২. profiles টেবিলে তথ্য সেভ করা
    if (authData?.user) {
      const { error: profileError } = await supabase.from('profiles').insert([
        {
          id: authData.user.id,
          first_name: form.first_name.trim(),
          middle_name: form.middle_name.trim() || null,
          last_name: form.last_name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim().toLowerCase(),
          blood_group: form.blood_group,
        },
      ]);

      if (profileError) {
        setLoading(false);
        if (profileError.message.toLowerCase().includes('duplicate')) {
          setErrorMsg('এই ইমেইলটি আগেই ব্যবহার করা হয়েছে।');
        } else {
          setErrorMsg('প্রোফাইল সেভ হয়নি: ' + profileError.message);
        }
        return;
      }
    }

    setLoading(false);
    setSuccessMsg('অভিনন্দন! আপনার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।');
    if (onSuccess) {
      setTimeout(() => onSuccess(), 1200);
    }
  };

  // Google দিয়ে লগইন / সাইন আপ
  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setGoogleLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) {
      setGoogleLoading(false);
      setErrorMsg('গুগল লগইনে সমস্যা হয়েছে: ' + error.message);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
      {onBack && (
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-emerald-700"
        >
          <ArrowLeft className="w-4 h-4" /> হোম পেজে ফিরে যান
        </button>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        {/* লোগো ও সাতক্ষীরা প্লাস পরিচিতি মেসেজ */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-700 text-white font-bold text-2xl flex items-center justify-center shadow-sm mb-3">
            স+
          </div>
          <h2 className="text-xl font-bold text-gray-800">সাতক্ষীরা প্লাস+</h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            সাতক্ষীরার সকল জরুরি সেবা, রক্তদান ও তথ্য এক জায়গায় পেতে এখনই আপনার অ্যাকাউন্ট তৈরি করুন।
          </p>
        </div>

        {/* এরর ও সাকসেস মেসেজ */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs sm:text-sm font-medium border border-rose-200">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs sm:text-sm font-medium border border-emerald-200">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSignUp} className="space-y-3.5">
          {/* নামের ৩টি অংশ: First, Middle, Last */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> আপনার পুরো নাম *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                required
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                placeholder="First Name *"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 placeholder-gray-400 text-sm focus:outline-none focus:border-emerald-600"
              />
              <input
                type="text"
                value={form.middle_name}
                onChange={(e) => setForm({ ...form, middle_name: e.target.value })}
                placeholder="Middle (ঐচ্ছিক)"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 placeholder-gray-400 text-sm focus:outline-none focus:border-emerald-600"
              />
              <input
                type="text"
                required
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                placeholder="Last Name *"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 placeholder-gray-400 text-sm focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {/* ফোন নম্বর */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" /> ফোন নম্বর *
            </label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="01XXXXXXXXX"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 placeholder-gray-400 text-sm focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* ইমেইল (Required ও Unique) */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" /> ইমেইল অ্যাড্রেস *
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="example@gmail.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 placeholder-gray-400 text-sm focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* পাসওয়ার্ড */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" /> পাসওয়ার্ড *
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="কমপক্ষে ৬ অক্ষর"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 placeholder-gray-400 text-sm focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* রক্তের গ্রুপ */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-rose-600" /> আপনার রক্তের গ্রুপ *
            </label>
            <select
              required
              value={form.blood_group}
              onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 text-sm focus:outline-none focus:border-emerald-600"
            >
              {BLOOD_GROUPS.map((grp) => (
                <option key={grp} value={grp}>{grp}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2 mt-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? 'অ্যাকাউন্ট তৈরি হচ্ছে...' : 'অ্যাকাউন্ট তৈরি করুন'}
          </button>
        </form>

        {/* বিভাজক */}
        <div className="flex items-center gap-3 my-5">
          <div className="h-px bg-gray-200 flex-1" />
          <span className="text-xs text-gray-400 font-medium">অথবা</span>
          <div className="h-px bg-gray-200 flex-1" />
        </div>

        {/* গুগল লগইন বাটন */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleLoading}
          className="w-full flex items-center justify-center gap-2.5 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-semibold py-2.5 rounded-xl text-sm transition disabled:opacity-60"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          {googleLoading ? 'কানেক্ট হচ্ছে...' : 'Google দিয়ে লগইন করুন'}
        </button>
      </div>
    </div>
  );
}

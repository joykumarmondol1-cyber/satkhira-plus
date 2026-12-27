import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  Droplets,
  LogOut,
  ShieldCheck,
  Loader2,
  CreditCard,
  Activity,
  Settings,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { supabase } from './supabaseClient';

export default function UserProfile({ onBack }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');
  const [errorMsg, setErrorMsg] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const {
          data: { user },
          error: userError
        } = await supabase.auth.getUser();

        if (userError || !user) {
          setErrorMsg('প্রোফাইল দেখতে অনুগ্রহ করে আবার লগইন করুন।');
          return;
        }

        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error) {
          setProfile({
            first_name: user.user_metadata?.first_name || '',
            middle_name: user.user_metadata?.middle_name || '',
            last_name: user.user_metadata?.last_name || '',
            email: user.email,
            phone: user.user_metadata?.phone || 'দেওয়া হয়নি',
            blood_group: user.user_metadata?.blood_group || 'অজানা'
          });
        } else {
          setProfile(data);
        }
      } catch (err) {
        setErrorMsg('প্রোফাইল লোড করতে সমস্যা হয়েছে।');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    setLoggingOut(false);
    if (onBack) onBack();
  };

  const fullName = profile
    ? [profile.first_name, profile.middle_name, profile.last_name]
        .filter(Boolean)
        .join(' ') || 'সাতক্ষীরা প্লাস ব্যবহারকারী'
    : '';

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-emerald-800">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="text-sm font-medium">প্রোফাইল লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-6">
      {onBack && (
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-800 hover:text-emerald-600 mb-4 transition"
        >
          <ArrowLeft className="w-4 h-4" /> হোম পেজে ফিরে যান
        </button>
      )}

      {errorMsg && (
        <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-5">
        <div className="bg-[#064E3B] px-6 py-8 text-center text-white relative">
          <img
            src="/logo.jpeg"
            alt="সাতক্ষীরা প্লাস"
            className="w-16 h-16 mx-auto rounded-2xl object-cover border-2 border-white/30 shadow-md mb-3"
          />
          <h2 className="text-xl font-bold">{fullName}</h2>
          <p className="text-emerald-200 text-sm mt-0.5">{profile?.email}</p>

          <div className="mt-3 inline-flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full text-xs font-medium">
            <Droplets className="w-3.5 h-3.5 text-red-300" />
            রক্তের গ্রুপ: {profile?.blood_group || 'অজানা'}
          </div>
        </div>

        <div className="flex border-b border-gray-100 overflow-x-auto">
          {[
            { id: 'info', label: 'তথ্য', icon: User },
            { id: 'card', label: 'ডিজিটাল কার্ড', icon: CreditCard },
            { id: 'activity', label: 'কার্যক্রম', icon: Activity },
            { id: 'security', label: 'সেটিংস', icon: Settings }
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            const tabClass = isActive
              ? 'flex-1 min-w-[90px] py-3 px-2 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 border-b-2 transition border-emerald-700 text-emerald-800 bg-emerald-50/40'
              : 'flex-1 min-w-[90px] py-3 px-2 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 border-b-2 transition border-transparent text-gray-500 hover:text-gray-700';

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={tabClass}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activeTab === 'info' && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50 border border-gray-100">
                <User className="w-5 h-5 text-emerald-700 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">পুরো নাম</p>
                  <p className="text-sm font-semibold text-gray-800">{fullName}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50 border border-gray-100">
                <Phone className="w-5 h-5 text-emerald-700 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">ফোন নম্বর</p>
                  <p className="text-sm font-semibold text-gray-800">
                    {profile?.phone || 'দেওয়া হয়নি'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50 border border-gray-100">
                <Mail className="w-5 h-5 text-emerald-700 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">ইমেইল অ্যাড্রেস</p>
                  <p className="text-sm font-semibold text-gray-800">{profile?.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-red-50/60 border border-red-100">
                <Droplets className="w-5 h-5 text-red-600 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">রক্তের গ্রুপ</p>
                  <p className="text-sm font-bold text-red-700">
                    {profile?.blood_group || 'অজানা'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'card' && (
            <div className="bg-gradient-to-br from-[#064E3B] to-emerald-700 text-white rounded-2xl p-6 shadow-md">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-lg">সাতক্ষীরা প্লাস+</h3>
                  <p className="text-emerald-200 text-xs">ডিজিটাল রক্তদাতা কার্ড</p>
                </div>
                <span className="w-12 h-12 rounded-xl bg-red-600 font-bold text-lg flex items-center justify-center shadow">
                  {profile?.blood_group || '?'}
                </span>
              </div>
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-base">{fullName}</p>
                <p className="text-emerald-100">{profile?.phone || 'ফোন নম্বর নেই'}</p>
                <p className="text-emerald-200 text-xs pt-2 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> ভেরিফায়েড সদস্য
                </p>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="text-center py-8 text-gray-500 text-sm">
              <Activity className="w-8 h-8 mx-auto text-gray-300 mb-2" />
              আপনার সাম্প্রতিক কোনো কার্যক্রম এখনো নেই।
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-800 text-sm">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <span>আপনার অ্যাকাউন্টটি Supabase Auth দ্বারা সুরক্ষিত।</span>
              </div>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                {loggingOut ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogOut className="w-4 h-4" />
                )}
                লগ আউট করুন
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Droplets, PhoneCall, MapPin, PlusCircle, Users, Building2 } from 'lucide-react';
import { supabase } from './supabaseClient';

const BLOOD_GROUPS = ['সবগুলো', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const UPAZILAS = ['সাতক্ষীরা সদর', 'কালীগঞ্জ', 'শ্যামনগর', 'তালা', 'কলারোয়া', 'আশাশুনি', 'দেবহাটা'];

const BLOOD_BANKS = [
  { name: 'বাংলাদেশ রেড ক্রিসেন্ট সোসাইটি (সাতক্ষীরা ইউনিট)', location: 'সাতক্ষীরা সদর', phone: '0471-62411' },
  { name: 'সন্ধানী (সাতক্ষীরা মেডিকেল কলেজ ইউনিট)', location: 'বাঁকাল, সাতক্ষীরা সদর', phone: '999' },
  { name: 'সাতক্ষীরা সদর হাসপাতাল ব্লাড ব্যাংক', location: 'সাতক্ষীরা সদর', phone: '0471-63232' },
];

export default function BloodDonation({ onBack }) {
  const [activeTab, setActiveTab] = useState('donors'); // 'donors' | 'banks' | 'register'
  const [selectedGroup, setSelectedGroup] = useState('সবগুলো');
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);

  // ফর্ম স্টেট
  const [form, setForm] = useState({
    name: '',
    blood_group: 'O+',
    upazila: 'সাতক্ষীরা সদর',
    phone: '',
    last_donated: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  // Supabase থেকে ডোনার লিস্ট আনা
  const fetchDonors = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('blood_donors')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setDonors(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDonors();
  }, []);

  // নতুন ডোনার সাবমিট করা
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      setMsg('দয়া করে নাম এবং ফোন নম্বর পূরণ করুন।');
      return;
    }

    setSubmitting(true);
    setMsg('');

    const { error } = await supabase.from('blood_donors').insert([
      {
        name: form.name.trim(),
        blood_group: form.blood_group,
        upazila: form.upazila,
        phone: form.phone.trim(),
        last_donated: form.last_donated.trim() || 'উল্লেখ নেই',
      },
    ]);

    setSubmitting(false);

    if (error) {
      setMsg('দুঃখিত, তথ্য সেভ হয়নি। আবার চেষ্টা করুন।');
    } else {
      setMsg('অভিনন্দন! আপনার নাম সরাসরি রক্তদাতা তালিকায় যুক্ত হয়েছে।');
      setForm({ name: '', blood_group: 'O+', upazila: 'সাতক্ষীরা সদর', phone: '', last_donated: '' });
      await fetchDonors();
      setActiveTab('donors');
    }
  };

  const filteredDonors =
    selectedGroup === 'সবগুলো'
      ? donors
      : donors.filter((d) => d.blood_group === selectedGroup);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4 sm:space-y-5">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-emerald-700"
      >
        <ArrowLeft className="w-4 h-4" /> হোম পেজে ফিরে যান
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-1 flex items-center gap-2">
          <Droplets className="w-6 h-6 text-rose-600" /> রক্তদান সেবা
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          জরুরি প্রয়োজনে রক্তদাতা খুঁজুন অথবা স্বেচ্ছায় রক্তদাতা হিসেবে নাম যুক্ত করুন।
        </p>

        {/* ৩টি প্রধান ট্যাব */}
        <div className="flex flex-wrap gap-2 mb-5">
          <button
            onClick={() => setActiveTab('donors')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition border ${
              activeTab === 'donors'
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-rose-300'
            }`}
          >
            <Users className="w-4 h-4" /> রক্তদাতা খুঁজুন
          </button>

          <button
            onClick={() => setActiveTab('banks')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition border ${
              activeTab === 'banks'
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-rose-300'
            }`}
          >
            <Building2 className="w-4 h-4" /> ব্লাড ব্যাংক ও সংগঠন
          </button>

          <button
            onClick={() => setActiveTab('register')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition border ${
              activeTab === 'register'
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-rose-300'
            }`}
          >
            <PlusCircle className="w-4 h-4" /> ডোনার হন
          </button>
        </div>

        {/* ট্যাব ১: রক্তদাতা খুঁজুন */}
        {activeTab === 'donors' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {BLOOD_GROUPS.map((grp) => (
                <button
                  key={grp}
                  onClick={() => setSelectedGroup(grp)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                    selectedGroup === grp
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  {grp}
                </button>
              ))}
            </div>

            {loading ? (
              <p className="text-center text-sm text-gray-500 py-6">তালিকা লোড হচ্ছে...</p>
            ) : filteredDonors.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                <p className="text-sm text-gray-600">এই গ্রুপে এখনো কোনো রক্তদাতা যুক্ত হননি।</p>
                <button
                  onClick={() => setActiveTab('register')}
                  className="mt-3 text-xs font-semibold text-rose-600 hover:underline"
                >
                  + প্রথম রক্তদাতা হিসেবে নাম যুক্ত করুন
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredDonors.map((donor) => (
                  <div
                    key={donor.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-gray-200 bg-gray-50 hover:border-rose-300 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-rose-600 text-white font-bold flex items-center justify-center text-base shrink-0">
                        {donor.blood_group}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800 text-sm sm:text-base">{donor.name}</h3>
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5" /> {donor.upazila}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          শেষ রক্তদান: {donor.last_donated || 'উল্লেখ নেই'}
                        </p>
                      </div>
                    </div>
                    <a
                      href={`tel:${donor.phone}`}
                      className="inline-flex items-center justify-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg transition shrink-0"
                    >
                      <PhoneCall className="w-4 h-4" /> কল করুন
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ট্যাব ২: ব্লাড ব্যাংক ও সংগঠন */}
        {activeTab === 'banks' && (
          <div className="space-y-3">
            {BLOOD_BANKS.map((bank, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-gray-200 bg-gray-50"
              >
                <div>
                  <h3 className="font-semibold text-gray-800 text-sm sm:text-base">{bank.name}</h3>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5" /> {bank.location}
                  </p>
                </div>
                <a
                  href={`tel:${bank.phone}`}
                  className="inline-flex items-center justify-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg transition shrink-0"
                >
                  <PhoneCall className="w-4 h-4" /> কল করুন
                </a>
              </div>
            ))}
          </div>
        )}
                {/* ট্যাব ৩: ডোনার হন ফর্ম */}
        {activeTab === 'register' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {msg && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs sm:text-sm font-medium border border-rose-200">
                {msg}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">আপনার নাম *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="যেমন: মো. রাকিবুল ইসলাম"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 placeholder-gray-400 text-sm focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">রক্তের গ্রুপ *</label>
                <select
                  value={form.blood_group}
                  onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 text-sm focus:outline-none focus:border-rose-500"
                >
                  {BLOOD_GROUPS.filter((g) => g !== 'সবগুলো').map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">উপজেলা *</label>
                <select
                  value={form.upazila}
                  onChange={(e) => setForm({ ...form, upazila: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 text-sm focus:outline-none focus:border-rose-500"
                >
                  {UPAZILAS.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">মোবাইল নম্বর *</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="যেমন: 017XXXXXXXX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 placeholder-gray-400 text-sm focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">সর্বশেষ রক্তদানের তারিখ (ঐচ্ছিক)</label>
              <input
                type="text"
                value={form.last_donated}
                onChange={(e) => setForm({ ...form, last_donated: e.target.value })}
                placeholder="যেমন: ১০ অক্টোবর ২০২৬ অথবা কখনো দেইনি"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 placeholder-gray-400 text-sm focus:outline-none focus:border-rose-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm transition"
            >
              {submitting ? 'যুক্ত হচ্ছে...' : 'রক্তদাতা হিসেবে নাম যুক্ত করুন'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}


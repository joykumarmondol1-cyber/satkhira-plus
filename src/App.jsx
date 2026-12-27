import React, { useState, useEffect } from 'react';
import {
  Menu, Bell, Search, PhoneCall, Stethoscope, Droplets, Ambulance,
  Bus, MapPin, ShoppingBag, Briefcase, Sprout, Scale, Wrench,
  PlusCircle, Home, User, Info, Megaphone, MessageSquare, Share2,
  Star, Shield, FileText, LogOut, X, ArrowLeft, Mail, Globe,
  LayoutDashboard, Trash2, CheckCircle, AlertCircle, Loader2
} from 'lucide-react';
import { supabase } from './supabaseClient';
import DailyNews from './DailyNews';
import BloodDonation from './BloodDonation';
import SignUp from './SignUp';
import UserProfile from './UserProfile';





const UPAZILAS = [
  'সবগুলো', 'সাতক্ষীরা সদর', 'শ্যামনগর', 'কলারোয়া', 'তালা', 'আশাশুনি', 'দেবহাটা', 'কালীগঞ্জ'
];

const CATEGORIES = [
  { id: 'emergency', title: 'জরুরি সেবা', icon: AlertCircle, color: 'text-red-600 bg-red-50' },
  { id: 'doctor', title: 'ডাক্তার ও হাসপাতাল', icon: Stethoscope, color: 'text-emerald-700 bg-emerald-50' },
  { id: 'blood', title: 'রক্তদান', icon: Droplets, color: 'text-rose-600 bg-rose-50' },
  { id: 'ambulance', title: 'অ্যাম্বুলেন্স', icon: Ambulance, color: 'text-orange-600 bg-orange-50' },
  { id: 'bus', title: 'বাস ও টিকিট', icon: Bus, color: 'text-blue-600 bg-blue-50' },
  { id: 'tourism', title: 'দর্শনীয় স্থান', icon: MapPin, color: 'text-teal-700 bg-teal-50' },
  { id: 'market', title: 'ই-হাট (কেনাবেচা)', icon: ShoppingBag, color: 'text-amber-600 bg-amber-50' },
  { id: 'jobs', title: 'বাসা ভাড়া ও চাকরি', icon: Briefcase, color: 'text-indigo-600 bg-indigo-50' },
  { id: 'agri', title: 'কৃষি ও মৎস্য সেবা', icon: Sprout, color: 'text-green-700 bg-green-50' },
  { id: 'law', title: 'আইনজীবী ও কাজী', icon: Scale, color: 'text-slate-700 bg-slate-100' },
  { id: 'service', title: 'হোম সার্ভিস ও মিস্ত্রি', icon: Wrench, color: 'text-cyan-700 bg-cyan-50' },
  { id: 'add', title: 'নতুন তথ্য যুক্ত করুন', icon: PlusCircle, color: 'text-emerald-800 bg-emerald-100' },
];

export default function App() {
  const [page, setPage] = useState('home'); // 'home' | 'contact' | 'admin'
  const [healthTab, setHealthTab] = useState('govt');
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedUpazila, setSelectedUpazila] = useState('সবগুলো');
  const [searchQuery, setSearchQuery] = useState('');
    const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setCurrentUser(data?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);


  // Supabase ডেটা স্টেট
  const [breakingNews, setBreakingNews] = useState(
    'জরুরি রক্তদান রিকোয়েস্ট: সদর হাসপাতালে O+ রক্তের প্রয়োজন, যোগাযোগ করুন...'
  );
  const [breakingNewsId, setBreakingNewsId] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [newFeedback, setNewFeedback] = useState({ name: '', phone: '', message: '' });
  const [adminNewsInput, setAdminNewsInput] = useState('');
  const [loading, setLoading] = useState(false);

  // অ্যাপ চালু হলেই Supabase থেকে ডেটা লোড করা
  useEffect(() => {
    fetchBreakingNews();
    fetchFeedbacks();
  }, []);

  const fetchBreakingNews = async () => {
    const { data, error } = await supabase
      .from('breaking_news')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1);

    if (!error && data && data.length > 0) {
      setBreakingNews(data[0].content);
      setBreakingNewsId(data[0].id);
      setAdminNewsInput(data[0].content);
    } else {
      setAdminNewsInput(breakingNews);
    }
  };

  const fetchFeedbacks = async () => {
    const { data, error } = await supabase
      .from('feedback_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setFeedbacks(data);
    }
  };

  const filteredCategories = CATEGORIES.filter((cat) =>
    cat.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // মতামত Supabase-এ সেভ করা
  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!newFeedback.name || !newFeedback.message) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('feedback_requests')
      .insert([
        {
          name: newFeedback.name,
          phone: newFeedback.phone,
          message: newFeedback.message,
        },
      ])
      .select();

    setLoading(false);

    if (error) {
      alert('বার্তা পাঠাতে সমস্যা হয়েছে: ' + error.message);
    } else {
      if (data && data.length > 0) {
        setFeedbacks([data[0], ...feedbacks]);
      } else {
        fetchFeedbacks();
      }
      setNewFeedback({ name: '', phone: '', message: '' });
      alert('আপনার বার্তা সফলভাবে পাঠানো হয়েছে!');
    }
  };

  // ব্রেকিং নিউজ Supabase-এ আপডেট করা
  const handleUpdateNews = async () => {
    if (!adminNewsInput.trim()) return;

    setLoading(true);
    let error;

    if (breakingNewsId) {
      const res = await supabase
        .from('breaking_news')
        .update({ content: adminNewsInput })
        .eq('id', breakingNewsId);
      error = res.error;
    } else {
      const res = await supabase
        .from('breaking_news')
        .insert([{ content: adminNewsInput, is_active: true }])
        .select();
      error = res.error;
      if (res.data && res.data.length > 0) {
        setBreakingNewsId(res.data[0].id);
      }
    }

    setLoading(false);

    if (error) {
      alert('ব্রেকিং নিউজ আপডেট করতে সমস্যা হয়েছে: ' + error.message);
    } else {
      setBreakingNews(adminNewsInput);
      alert('ব্রেকিং নিউজ সফলভাবে আপডেট হয়েছে!');
    }
  };

  // মতামত Supabase থেকে ডিলিট করা
  const handleDeleteFeedback = async (id) => {
    const { error } = await supabase
      .from('feedback_requests')
      .delete()
      .eq('id', id);

    if (error) {
      alert('মুছে ফেলতে সমস্যা হয়েছে: ' + error.message);
    } else {
      setFeedbacks(feedbacks.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gray-100 text-gray-800 flex flex-col">
      {/* হেডার (সব স্ক্রিনে অটো-ফিট) */}
      <header className="bg-[#064E3B] text-white sticky top-0 z-30 shadow-md w-full">
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-5 lg:px-8 py-3 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setMenuOpen(true)}
              className="p-2 rounded-lg hover:bg-emerald-800 transition shrink-0"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            <div
              onClick={() => setPage('home')}
              className="cursor-pointer truncate"
            >
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold tracking-wide truncate">
                সাতক্ষীরা প্লাস<span className="text-red-400">+</span>
              </h1>
            </div>
          </div>

          {/* ডেস্কটপ ও ট্যাবলেট নেভিগেশন */}
          <nav className="hidden md:flex items-center gap-5 lg:gap-7 text-sm lg:text-base font-medium shrink-0">
            <button
              onClick={() => setPage('home')}
              className={`hover:text-amber-300 transition ${page === 'home' ? 'text-amber-300 font-bold' : ''}`}
            >
              হোম পেজ
            </button>
            <button
              onClick={() => setPage('contact')}
              className={`hover:text-amber-300 transition ${page === 'contact' ? 'text-amber-300 font-bold' : ''}`}
            >
              যোগাযোগ
            </button>
            <button
              onClick={() => setPage('admin')}
              className={`px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 transition flex items-center gap-1.5 ${
                page === 'admin' ? 'ring-2 ring-amber-300' : ''
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              অ্যাডমিন প্যানেল
            </button>
          </nav>

          <button className="p-2 rounded-lg hover:bg-emerald-800 transition relative shrink-0">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <button
  onClick={() => setPage(currentUser ? 'profile' : 'signup')}
  title="আমার অ্যাকাউন্ট"
  className="p-2 rounded-lg hover:bg-emerald-800 transition shrink-0"
  aria-label="Account"
>
  <User className="w-5 h-5" />
</button>

        </div>
      </header>

      {/* সাইডবার ড্রয়ার মেনু */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMenuOpen(false)}
          ></div>
          <aside className="relative w-72 sm:w-80 max-w-[85vw] bg-[#064E3B] text-white h-full flex flex-col shadow-2xl z-10 overflow-y-auto">
            <div className="p-5 border-b border-emerald-800 flex items-start justify-between">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold">সাতক্ষীরা প্লাস</h2>
                <p className="text-xs text-emerald-200 mt-1">Satkhira Plus | Version 1.0.0</p>
              </div>
              <button onClick={() => setMenuOpen(false)} className="p-1.5 hover:bg-emerald-800 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 p-3 space-y-1 text-sm">
              {[
                { label: 'হোম পেজ', icon: Home, target: 'home' },
                { label: 'আমার প্রোফাইল', icon: User, target: 'signup' },
                { label: 'সাতক্ষীরা সম্পর্কে', icon: Info, target: 'home' },
                { label: 'রক্তদাতা হিসেবে যুক্ত হোন', icon: Droplets, target: 'home' },
                { label: 'বিজ্ঞাপন দিন', icon: Megaphone, target: 'contact' },
                { label: 'মতামত বা যোগাযোগ', icon: MessageSquare, target: 'contact' },
                { label: 'অ্যাডমিন প্যানেল', icon: LayoutDashboard, target: 'admin' },
                { label: 'শেয়ার করুন', icon: Share2, target: 'home' },
                { label: 'আমাদের রেটিং দিন', icon: Star, target: 'home' },
                { label: 'প্রাইভেসি পলিসি', icon: Shield, target: 'home' },
                { label: 'অ্যাপের নিয়মাবলী', icon: FileText, target: 'home' },
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setPage(item.target);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-emerald-800 transition text-left"
                >
                  <item.icon className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="p-4 border-t border-emerald-800 text-center space-y-3">
              <p className="text-xs text-emerald-200">ডেভেলপড বাই: JOY KUMAR MONDAL</p>
              <button
                onClick={() => setMenuOpen(false)}
                className="w-full py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-sm font-semibold flex items-center justify-center gap-2 transition"
              >
                <LogOut className="w-4 h-4" /> বন্ধ করুন
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* মূল কন্টেন্ট (যেকোনো স্ক্রিনে রেসপন্সিভ) */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-5 lg:px-8 py-4 sm:py-6 pb-24">
        {/* ================= হোম পেজ ================= */}
        {page === 'home' && (
          <div className="space-y-4 sm:space-y-5">
            {/* সার্চ বার */}
            <div className="relative w-full">
              <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ডাক্তার, হাসপাতাল, রক্ত বা সেবা খুঁজুন..."
                className="w-full pl-11 pr-4 py-2.5 sm:py-3.5 rounded-xl bg-white border border-gray-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm sm:text-base"
              />
            </div>

            {/* স্বাগতম ব্যানার */}
            <div className="bg-gradient-to-r from-[#064E3B] to-[#0D7A5C] text-white rounded-2xl p-5 sm:p-7 lg:p-9 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold leading-snug">
                  সাতক্ষীরা প্লাস-এ আপনাকে স্বাগতম!
                </h2>
                <p className="text-emerald-100 text-xs sm:text-sm lg:text-base max-w-2xl">
                  সাতক্ষীরা জেলার জরুরি সেবা, রক্তদাতা, ডাক্তার, যাতায়াত ও স্থানীয় সব তথ্য এখন এক জায়গায়।
                </p>
              </div>
              <button
                onClick={() => setPage('contact')}
                className="w-full sm:w-auto px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold rounded-xl text-sm shadow transition shrink-0"
              >
                যোগাযোগ করুন
              </button>
            </div>

            {/* ব্রেকিং নিউজ টিকার */}
            <div className="bg-white rounded-xl shadow-sm border border-red-100 flex items-center overflow-hidden w-full">
              <span className="bg-red-600 text-white text-[11px] sm:text-xs font-bold px-2.5 sm:px-3.5 py-2.5 shrink-0">
                ব্রেকিং
              </span>
              <p className="text-xs sm:text-sm text-gray-700 px-3 py-2 truncate font-medium flex-1">
                {breakingNews}
              </p>
            </div>

            {/* উপজেলাভিত্তিক ফিল্টার */}
            <div className="flex gap-2 overflow-x-auto pb-1.5 -mx-1 px-1">
              {UPAZILAS.map((upazila) => (
                <button
                  key={upazila}
                  onClick={() => setSelectedUpazila(upazila)}
                  className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium shrink-0 transition ${
                    selectedUpazila === upazila
                      ? 'bg-[#064E3B] text-white shadow'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-emerald-50'
                  }`}
                >
                  {upazila}
                </button>
              ))}
            </div>

            {/* সার্ভিস গ্রিড */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-4">
              {filteredCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
  if (cat.id === 'add') setPage('contact');
  if (cat.id === 'emergency') setPage('emergency');
  if (cat.id === 'doctor') setPage('doctor');
  if (cat.id === 'blood') setPage('blood');


}}

                  className="bg-white p-3.5 sm:p-5 rounded-2xl shadow-sm border border-gray-100 hover:border-emerald-500 hover:shadow-md transition flex flex-col items-center justify-center text-center gap-2 sm:gap-3 group min-h-[110px] sm:min-h-[135px]"
                >
                  <div className={`p-2.5 sm:p-3 rounded-xl ${cat.color} group-hover:scale-105 transition`}>
                    <cat.icon className="w-6 h-6 sm:w-7 sm:h-7" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-gray-800 leading-tight">
                    {cat.title}
                  </span>
                </button>
              ))}
            </div>


            {/* ডেইলি নিউজ সেকশন */}
            <div className="mt-8">
              <DailyNews />
            </div>
          </div>
        )}
                {/* ================= জরুরি সেবা পেজ ================= */}
        {page === 'emergency' && (
          <div className="w-full max-w-2xl mx-auto space-y-4 sm:space-y-5">
            <button
              onClick={() => setPage('home')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-emerald-700"
            >
              <ArrowLeft className="w-4 h-4" /> হোম পেজে ফিরে যান
            </button>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-1 flex items-center gap-2">
                <AlertCircle className="w-6 h-6 text-red-600" /> জরুরি সেবা হেল্পলাইন
              </h2>
              <p className="text-sm text-gray-500 mb-5">
                যেকোনো জরুরি প্রয়োজনে নিচের নম্বরগুলোতে ক্লিক করে সরাসরি কল করুন।
              </p>

              <div className="space-y-3">
                {[
                  { title: 'জাতীয় জরুরি সেবা (পুলিশ, ফায়ার, অ্যাম্বুলেন্স)', number: '999', color: 'bg-red-50 text-red-700 border-red-200' },
                  { title: 'সরকারি তথ্য ও সেবা (হেল্পলাইন)', number: '333', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                  { title: 'নারী ও শিশু নির্যাতন প্রতিরোধ', number: '109', color: 'bg-purple-50 text-purple-700 border-purple-200' },
                  { title: 'শিশু সহায়তা হেল্পলাইন', number: '1098', color: 'bg-blue-50 text-blue-700 border-blue-200' },
                  { title: 'দুদক (দুর্নীতি দমন কমিশন)', number: '106', color: 'bg-amber-50 text-amber-700 border-amber-200' },
                  { title: 'দুর্যোগের আগাম বার্তা', number: '1090', color: 'bg-teal-50 text-teal-700 border-teal-200' },
                ].map((item, idx) => (
                  <a
                    key={idx}
                    href={`tel:${item.number}`}
                    className={`flex items-center justify-between p-4 rounded-xl border transition hover:shadow-sm ${item.color}`}
                  >
                    <div>
                      <h3 className="font-semibold text-sm sm:text-base">{item.title}</h3>
                      <p className="text-xs opacity-80 mt-0.5">কল করতে এখানে ট্যাপ করুন</p>
                    </div>
                    <div className="flex items-center gap-2 font-bold text-lg">
                      <PhoneCall className="w-5 h-5" />
                      {item.number}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
                {/* ================= ডাক্তার ও হাসপাতাল পেজ ================= */}
        {page === 'doctor' && (() => {
          const healthTabs = [
            { id: 'govt', label: 'সরকারি হাসপাতাল' },
            { id: 'private', label: 'বেসরকারি হাসপাতাল' },
            { id: 'clinic', label: 'প্রাইভেট ক্লিনিক' },
            { id: 'diagnostic', label: 'ডায়াগনস্টিক সেন্টার' },
            { id: 'community', label: 'স্বাস্থ্যকেন্দ্র ও কমিউনিটি ক্লিনিক' },
          ];

          const healthData = {
            govt: [
              { name: 'সাতক্ষীরা মেডিকেল কলেজ হাসপাতাল', type: 'সরকারি মেডিকেল কলেজ (২৪ ঘণ্টা জরুরি)', location: 'বাঁকাল, সাতক্ষীরা সদর', phone: '0471-62411' },
              { name: 'সাতক্ষীরা সদর হাসপাতাল', type: 'জেলা জেনারেল হাসপাতাল', location: 'সাতক্ষীরা সদর', phone: '0471-63232' },
              { name: 'কালীগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স', type: 'উপজেলা স্বাস্থ্য কমপ্লেক্স', location: 'কালীগঞ্জ, সাতক্ষীরা', phone: '01730-324771' },
              { name: 'শ্যামনগর উপজেলা স্বাস্থ্য কমপ্লেক্স', type: 'উপজেলা স্বাস্থ্য কমপ্লেক্স', location: 'শ্যামনগর, সাতক্ষীরা', phone: '01730-324772' },
              { name: 'তালা উপজেলা স্বাস্থ্য কমপ্লেক্স', type: 'উপজেলা স্বাস্থ্য কমপ্লেক্স', location: 'তালা, সাতক্ষীরা', phone: '01730-324773' },
              { name: 'কলারোয়া উপজেলা স্বাস্থ্য কমপ্লেক্স', type: 'উপজেলা স্বাস্থ্য কমপ্লেক্স', location: 'কলারোয়া, সাতক্ষীরা', phone: '01730-324774' },
              { name: 'আশাশুনি উপজেলা স্বাস্থ্য কমপ্লেক্স', type: 'উপজেলা স্বাস্থ্য কমপ্লেক্স', location: 'আশাশুনি, সাতক্ষীরা', phone: '01730-324775' },
              { name: 'দেবহাটা উপজেলা স্বাস্থ্য কমপ্লেক্স', type: 'উপজেলা স্বাস্থ্য কমপ্লেক্স', location: 'দেবহাটা, সাতক্ষীরা', phone: '01730-324776' },
            ],
            private: [
              { name: 'সিবি হসপিটাল লিমিটেড', type: 'বেসরকারি হাসপাতাল', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
              { name: 'ইসলামী ব্যাংক কমিউনিটি হাসপাতাল', type: 'বেসরকারি হাসপাতাল', location: 'সাতক্ষীরা সদর', phone: '0471-65201' },
              { name: 'সংগ্রাম মেডিকেল হাসপাতাল', type: 'বেসরকারি হাসপাতাল', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
              { name: 'বুশরা হাসপাতাল', type: 'বেসরকারি হাসপাতাল', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
              { name: 'সাতক্ষীরা ন্যাশনাল হাসপাতাল', type: 'বেসরকারি হাসপাতাল', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
              { name: 'গ্রামীণ আই হসপিটাল', type: 'চক্ষু হাসপাতাল', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
              { name: 'দৃষ্টি আই হসপিটাল', type: 'চক্ষু হাসপাতাল', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
              { name: 'হার্ট ফাউন্ডেশন অ্যান্ড ইনটেনসিভ কেয়ার হসপিটাল', type: 'হৃদরোগ হাসপাতাল', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
              { name: 'ডক্টরস ল্যাব অ্যান্ড হসপিটাল', type: 'বেসরকারি হাসপাতাল', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
              { name: 'নলতা হাসপাতাল', type: 'বেসরকারি হাসপাতাল', location: 'নলতা, কালীগঞ্জ', phone: '01711-000000' },
            ],
            clinic: [
              { name: 'সাতক্ষীরা হার্ট ক্লিনিক', type: 'প্রাইভেট ক্লিনিক', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
              { name: 'নিউ লাইফ ক্লিনিক', type: 'প্রাইভেট ক্লিনিক', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
              { name: 'আদর্শ ক্লিনিক', type: 'প্রাইভেট ক্লিনিক', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
            ],
            diagnostic: [
              { name: 'পপুলার ডায়াগনস্টিক সেন্টার', type: 'ডায়াগনস্টিক সেন্টার', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
              { name: 'ইসলামী ব্যাংক ডায়াগনস্টিক সেন্টার', type: 'ডায়াগনস্টিক সেন্টার', location: 'সাতক্ষীরা সদর', phone: '0471-65201' },
              { name: 'মেডিনোভা ডায়াগনস্টিক সেন্টার', type: 'ডায়াগনস্টিক সেন্টার', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
              { name: 'ল্যাব এইড ডায়াগনস্টিক', type: 'ডায়াগনস্টিক সেন্টার', location: 'সাতক্ষীরা সদর', phone: '01711-000000' },
            ],
            community: [
              { name: 'মা ও শিশু কল্যাণ কেন্দ্র', type: 'সরকারি স্বাস্থ্যকেন্দ্র', location: 'সাতক্ষীরা সদর', phone: '999' },
              { name: 'সদর ইউনিয়ন স্বাস্থ্য ও পরিবার কল্যাণ কেন্দ্র', type: 'ইউনিয়ন স্বাস্থ্যকেন্দ্র', location: 'সাতক্ষীরা সদর', phone: '16263' },
              { name: 'কমিউনিটি ক্লিনিক (স্বাস্থ্য বাতায়ন)', type: 'গ্রামীণ কমিউনিটি ক্লিনিক', location: 'সাতক্ষীরার সকল ইউনিয়ন', phone: '16263' },
            ],
          };

          const currentList = healthData[healthTab] || [];

          return (
            <div className="w-full max-w-2xl mx-auto space-y-4 sm:space-y-5">
              <button
                onClick={() => setPage('home')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-emerald-700"
              >
                <ArrowLeft className="w-4 h-4" /> হোম পেজে ফিরে যান
              </button>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sm:p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-1 flex items-center gap-2">
                  <Stethoscope className="w-6 h-6 text-emerald-600" /> ডাক্তার ও হাসপাতাল
                </h2>
                <p className="text-sm text-gray-500 mb-4">
                  ক্যাটাগরি নির্বাচন করে সাতক্ষীরার হাসপাতাল, ক্লিনিক ও ডায়াগনস্টিক সেন্টারে যোগাযোগ করুন।
                </p>

                {/* আলাদা আলাদা ক্যাটাগরি বাটন */}
                <div className="flex flex-wrap gap-2 mb-5">
                  {healthTabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setHealthTab(tab.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition border ${
                        healthTab === tab.id
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-emerald-300'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* নির্বাচিত ক্যাটাগরির লিস্ট */}
                <div className="space-y-3">
                  {currentList.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-gray-200 bg-gray-50 hover:border-emerald-300 transition"
                    >
                      <div>
                        <h3 className="font-semibold text-gray-800 text-sm sm:text-base">
                          {item.name}
                        </h3>
                        <p className="text-xs text-emerald-700 font-medium mt-0.5">
                          {item.type}
                        </p>
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5" /> {item.location}
                        </p>
                      </div>
                      <a
                        href={`tel:${item.phone}`}
                        className="inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg transition shrink-0"
                      >
                        <PhoneCall className="w-4 h-4" /> কল করুন
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}
        {page === 'blood' && <BloodDonation onBack={() => setPage('home')} />}
          {page === 'signup' && (
  <SignUp
    onBack={() => setPage('home')}
    onSuccess={() => setPage('profile')}
  />
)}
{page === 'profile' && (
  <UserProfile onBack={() => setPage('home')} />
)}




        {/* ================= যোগাযোগ পেজ ================= */}
        {page === 'contact' && (
          <div className="w-full max-w-2xl mx-auto space-y-4 sm:space-y-5">
            <button
              onClick={() => setPage('home')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> হোম পেজে ফিরে যান
            </button>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-7 space-y-5">
              <div className="text-center">
                <h2 className="text-xl sm:text-2xl font-bold text-[#064E3B]">
                  সাতক্ষীরা প্লাস - আপনার পাশে সবসময়
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 mt-1">
                  যেকোনো জিজ্ঞাসা, মতামত বা বিজ্ঞাপনের জন্য আমাদের সাথে যোগাযোগ করুন।
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                <a
                  href="https://wa.me/8801700000000"
                  target="_blank"
                  rel="noreferrer"
                  className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-xl flex sm:flex-col items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-center transition"
                >
                  <MessageSquare className="w-5 h-5" /> হোয়াটসঅ্যাপ
                </a>
                <a
                  href="mailto:info@satkhiraplus.com"
                  className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-xl flex sm:flex-col items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-center transition"
                >
                  <Mail className="w-5 h-5" /> ইমেইল করুন
                </a>
                <a
                  href="https://www.facebook.com/share/19mx6J7vNv/"
                  target="_blank"
                  rel="noreferrer"
                  className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl flex sm:flex-col items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-center transition"
                >
                  <Globe className="w-5 h-5" /> ফেসবুক পেজ
                </a>
              </div>

              <form onSubmit={handleFeedbackSubmit} className="space-y-3 pt-2">
                <input
                  type="text"
                  placeholder="আপনার নাম"
                  value={newFeedback.name}
                  onChange={(e) => setNewFeedback({ ...newFeedback, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                  required
                />
                <input
                  type="tel"
                  placeholder="আপনার মোবাইল নম্বর"
                  value={newFeedback.phone}
                  onChange={(e) => setNewFeedback({ ...newFeedback, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                />
                <textarea
                  rows="4"
                  placeholder="আপনার মতামত বা বার্তা লিখুন..."
                  value={newFeedback.message}
                  onChange={(e) => setNewFeedback({ ...newFeedback, message: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                  required
                ></textarea>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-[#064E3B] hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-sm sm:text-base transition flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  বার্তা পাঠান
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ================= অ্যাডমিন প্যানেল ================= */}
        {page === 'admin' && (
          <div className="space-y-4 sm:space-y-5 w-full">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-[#064E3B] flex items-center gap-2">
                <LayoutDashboard className="w-6 h-6" /> অ্যাডমিন প্যানেল
              </h2>
              <button
                onClick={() => setPage('home')}
                className="text-xs sm:text-sm font-semibold text-emerald-800 hover:underline"
              >
                অ্যাপ ভিউ দেখুন
              </button>
            </div>

            {/* ড্যাশবোর্ড স্ট্যাটস */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {[
                { label: 'মোট ক্যাটাগরি', value: CATEGORIES.length, color: 'bg-emerald-50 text-emerald-800' },
                { label: 'মোট উপজেলা', value: UPAZILAS.length - 1, color: 'bg-blue-50 text-blue-800' },
                { label: 'প্রাপ্ত মতামত', value: feedbacks.length, color: 'bg-amber-50 text-amber-800' },
                { label: 'স্ট্যাটাস', value: 'লাইভ', color: 'bg-green-50 text-green-800' },
              ].map((stat, i) => (
                <div key={i} className={`${stat.color} p-4 rounded-2xl border border-black/5`}>
                  <p className="text-xs font-medium opacity-80">{stat.label}</p>
                  <p className="text-xl sm:text-2xl font-bold mt-1">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* ব্রেকিং নিউজ আপডেট */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-100 space-y-3">
              <h3 className="font-bold text-gray-800 text-sm sm:text-base">ব্রেকিং নিউজ আপডেট করুন</h3>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={adminNewsInput}
                  onChange={(e) => setAdminNewsInput(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                <button
                  onClick={handleUpdateNews}
                  disabled={loading}
                  className="px-5 py-2.5 bg-[#064E3B] hover:bg-emerald-800 disabled:opacity-60 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 shrink-0"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  আপডেট করুন
                </button>
              </div>
            </div>

            {/* ইউজারদের মতামত তালিকা */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-100 space-y-3">
              <h3 className="font-bold text-gray-800 text-sm sm:text-base">ইউজারদের পাঠানো মতামত ও রিকোয়েস্ট</h3>
              {feedbacks.length === 0 ? (
                <p className="text-sm text-gray-500">কোনো মতামত নেই।</p>
              ) : (
                <div className="space-y-3">
                  {feedbacks.map((fb) => (
                    <div
                      key={fb.id}
                      className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-gray-800 break-words">
                          {fb.name}{' '}
                          {fb.phone && (
                            <span className="text-xs font-normal text-gray-500">({fb.phone})</span>
                          )}
                        </p>
                        <p className="text-xs sm:text-sm text-gray-600 mt-0.5 break-words">{fb.message}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteFeedback(fb.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg shrink-0"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ফ্লোটিং জরুরি কল (999) বাটন */}
      <a
        href="tel:999"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 sm:py-3 rounded-full shadow-lg flex items-center gap-2 font-bold text-xs sm:text-sm animate-pulse md:animate-none transition"
      >
        <PhoneCall className="w-4 h-4 sm:w-5 sm:h-5" />
        <span>জরুরি কল (999)</span>
      </a>
    </div>
  );
}

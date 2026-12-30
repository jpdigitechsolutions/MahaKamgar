import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Category, District, Taluka, Skill } from '../types';
import api from '../services/api';
import {
  HardHat,
  User as UserIcon,
  Briefcase,
  Phone,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Calendar,
  MapPin,
  IndianRupee,
  AlertCircle
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { t, language } = useLanguage();
  const { sendOtp, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Role: worker | customer | contractor
  const [role, setRole] = useState<'worker' | 'customer' | 'contractor'>('worker');

  // Wizard Step for Worker: 1 -> 2 -> 3 -> 4
  const [step, setStep] = useState(1);

  // Form Fields
  const [mobile, setMobile] = useState(() => searchParams.get('mobile') || '');
  const [otp, setOtp] = useState('');
  const [testOtp, setTestOtp] = useState<string | null>(null);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [customerType, setCustomerType] = useState<'individual' | 'contractor' | 'business'>('individual');
  const [preferredLang, setPreferredLang] = useState<'mr' | 'hi' | 'en'>('mr');

  // Worker specific fields
  const [categoryId, setCategoryId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [talukaId, setTalukaId] = useState('');
  const [villageCity, setVillageCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [experienceYears, setExperienceYears] = useState(3);
  const [dailyWage, setDailyWage] = useState(800);
  const [hourlyWage, setHourlyWage] = useState(150);
  const [aboutMe, setAboutMe] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<number[]>([]);
  const [docType, setDocType] = useState('aadhaar');
  const [docNumber, setDocNumber] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);

  // Master Data
  const [categories, setCategories] = useState<Category[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [talukas, setTalukas] = useState<Taluka[]>([]);
  const [availableSkills, setAvailableSkills] = useState<Skill[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Load categories and districts
  useEffect(() => {
    const fetchMaster = async () => {
      try {
        const [catRes, distRes] = await Promise.all([
          api.get('/categories?include_skills=1'),
          api.get('/geography/districts'),
        ]);
        if (catRes.data.success) setCategories(catRes.data.data);
        if (distRes.data.success) setDistricts(distRes.data.data);
      } catch (err) {
        console.error('Master data load failed:', err);
      }
    };
    fetchMaster();
  }, []);

  // Update talukas when district changes
  useEffect(() => {
    if (!districtId) {
      setTalukas([]);
      setTalukaId('');
      return;
    }
    const fetchTalukas = async () => {
      try {
        const res = await api.get(`/geography/districts/${districtId}/talukas`);
        if (res.data.success) setTalukas(res.data.data);
      } catch (err) {
        console.error('Talukas load error:', err);
      }
    };
    fetchTalukas();
  }, [districtId]);

  // Update available skills when category changes
  useEffect(() => {
    if (!categoryId) {
      setAvailableSkills([]);
      setSelectedSkills([]);
      return;
    }
    const selectedCat = categories.find((c) => String(c.id) === String(categoryId));
    if (selectedCat && selectedCat.skills) {
      setAvailableSkills(selectedCat.skills);
    } else {
      setAvailableSkills([]);
    }
  }, [categoryId, categories]);

  // Handle Send OTP
  const handleSendOtp = async () => {
    setError(null);
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError('कृपया १० अंकी वैध मोबाईल क्रमांक प्रविष्ट करा.');
      return;
    }

    try {
      setIsLoading(true);
      const res = await sendOtp(mobile, 'registration');
      if (res.success) {
        setIsOtpSent(true);
        setTestOtp(res.test_otp || '123456');
        setOtp(res.test_otp || '123456'); // pre-fill for fast testing
        setSuccessMsg(`OTP पाठवला गेला आहे. (Test OTP: ${res.test_otp || '123456'})`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'OTP पाठवण्यात त्रुटी आली.');
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle skill selection
  const toggleSkill = (skillId: number) => {
    if (selectedSkills.includes(skillId)) {
      setSelectedSkills(selectedSkills.filter((id) => id !== skillId));
    } else {
      setSelectedSkills([...selectedSkills, skillId]);
    }
  };

  // Handle Final Registration Submission
  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isOtpSent || !otp) {
      setError('कृपया प्रथम मोबाईल क्रमांक OTP द्वारे सत्यापित करा.');
      return;
    }

    try {
      setIsLoading(true);
      let payload: any;

      if (role === 'worker' && docFile) {
        const fd = new FormData();
        fd.append('name', fullName);
        fd.append('mobile', mobile);
        fd.append('otp', otp);
        fd.append('role', role);
        fd.append('preferred_language', preferredLang);
        if (email) fd.append('email', email);
        fd.append('password', 'Password@123');
        fd.append('category_id', categoryId);
        fd.append('district_id', districtId);
        fd.append('taluka_id', talukaId);
        fd.append('village_city', villageCity || 'गाव/शहर');
        fd.append('pin_code', pinCode || '411001');
        fd.append('experience_years', String(experienceYears));
        fd.append('daily_wage', String(dailyWage));
        fd.append('hourly_wage', String(hourlyWage));
        if (aboutMe) fd.append('about_me', aboutMe);
        selectedSkills.forEach((id) => fd.append('skills[]', String(id)));
        fd.append('document_type', docType);
        if (docNumber) fd.append('document_number', docNumber);
        fd.append('document_file', docFile);
        payload = fd;
      } else {
        payload = {
          name: fullName,
          mobile,
          otp,
          role,
          preferred_language: preferredLang,
          email: email || null,
          password: 'Password@123',
        };

        if (role === 'worker') {
          payload.category_id = categoryId;
          payload.district_id = districtId;
          payload.taluka_id = talukaId;
          payload.village_city = villageCity || 'गाव/शहर';
          payload.pin_code = pinCode || '411001';
          payload.experience_years = experienceYears;
          payload.daily_wage = dailyWage;
          payload.hourly_wage = hourlyWage;
          payload.about_me = aboutMe;
          payload.skills = selectedSkills;
          if (docNumber) {
            payload.document_type = docType;
            payload.document_number = docNumber;
          }
        } else if (role === 'contractor') {
          payload.customer_type = 'business';
          payload.business_name = businessName || fullName;
        } else {
          payload.customer_type = customerType;
        }
      }

      const res = await register(payload);
      if (res.success) {
        if (role === 'worker') {
          navigate('/dashboard/worker');
        } else if (role === 'contractor') {
          navigate('/dashboard/contractor');
        } else {
          navigate('/dashboard/customer');
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'नोंदणी अयशस्वी झाली. माहिती तपासा.');
    } finally {
      setIsLoading(false);
    }
  };

  const isMarathi = language === 'mr';

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-10 shadow-xl shadow-orange-500/5 space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white mx-auto shadow-md">
            <HardHat className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            नवीन नोंदणी (Registration)
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            महाराष्ट्रातील सर्वात मोठ्या कामगार व कुशल कारागीर मंचावर आपले स्वागत आहे
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-gray-100 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setRole('worker');
              setStep(1);
            }}
            className={`py-2.5 rounded-xl transition-all flex items-center justify-center space-x-1.5 ${
              role === 'worker' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <HardHat className="w-4 h-4" />
            <span>कामगार (Worker)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole('customer');
              setStep(1);
            }}
            className={`py-2.5 rounded-xl transition-all flex items-center justify-center space-x-1.5 ${
              role === 'customer' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>ग्राहक (Customer)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole('contractor');
              setStep(1);
            }}
            className={`py-2.5 rounded-xl transition-all flex items-center justify-center space-x-1.5 ${
              role === 'contractor' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>कंत्राटदार (Contractor)</span>
          </button>
        </div>

        {/* Error / Success Notifications */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-center space-x-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center space-x-2 text-xs text-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Worker 4-Step Progress Indicator */}
        {role === 'worker' && (
          <div className="flex items-center justify-between px-2">
            {[
              { num: 1, label: 'मोबाईल OTP' },
              { num: 2, label: 'वैयक्तिक माहिती' },
              { num: 3, label: 'काम व मजुरी' },
              { num: 4, label: 'दस्तऐवज व पूर्ण' },
            ].map((s, idx) => (
              <React.Fragment key={s.num}>
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      step >= s.num
                        ? 'bg-orange-600 text-white'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {s.num}
                  </div>
                  <span className="text-[10px] font-semibold text-gray-500 mt-1 hidden sm:block">
                    {s.label}
                  </span>
                </div>
                {idx < 3 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 ${
                      step > s.num ? 'bg-orange-600' : 'bg-gray-200'
                    }`}
                  ></div>
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmitRegistration} className="space-y-6">
          {/* STEP 1: Mobile & OTP (Common to all roles) */}
          {(role !== 'worker' || step === 1) && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                १. मोबाईल क्रमांक सत्यापन (Mobile Verification)
              </h2>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  मोबाईल क्रमांक (१० अंक) <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="tel"
                      maxLength={10}
                      disabled={isOtpSent}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                      placeholder="उदा. ९८२२०००००१"
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-mono text-gray-900"
                    />
                    <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                  {!isOtpSent ? (
                    <button
                      type="button"
                      disabled={isLoading || mobile.length !== 10}
                      onClick={handleSendOtp}
                      className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-sm transition-colors disabled:opacity-50 shrink-0"
                    >
                      {isLoading ? 'पाठवत आहे...' : 'OTP पाठवा'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsOtpSent(false)}
                      className="px-3 py-2 text-xs text-orange-600 hover:underline"
                    >
                      बदला
                    </button>
                  )}
                </div>
              </div>

              {isOtpSent && (
                <div className="space-y-2 p-4 bg-orange-50/50 rounded-2xl border border-orange-100">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-bold text-gray-800">
                      ६-अंकी OTP प्रविष्ट करा <span className="text-red-500">*</span>
                    </label>
                    {testOtp && (
                      <span className="text-[11px] font-mono text-orange-700 font-bold bg-orange-200/60 px-2 py-0.5 rounded">
                        Test OTP: {testOtp}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full px-3 py-2.5 text-sm font-mono tracking-widest text-center rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-bold"
                  />
                </div>
              )}

              {role === 'worker' && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    disabled={!isOtpSent || otp.length !== 6}
                    onClick={() => setStep(2)}
                    className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-1.5 disabled:opacity-40"
                  >
                    <span>पुढील पायरी: वैयक्तिक माहिती</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Personal Details */}
          {(role !== 'worker' || step === 2) && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                २. वैयक्तिक माहिती (Personal Details)
              </h2>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  पूर्ण नाव (Full Name) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="उदा. तुकाराम विठ्ठल शिंदे"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              {role === 'contractor' && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    व्यवसाय किंवा कंपनीचे नाव (Business / Firm Name) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="उदा. श्री इन्फ्रा व कन्स्ट्रक्शन"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    ईमेल (Email) <span className="text-gray-400 font-normal">(पर्यायी)</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    प्राधान्य भाषा (Preferred Language)
                  </label>
                  <select
                    value={preferredLang}
                    onChange={(e: any) => setPreferredLang(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  >
                    <option value="mr">मराठी (Marathi)</option>
                    <option value="hi">हिंदी (Hindi)</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>

              {role === 'worker' && (
                <div className="pt-2 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 flex items-center space-x-1"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>मागे</span>
                  </button>
                  <button
                    type="button"
                    disabled={!fullName.trim()}
                    onClick={() => setStep(3)}
                    className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-1.5 disabled:opacity-40"
                  >
                    <span>पुढील पायरी: काम व मजुरी</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Worker Trade, Location & Wages */}
          {role === 'worker' && step === 3 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                ३. कामाचे कौशल्य, ठिकाण व मजुरी दर
              </h2>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  मुख्य कामाचा प्रवर्ग (Main Trade Category) <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-medium"
                >
                  <option value="">कामाचा प्रकार निवडा</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isMarathi ? c.marathi_name || c.name : c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Skills Checkboxes */}
              {availableSkills.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    आपली उप-कौशल्ये निवडा (Select Skills)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {availableSkills.map((sk) => {
                      const isChecked = selectedSkills.includes(sk.id);
                      return (
                        <button
                          type="button"
                          key={sk.id}
                          onClick={() => toggleSkill(sk.id)}
                          className={`p-2 rounded-xl text-xs font-medium text-left border transition-all ${
                            isChecked
                              ? 'bg-orange-50 border-orange-300 text-orange-800 font-bold'
                              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                          }`}
                        >
                          {isMarathi ? sk.marathi_name || sk.name : sk.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* District & Taluka */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    जिल्हा (District) <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={districtId}
                    onChange={(e) => setDistrictId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  >
                    <option value="">जिल्हा निवडा</option>
                    {districts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {isMarathi ? d.marathi_name : d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    तालुका (Taluka) <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    disabled={!districtId}
                    value={talukaId}
                    onChange={(e) => setTalukaId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 disabled:opacity-50"
                  >
                    <option value="">तालुका निवडा</option>
                    {talukas.map((tItem) => (
                      <option key={tItem.id} value={tItem.id}>
                        {isMarathi ? tItem.marathi_name : tItem.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Village/City & Experience */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    गाव किंवा शहर (Village / City)
                  </label>
                  <input
                    type="text"
                    value={villageCity}
                    onChange={(e) => setVillageCity(e.target.value)}
                    placeholder="उदा. कोथरूड, पुणे"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    कामाचा एकूण अनुभव (वर्षे) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    required
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(parseInt(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>
              </div>

              {/* Daily & Hourly Wage */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    अपेक्षित दैनिक मजुरी (₹/दिवस) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="300"
                      step="50"
                      required
                      value={dailyWage}
                      onChange={(e) => setDailyWage(Number(e.target.value))}
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-bold"
                    />
                    <IndianRupee className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    अपेक्षित ताशी दर (₹/तास)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="50"
                      step="10"
                      value={hourlyWage}
                      onChange={(e) => setHourlyWage(Number(e.target.value))}
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-bold"
                    />
                    <IndianRupee className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 flex items-center space-x-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>मागे</span>
                </button>
                <button
                  type="button"
                  disabled={!categoryId || !districtId || !talukaId}
                  onClick={() => setStep(4)}
                  className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-1.5 disabled:opacity-40"
                >
                  <span>पुढील पायरी: पडताळणी व पूर्ण करा</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: KYC & Final Submit */}
          {role === 'worker' && step === 4 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                ४. ओळख पडताळणी (KYC Details)
              </h2>

              <p className="text-xs text-gray-500 leading-relaxed">
                कामगारहब मंचावर 'पडताळणी पूर्ण' (Verified Badge) मिळवण्यासाठी ओळखपत्राचा प्रकार व क्रमांक नोंदवा.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    ओळखपत्राचा प्रकार
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  >
                    <option value="aadhaar">आधार कार्ड (Aadhaar)</option>
                    <option value="voter_id">मतदान कार्ड (Voter ID)</option>
                    <option value="driving_license">ड्रायव्हिंग लायसन्स (Driving License)</option>
                    <option value="pan">पॅन कार्ड (PAN)</option>
                    <option value="trade_certificate">कारागीर प्रमाणपत्र (Trade Certificate)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    ओळखपत्र क्रमांक (Document Number)
                  </label>
                  <input
                    type="text"
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    placeholder="उदा. XXXX-XXXX-4589"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 uppercase font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  ओळखपत्र प्रत अपलोड करा (JPG / PNG / PDF, कमाल 5MB)
                </label>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100 border border-gray-200 rounded-xl p-1.5"
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  आधार कार्ड अपलोड करताना सुरक्षेसाठी पहिले ८ अंक झाकलेले (masked) असावेत.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  थोडक्यात कामाची माहिती (About Your Work)
                </label>
                <textarea
                  rows={3}
                  value={aboutMe}
                  onChange={(e) => setAboutMe(e.target.value)}
                  placeholder="उदा. मी १० वर्षे वायरिंग आणि इन्व्हर्टर फिटिंगचे काम करत असून दर्जेदार कामाची खात्री देतो..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 resize-none"
                ></textarea>
              </div>

              {/* Consent Box */}
              <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 text-[11px] text-gray-600 space-y-1">
                <label className="flex items-start space-x-2 cursor-pointer font-medium">
                  <input type="checkbox" required defaultChecked className="mt-0.5 rounded text-orange-600" />
                  <span>
                    मी प्रमाणित करतो/करते की मी दिलेली माहिती खरी असून, कामगारहब (KamgarHub - JP DigiTech Solutions चे खाजगी व्यासपीठ) च्या अटी व शर्ती मला मान्य आहेत.
                  </span>
                </label>
              </div>

              <div className="pt-2 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 flex items-center space-x-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>मागे</span>
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-8 py-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-xs shadow-md shadow-orange-600/30 transition-all disabled:opacity-50"
                >
                  {isLoading ? 'नोंदणी करत आहे...' : 'नोंदणी पूर्ण करा'}
                </button>
              </div>
            </div>
          )}

          {/* Quick Submit for Customer & Contractor */}
          {role !== 'worker' && (
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading || !isOtpSent || !fullName.trim()}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-sm shadow-md shadow-orange-600/30 transition-all disabled:opacity-50"
              >
                {isLoading ? 'नोंदणी करत आहे...' : 'नोंदणी पूर्ण करा'}
              </button>
            </div>
          )}
        </form>

        {/* Existing account link */}
        <div className="text-center pt-4 border-t border-gray-100 text-xs text-gray-500">
          आधीच खाते आहे का?{' '}
          <Link to="/login" className="font-bold text-orange-600 hover:underline">
            येथे लॉगिन करा
          </Link>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  HardHat,
  Phone,
  KeyRound,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { t } = useLanguage();
  const { sendOtp, verifyOtp } = useAuth();
  const navigate = useNavigate();

  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [testOtp, setTestOtp] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError('कृपया १० अंकी वैध मोबाईल क्रमांक प्रविष्ट करा.');
      return;
    }

    try {
      setIsLoading(true);
      const res = await sendOtp(mobile, 'login');
      if (res.success) {
        setIsOtpSent(true);
        const code = res.test_otp || '123456';
        setTestOtp(code);
        setOtp(code); // Pre-fill for instant seamless developer testing
        setSuccessMsg(`OTP पाठवला गेला आहे! (Test OTP: ${code})`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'OTP पाठवण्यात त्रुटी आली. कृपया पुन्हा प्रयत्न करा.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!otp || otp.length !== 6) {
      setError('कृपया ६-अंकी OTP प्रविष्ट करा.');
      return;
    }

    try {
      setIsLoading(true);
      const res = await verifyOtp(mobile, otp);
      if (res.success) {
        if (!res.is_registered) {
          navigate(`/register?mobile=${mobile}`);
          return;
        }

        // Navigate based on user role
        const role = res.user?.role;
        if (role === 'worker') {
          navigate('/dashboard/worker');
        } else if (role === 'contractor') {
          navigate('/dashboard/contractor');
        } else if (role === 'admin' || role === 'superadmin') {
          navigate('/dashboard/admin');
        } else {
          navigate('/dashboard/customer');
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'चुकीचा OTP. कृपया पुन्हा प्रयत्न करा.');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick 1-Click Fast Login for Demonstration
  const quickLogin = async (quickMobile: string) => {
    setMobile(quickMobile);
    setIsLoading(true);
    setError(null);
    try {
      await sendOtp(quickMobile, 'login');
      const res = await verifyOtp(quickMobile, '123456');
      if (res.success) {
        const role = res.user?.role;
        if (role === 'worker') navigate('/dashboard/worker');
        else if (role === 'contractor') navigate('/dashboard/contractor');
        else if (role === 'admin' || role === 'superadmin') navigate('/dashboard/admin');
        else navigate('/dashboard/customer');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'लॉगिन अयशस्वी.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-8">
      <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-xl shadow-orange-500/5 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white mx-auto shadow-md">
            <HardHat className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            {t('nav.login')}
          </h1>
          <p className="text-xs text-gray-500">
            आपल्या मोबाईल क्रमांकावर पाठवलेल्या OTP द्वारे सुरक्षित लॉगिन करा
          </p>
        </div>

        {/* Notifications */}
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

        {/* Login Form */}
        <form onSubmit={isOtpSent ? handleVerifyOtp : handleSendOtp} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              नोंदणीकृत मोबाईल क्रमांक
            </label>
            <div className="relative">
              <input
                type="tel"
                maxLength={10}
                required
                disabled={isOtpSent}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                placeholder="उदा. ९८२२०००००१"
                className="w-full pl-9 pr-3 py-2.5 text-sm font-mono rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-gray-900"
              />
              <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
            </div>
          </div>

          {isOtpSent && (
            <div className="space-y-2 p-4 bg-orange-50/50 rounded-2xl border border-orange-100 animate-in fade-in duration-200">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-bold text-gray-800">
                  ६-अंकी OTP प्रविष्ट करा
                </label>
                {testOtp && (
                  <span className="text-[11px] font-mono text-orange-700 font-bold bg-orange-200/60 px-2 py-0.5 rounded">
                    Test OTP: {testOtp}
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full px-3 py-2.5 text-sm font-mono tracking-widest text-center rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-bold"
                />
              </div>
              <div className="flex justify-between items-center pt-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setIsOtpSent(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  मोबाईल क्रमांक बदला
                </button>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="text-orange-600 font-bold hover:underline"
                >
                  पुन्हा OTP पाठवा
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || (!isOtpSent && mobile.length !== 10)}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-sm shadow-md shadow-orange-600/30 transition-all disabled:opacity-50"
          >
            {isLoading
              ? 'प्रक्रिया सुरू आहे...'
              : isOtpSent
              ? 'सत्यापित करा व लॉगिन करा'
              : 'OTP मिळवा (Get OTP)'}
          </button>
        </form>

        {/* Quick Demo Logins Box */}
        <div className="pt-4 border-t border-gray-100 space-y-2">
          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider text-center">
            त्वरित चाचणी लॉगिन (Quick Test Accounts)
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => quickLogin('9822000001')}
              className="p-2 rounded-xl bg-gray-50 hover:bg-orange-50 hover:text-orange-700 border border-gray-200 text-left transition-colors font-medium"
            >
              <span className="block font-bold">कामगार (Worker)</span>
              <span className="text-[10px] text-gray-500">तुकाराम (पुणे)</span>
            </button>
            <button
              type="button"
              onClick={() => quickLogin('9822000002')}
              className="p-2 rounded-xl bg-gray-50 hover:bg-orange-50 hover:text-orange-700 border border-gray-200 text-left transition-colors font-medium"
            >
              <span className="block font-bold">ग्राहक (Customer)</span>
              <span className="text-[10px] text-gray-500">सुरेश (नाशिक)</span>
            </button>
            <button
              type="button"
              onClick={() => quickLogin('9822000003')}
              className="p-2 rounded-xl bg-gray-50 hover:bg-orange-50 hover:text-orange-700 border border-gray-200 text-left transition-colors font-medium"
            >
              <span className="block font-bold">कंत्राटदार (Contractor)</span>
              <span className="text-[10px] text-gray-500">साई इन्फ्रा (मुंबई)</span>
            </button>
            <button
              type="button"
              onClick={() => quickLogin('9999900000')}
              className="p-2 rounded-xl bg-gray-50 hover:bg-orange-50 hover:text-orange-700 border border-gray-200 text-left transition-colors font-medium"
            >
              <span className="block font-bold">सुपर ॲडमिन (Admin)</span>
              <span className="text-[10px] text-gray-500">कामगारहब व्यवस्थापक</span>
            </button>
          </div>
        </div>

        {/* Register link */}
        <div className="text-center pt-2 text-xs text-gray-500">
          नवीन वापरकर्ता आहात का?{' '}
          <Link to="/register" className="font-bold text-orange-600 hover:underline">
            येथे विनामूल्य नोंदणी करा
          </Link>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import {
  ShieldCheck,
  CheckCircle2,
  Users,
  Search,
  Phone,
  IndianRupee,
  Star,
  Award,
  ArrowRight,
  HardHat,
  HeartHandshake
} from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-semibold">
          <HeartHandshake className="w-4 h-4 text-orange-600" />
          <span>पारदर्शक व सुरक्षित रोजगार मंच</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
          महाकामगार कसे कार्य करते?
        </h1>
        <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
          महाराष्ट्रातील बांधकाम, विद्युत, प्लंबिंग, सुतार व शेती क्षेत्रातील कामगारांना दलालांशिवाय थेट कामाच्या संधी मिळवून देणारी आधुनिक प्रणाली.
        </p>
      </div>

      {/* 3 Step Workflow Graphic */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm space-y-4 relative">
          <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center font-extrabold text-2xl border border-orange-100">
            १
          </div>
          <h2 className="text-lg font-bold text-gray-900">
            कामगार शोधा व निवडा
          </h2>
          <p className="text-xs text-gray-600 leading-relaxed">
            आपल्या जिल्ह्यातील व तालुक्यातील कुशल कामगारांची यादी पहा. त्यांचा कामाचा अनुभव, दर आणि इतर ग्राहकांनी दिलेले ५-स्टार रेटिंग तपासा.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm space-y-4 relative">
          <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center font-extrabold text-2xl border border-orange-100">
            २
          </div>
          <h2 className="text-lg font-bold text-gray-900">
            थेट मागणी व तारीख निश्चिती
          </h2>
          <p className="text-xs text-gray-600 leading-relaxed">
            कामाचे स्वरूप, सुरू होण्याची तारीख आणि ठरलेला दैनिक दर निवडून थेट मागणी पाठवा. कामगार मोबाईलवर संपर्क करून मंजुरी देईल.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm space-y-4 relative">
          <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center font-extrabold text-2xl border border-orange-100">
            ३
          </div>
          <h2 className="text-lg font-bold text-gray-900">
            काम पूर्ण, थेट मजुरी व रेटिंग
          </h2>
          <p className="text-xs text-gray-600 leading-relaxed">
            काम समाधानकारक झाल्यावर कामगारास थेट संपूर्ण मजुरी अदा करा आणि इतर ग्राहकांच्या मार्गदर्शनासाठी प्रामाणिक अभिप्राय नोंदवा.
          </p>
        </div>
      </div>

      {/* Why Choose MahaKamgar */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            महाकामगारची मुख्य वैशिष्ट्ये
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            पारंपरिक अड्ड्यांवरील दलाली संपवून कामगारांना सन्मान आणि ग्राहकांना विश्वास
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
          <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <h3 className="font-bold text-sm text-white">१००% शासकीय ओळख पडताळणी</h3>
            <p className="text-slate-400 leading-relaxed">
              प्रत्येक कामगाराचे आधार कार्ड व शासकीय ओळखपत्र तपासून 'Verified Badge' दिला जातो.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2">
            <IndianRupee className="w-6 h-6 text-orange-400" />
            <h3 className="font-bold text-sm text-white">शून्य कमिशन (Zero Middlemen)</h3>
            <p className="text-slate-400 leading-relaxed">
              आम्ही कामगाराच्या मेहनतीच्या पैशातून किंवा ग्राहकाकडून कोणतेही छुपे कमिशन घेत नाही.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2">
            <Users className="w-6 h-6 text-blue-400" />
            <h3 className="font-bold text-sm text-white">कंत्राटदारांसाठी ग्रुप हायरिंग</h3>
            <p className="text-slate-400 leading-relaxed">
              मोठ्या बांधकाम प्रकल्पांसाठी एकाच वेळी १० ते १०० कामगारांची मागणी नोंदवण्याची विशेष सोय.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Bottom */}
      <div className="text-center pt-6 space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">
          आजच महाकामगार मंचावर सहभागी व्हा
        </h2>
        <div className="flex justify-center gap-4">
          <Link
            to="/workers"
            className="px-6 py-3 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md transition-all"
          >
            कामगार शोधा
          </Link>
          <Link
            to="/register"
            className="px-6 py-3 rounded-2xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold text-xs transition-colors"
          >
            कामगार म्हणून नोंदणी करा
          </Link>
        </div>
      </div>
    </div>
  );
};

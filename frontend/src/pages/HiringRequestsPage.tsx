import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { HiringRequest, Category, District } from '../types';
import api from '../services/api';
import {
  Briefcase,
  MapPin,
  Calendar,
  IndianRupee,
  Users,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  ArrowRight
} from 'lucide-react';

export const HiringRequestsPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const [requests, setRequests] = useState<HiringRequest[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Apply state
  const [applyingReqId, setApplyingReqId] = useState<number | null>(null);
  const [proposedWage, setProposedWage] = useState<number>(0);
  const [applyNotes, setApplyNotes] = useState('');
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchRequests = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory) params.append('category_id', selectedCategory);
      if (selectedDistrict) params.append('district_id', selectedDistrict);

      const res = await api.get(`/hiring-requests?${params.toString()}`);
      if (res.data.success) {
        setRequests(res.data.data.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const fetchMaster = async () => {
      try {
        const [catRes, distRes] = await Promise.all([
          api.get('/categories'),
          api.get('/geography/districts'),
        ]);
        if (catRes.data.success) setCategories(catRes.data.data);
        if (distRes.data.success) setDistricts(distRes.data.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchMaster();
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [selectedCategory, selectedDistrict]);

  const handleApply = async (reqId: number) => {
    setActionError(null);
    setActionSuccess(null);

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (user?.role !== 'worker') {
      setActionError('फक्त कामगारच या कामासाठी अर्ज करू शकतात.');
      return;
    }

    try {
      const res = await api.post(`/hiring-requests/${reqId}/apply`, {
        proposed_wage: proposedWage || undefined,
        notes: applyNotes || 'मी या कामासाठी इच्छुक आहे.',
      });

      if (res.data.success) {
        setActionSuccess(res.data.message);
        setApplyingReqId(null);
        fetchRequests();
      }
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'अर्ज करण्यात अडचण आली.');
    }
  };

  const isMarathi = language === 'mr';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs font-semibold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full mb-2">
            <Briefcase className="w-3.5 h-3.5" />
            <span>कामे व खुली भरती (Open Jobs & Group Contracts)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            कामाच्या चालू मागण्या
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            कंत्राटदार आणि ग्राहकांनी थेट पोस्ट केलेल्या कामांच्या जाहिरातींवर कामगारांनी थेट अर्ज करा
          </p>
        </div>

        <Link
          to={user?.role === 'contractor' ? '/dashboard/contractor' : '/dashboard/customer'}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-xs shadow-md shadow-orange-600/30 transition-all flex items-center space-x-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>नवीन मागणी पोस्ट करा</span>
        </Link>
      </div>

      {/* Notifications */}
      {actionError && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center space-x-3 text-xs text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}
      {actionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center space-x-3 text-xs text-emerald-800">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-medium"
          >
            <option value="">सर्व कामाचे प्रकार (Categories)</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {isMarathi ? c.marathi_name || c.name : c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-medium"
          >
            <option value="">सर्व जिल्हे (Districts)</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {isMarathi ? d.marathi_name : d.name}
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs text-gray-500 font-medium">
          एकूण {requests.length} उपलब्ध कामे
        </span>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="text-center py-16">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-gray-500">कामे लोड होत आहेत...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center text-gray-400 text-xs">
          सध्या कोणतीही खुली मागणी उपलब्ध नाही.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {requests.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-lg transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-orange-50 text-orange-700 border border-orange-100 mb-1.5">
                      {isMarathi ? req.category?.marathi_name || req.category?.name : req.category?.name}
                    </span>
                    <h3 className="text-base font-bold text-gray-900 leading-snug">
                      {req.title}
                    </h3>
                  </div>

                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0 flex items-center space-x-1">
                    <Users className="w-3.5 h-3.5" />
                    <span>{req.workers_needed} कामगार</span>
                  </span>
                </div>

                <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">
                  {req.description}
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 py-3 border-y border-gray-50">
                  <div className="flex items-center space-x-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span className="truncate">{req.taluka?.name}, {req.district?.name}</span>
                  </div>

                  <div className="flex items-center space-x-1.5 justify-end">
                    <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span>{new Date(req.start_date).toLocaleDateString('mr-IN')} ({req.duration_days} दिवस)</span>
                  </div>
                </div>
              </div>

              {/* Bottom Wage and Apply Action */}
              <div className="pt-2 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider block">ऑफर दैनिक मजुरी</span>
                  <div className="flex items-baseline text-gray-900 font-extrabold text-base">
                    <IndianRupee className="w-3.5 h-3.5 text-gray-600 inline" />
                    <span>{Math.round(Number(req.offered_wage))}</span>
                    <span className="text-xs font-normal text-gray-500 ml-0.5">/ दिवस</span>
                  </div>
                </div>

                {applyingReqId === req.id ? (
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      placeholder="आपला दर (₹)"
                      value={proposedWage || ''}
                      onChange={(e) => setProposedWage(Number(e.target.value))}
                      className="w-24 px-2 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-1 focus:ring-orange-500"
                    />
                    <button
                      onClick={() => handleApply(req.id)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 shadow-sm"
                    >
                      पाठवा
                    </button>
                    <button
                      onClick={() => setApplyingReqId(null)}
                      className="px-2 py-1.5 text-xs text-gray-400 hover:text-gray-600"
                    >
                      रद्द
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Link
                      to={`/hiring-requests/${req.id}`}
                      className="px-3 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold text-xs"
                    >
                      {t('hiring.details')}
                    </Link>
                    <button
                      onClick={() => {
                        setApplyingReqId(req.id);
                        setProposedWage(Number(req.offered_wage));
                      }}
                      className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-sm shadow-orange-600/30 transition-all flex items-center space-x-1"
                    >
                      <span>अर्ज करा (Apply)</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

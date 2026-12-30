import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { HiringRequest, Category, District, Taluka } from '../../types';
import api from '../../services/api';
import {
  Building2,
  Users,
  Briefcase,
  PlusCircle,
  Calendar,
  IndianRupee,
  MapPin,
  CheckCircle2,
  AlertCircle,
  X
} from 'lucide-react';

export const ContractorDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [metrics, setMetrics] = useState<any>(null);
  const [openRequirements, setOpenRequirements] = useState<HiringRequest[]>([]);
  const [allRequirements, setAllRequirements] = useState<HiringRequest[]>([]);
  const [reqFilter, setReqFilter] = useState<'open' | 'all'>('open');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [postSuccess, setPostSuccess] = useState<string | null>(null);

  // New Job Post Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [talukaId, setTalukaId] = useState('');
  const [workAddress, setWorkAddress] = useState('');
  const [startDate, setStartDate] = useState('');
  const [durationDays, setDurationDays] = useState(10);
  const [offeredWage, setOfferedWage] = useState(850);
  const [workersNeeded, setWorkersNeeded] = useState(5);

  const [categories, setCategories] = useState<Category[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [talukas, setTalukas] = useState<Taluka[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchContractorData = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/contractor/dashboard');
      if (res.data.success) {
        setMetrics(res.data.data.metrics);
        setOpenRequirements(res.data.data.open_requirements || []);
        setAllRequirements(res.data.data.all_requirements || res.data.data.open_requirements || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'कंत्राटदार डॅशबोर्ड माहिती मिळवण्यात अडचण आली.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchContractorData();
  }, []);

  // Fetch categories and districts for post modal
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

  // Fetch talukas when district changes
  useEffect(() => {
    if (!districtId) {
      setTalukas([]);
      setTalukaId('');
      return;
    }
    const fetchTalukas = async () => {
      const res = await api.get(`/geography/districts/${districtId}/talukas`);
      if (res.data.success) setTalukas(res.data.data);
    };
    fetchTalukas();
  }, [districtId]);

  const handlePostRequirement = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      setIsSubmitting(true);
      const res = await api.post('/hiring-requests', {
        title,
        description,
        category_id: categoryId,
        district_id: districtId,
        taluka_id: talukaId,
        work_address: workAddress,
        start_date: startDate,
        duration_days: durationDays,
        offered_wage: offeredWage,
        workers_needed: workersNeeded,
        request_type: workersNeeded > 1 ? 'group' : 'individual',
      });

      if (res.data.success) {
        setPostSuccess('कामाची मोठी मागणी यशस्वीरित्या प्रसिद्ध झाली!');
        setPostModalOpen(false);
        fetchContractorData();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'मागणी नोंदवण्यात अडचण आली.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm text-gray-500">कंत्राटदार डॅशबोर्ड लोड होत आहे...</p>
      </div>
    );
  }

  const isMarathi = language === 'mr';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center space-x-1 text-xs font-semibold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full mb-2">
            <Building2 className="w-3.5 h-3.5" />
            <span>कंत्राटदार व व्यावसायिक केंद्र (Contractor Center)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {user?.business_name || user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            बांधकाम व प्रकल्प स्थळांसाठी कुशल कामगार व कारागिरांची घाऊक भरती (Bulk Hiring)
          </p>
        </div>

        <button
          onClick={() => setPostModalOpen(true)}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-xs shadow-md shadow-orange-600/30 transition-all flex items-center space-x-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>मोठी मागणी नोंदवा (Post Requirement)</span>
        </button>
      </div>

      {postSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center space-x-3 text-xs text-emerald-800">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          <span>{postSuccess}</span>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="text-2xl font-extrabold text-orange-600">
            {metrics?.open_requirements || 0}
          </div>
          <div className="text-xs text-gray-500 mt-1 font-medium">चालू जाहिराती (Open Posts)</div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="text-2xl font-extrabold text-blue-600">
            {metrics?.workers_needed || 0}
          </div>
          <div className="text-xs text-gray-500 mt-1 font-medium">आवश्यक कामगार संख्या</div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="text-2xl font-extrabold text-emerald-600">
            {metrics?.workers_confirmed || 0}
          </div>
          <div className="text-xs text-gray-500 mt-1 font-medium">भरती झालेले कामगार</div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="text-2xl font-extrabold text-purple-600">
            {metrics?.active_contracts || 0}
          </div>
          <div className="text-xs text-gray-500 mt-1 font-medium">सक्रिय कॉन्ट्रॅक्ट्स</div>
        </div>
      </div>

      {/* Open Requirements Table */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <h2 className="text-lg font-bold text-gray-900">
            माझ्या कामगार मागण्या ({reqFilter === 'open' ? openRequirements.length : allRequirements.length})
          </h2>
          <div className="flex space-x-2 text-xs font-bold">
            <button
              onClick={() => setReqFilter('open')}
              className={`px-3 py-1.5 rounded-xl ${reqFilter === 'open' ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              खुल्या ({openRequirements.length})
            </button>
            <button
              onClick={() => setReqFilter('all')}
              className={`px-3 py-1.5 rounded-xl ${reqFilter === 'all' ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              सर्व ({allRequirements.length})
            </button>
          </div>
        </div>

        {(reqFilter === 'open' ? openRequirements : allRequirements).length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-xs">
            सध्या कोणतीही मागणी नोंदवलेली नाही.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(reqFilter === 'open' ? openRequirements : allRequirements).map((req) => (
              <div key={req.id} className="p-5 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-gray-900">{req.title}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 shrink-0">
                    {req.workers_needed} कामगार हवेत
                  </span>
                </div>

                <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                  {req.description}
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 pt-2 border-t border-gray-200">
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span>{req.taluka?.name}, {req.district?.name}</span>
                  </div>
                  <div className="flex items-center space-x-1 font-bold text-gray-900 justify-end">
                    <IndianRupee className="w-3.5 h-3.5 text-gray-700" />
                    <span>₹{Math.round(Number(req.offered_wage))}/दिवस</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <span className="text-orange-700 font-bold bg-orange-100/60 px-2.5 py-1 rounded-lg">
                    {req.applications_count || 0} कामगारांचे अर्ज आले
                  </span>
                  <Link
                    to={`/hiring-requests/${req.id}`}
                    className="text-orange-600 font-bold hover:underline"
                  >
                    तपशील व अर्ज पहा →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Post Requirement Modal */}
      {postModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100">
            <div className="bg-gradient-to-r from-orange-600 to-amber-600 px-6 py-4 text-white flex items-center justify-between">
              <h2 className="text-base font-bold">मोठी कामगार मागणी नोंदवा</h2>
              <button
                onClick={() => setPostModalOpen(false)}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostRequirement} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  मागणी शीर्षक <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="उदा. ५ गवंडी आणि १० मदतनीस हवेत - कात्रज साईट"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    कामाचा प्रवर्ग <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  >
                    <option value="">प्रवर्ग निवडा</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {isMarathi ? c.marathi_name || c.name : c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    कामगार संख्या <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    required
                    value={workersNeeded}
                    onChange={(e) => setWorkersNeeded(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    जिल्हा <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={districtId}
                    onChange={(e) => setDistrictId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  >
                    <option value="">जिल्हा निवडा</option>
                    {districts.map((d) => (
                      <option key={d.id} value={d.id}>{isMarathi ? d.marathi_name : d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    तालुका <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    disabled={!districtId}
                    value={talukaId}
                    onChange={(e) => setTalukaId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 disabled:opacity-50"
                  >
                    <option value="">तालुका निवडा</option>
                    {talukas.map((tItem) => (
                      <option key={tItem.id} value={tItem.id}>{isMarathi ? tItem.marathi_name : tItem.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    दैनिक मजुरी दर (₹/दिवस) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="300"
                    step="50"
                    required
                    value={offeredWage}
                    onChange={(e) => setOfferedWage(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    कालावधी (दिवस) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    required
                    value={durationDays}
                    onChange={(e) => setDurationDays(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  काम सुरू होण्याची तारीख <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={startDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  साईटचा पत्ता <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  value={workAddress}
                  onChange={(e) => setWorkAddress(e.target.value)}
                  placeholder="उदा. साईट पत्ता, रोड, लँडमार्क..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 resize-none"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  कामाचे सविस्तर वर्णन <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="कामाचे स्वरूप, वेळ, जेवणाची सोय, इत्यादी तपशील लिहा..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 resize-none"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPostModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  रद्द करा
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md disabled:opacity-50"
                >
                  {isSubmitting ? 'नोंदवत आहे...' : 'मागणी प्रसिद्ध करा'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

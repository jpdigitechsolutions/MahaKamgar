import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Booking, WorkerProfile, Review, Category, District, Taluka, Skill } from '../../types';
import api from '../../services/api';
import { ComplaintModal } from '../../components/common/ComplaintModal';
import {
  Briefcase,
  Clock,
  IndianRupee,
  Star,
  CheckCircle2,
  XCircle,
  Play,
  Calendar,
  AlertCircle,
  ShieldCheck,
  Image as ImageIcon,
  FileText,
  Trash2,
  AlertTriangle,
  Upload,
  History
} from 'lucide-react';

export const WorkerDashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { t, language } = useLanguage();

  const [activeTab, setActiveTab] = useState<'bookings' | 'profile' | 'portfolio_kyc' | 'reviews'>('bookings');
  const [metrics, setMetrics] = useState<any>(null);
  const [profile, setProfile] = useState<WorkerProfile | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [recentReviews, setRecentReviews] = useState<Review[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Complaint & History state
  const [complaintBooking, setComplaintBooking] = useState<Booking | null>(null);
  const [expandedHistoryId, setExpandedHistoryId] = useState<number | null>(null);

  // Master data for profile editor
  const [categories, setCategories] = useState<Category[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [talukas, setTalukas] = useState<Taluka[]>([]);
  const [availableSkills, setAvailableSkills] = useState<Skill[]>([]);

  // Profile edit form state
  const [categoryId, setCategoryId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [talukaId, setTalukaId] = useState('');
  const [villageCity, setVillageCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [experienceYears, setExperienceYears] = useState(1);
  const [dailyWage, setDailyWage] = useState(700);
  const [hourlyWage, setHourlyWage] = useState(120);
  const [monthlyWage, setMonthlyWage] = useState(0);
  const [workingRadiusKm, setWorkingRadiusKm] = useState(25);
  const [isNegotiable, setIsNegotiable] = useState(true);
  const [aboutMe, setAboutMe] = useState('');
  const [selectedSkillIds, setSelectedSkillIds] = useState<number[]>([]);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Portfolio upload form
  const [portfolioTitle, setPortfolioTitle] = useState('');
  const [portfolioFile, setPortfolioFile] = useState<File | null>(null);
  const [isUploadingPortfolio, setIsUploadingPortfolio] = useState(false);

  // KYC upload form
  const [docType, setDocType] = useState('aadhaar');
  const [docNumber, setDocNumber] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/worker/dashboard');
      if (res.data.success) {
        const p: WorkerProfile = res.data.data.profile;
        setMetrics(res.data.data.metrics);
        setProfile(p);
        setRecentBookings(res.data.data.recent_bookings || []);
        setRecentReviews(res.data.data.recent_reviews || []);
        setApplications(res.data.data.applications || []);

        // Sync form state from profile
        setCategoryId(String(p.category_id || ''));
        setDistrictId(String(p.district_id || ''));
        setTalukaId(String(p.taluka_id || ''));
        setVillageCity(p.village_city || '');
        setPinCode(p.pin_code || '');
        setExperienceYears(p.experience_years || 0);
        setDailyWage(Number(p.daily_wage) || 700);
        setHourlyWage(Number(p.hourly_wage) || 0);
        setMonthlyWage(Number(p.monthly_wage) || 0);
        setWorkingRadiusKm(p.working_radius_km || 25);
        setIsNegotiable(Boolean(p.is_wage_negotiable));
        setAboutMe(p.about_me || '');
        setSelectedSkillIds((p.skills || []).map((s) => s.id));
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'डॅशबोर्ड डेटा मिळवण्यात अडचण आली.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const fetchMaster = async () => {
      try {
        const [catRes, distRes] = await Promise.all([
          api.get('/categories?include_skills=1'),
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
    if (!districtId) {
      setTalukas([]);
      return;
    }
    api.get(`/geography/districts/${districtId}/talukas`).then((res) => {
      if (res.data.success) setTalukas(res.data.data);
    });
  }, [districtId]);

  useEffect(() => {
    const cat = categories.find((c) => String(c.id) === String(categoryId));
    setAvailableSkills(cat?.skills || []);
  }, [categoryId, categories]);

  const handleBookingResponse = async (bookingId: number, action: 'accept' | 'reject') => {
    setError(null);
    setActionSuccess(null);
    try {
      const res = await api.post(`/bookings/${bookingId}/respond`, {
        action,
        reason: action === 'reject' ? 'कामगाराने काम नाकारले' : null,
      });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        fetchDashboardData();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'कृती अयशस्वी.');
    }
  };

  const handleStatusChange = async (bookingId: number, nextStatus: string) => {
    setError(null);
    setActionSuccess(null);
    try {
      const res = await api.post(`/bookings/${bookingId}/status`, {
        status: nextStatus,
        comment: `कामगार कृती: ${nextStatus}`,
      });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        fetchDashboardData();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'स्थिती बदलण्यात अडचण आली.');
    }
  };

  const handleToggleAvailability = async (newStatus: string) => {
    setError(null);
    setActionSuccess(null);
    try {
      const res = await api.put('/worker/profile', {
        availability_status: newStatus,
      });
      if (res.data.success) {
        setActionSuccess('उपलब्धता स्थिती अद्यतनित केली.');
        fetchDashboardData();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'उपलब्धता बदलता आली नाही.');
    }
  };

  const handleSaveProfileAndSkills = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setActionSuccess(null);
    try {
      setIsSavingProfile(true);
      await api.put('/worker/profile', {
        category_id: Number(categoryId),
        district_id: Number(districtId),
        taluka_id: Number(talukaId),
        village_city: villageCity,
        pin_code: pinCode,
        experience_years: experienceYears,
        daily_wage: dailyWage,
        hourly_wage: hourlyWage || null,
        monthly_wage: monthlyWage || null,
        working_radius_km: workingRadiusKm,
        is_wage_negotiable: isNegotiable,
        about_me: aboutMe,
      });
      await api.post('/worker/skills', { skills: selectedSkillIds });
      setActionSuccess(t('worker.profile_updated'));
      await fetchDashboardData();
      await refreshUser();
    } catch (err: any) {
      setError(err.response?.data?.message || t('common.error'));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleUploadPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portfolioFile) return;
    setError(null);
    setActionSuccess(null);
    try {
      setIsUploadingPortfolio(true);
      const fd = new FormData();
      fd.append('image', portfolioFile);
      if (portfolioTitle) fd.append('title', portfolioTitle);
      const res = await api.post('/worker/portfolio', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setPortfolioTitle('');
        setPortfolioFile(null);
        fetchDashboardData();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || t('common.error'));
    } finally {
      setIsUploadingPortfolio(false);
    }
  };

  const handleDeletePortfolio = async (portfolioId: number) => {
    setError(null);
    setActionSuccess(null);
    try {
      const res = await api.delete(`/worker/portfolio/${portfolioId}`);
      if (res.data.success) {
        setActionSuccess(res.data.message);
        fetchDashboardData();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || t('common.error'));
    }
  };

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile) return;
    setError(null);
    setActionSuccess(null);
    try {
      setIsUploadingDoc(true);
      const fd = new FormData();
      fd.append('document_type', docType);
      if (docNumber) fd.append('document_number', docNumber);
      fd.append('document_file', docFile);
      const res = await api.post('/worker/documents', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setDocNumber('');
        setDocFile(null);
        fetchDashboardData();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || t('common.error'));
    } finally {
      setIsUploadingDoc(false);
    }
  };

  const toggleSkill = (id: number) => {
    setSelectedSkillIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm text-gray-500">{t('common.loading')}</p>
      </div>
    );
  }

  const isAvailable = profile?.availability_status === 'available_now';
  const isMarathi = language === 'mr';
  const baseStorageUrl = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/api\/v1\/?$/, '');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Welcome Banner */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 mb-2 flex-wrap gap-1">
            <span className="inline-flex items-center space-x-1 text-xs font-semibold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full">
              <Briefcase className="w-3.5 h-3.5" />
              <span>{t('worker.control_center')}</span>
            </span>
            <span
              className={`inline-flex items-center space-x-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                profile?.verification_status === 'verified'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : profile?.verification_status === 'rejected'
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>KYC: {profile?.verification_status?.toUpperCase()}</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {t('common.hello')}, {user?.name}!
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            {isMarathi ? profile?.category?.marathi_name || profile?.category?.name : profile?.category?.name} •{' '}
            {isMarathi ? profile?.taluka?.marathi_name || profile?.taluka?.name : profile?.taluka?.name},{' '}
            {isMarathi ? profile?.district?.marathi_name || profile?.district?.name : profile?.district?.name} •{' '}
            Profile {profile?.profile_completion_percentage || 40}%
          </p>
        </div>

        {/* Live Availability Toggle */}
        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200/80 flex items-center space-x-4 shrink-0">
          <div>
            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">
              {t('worker.current_status')}
            </span>
            <span className="text-xs font-extrabold text-gray-900">
              {isAvailable ? t('card.available') : t('card.busy')}
            </span>
          </div>

          <button
            onClick={() =>
              handleToggleAvailability(isAvailable ? 'currently_working' : 'available_now')
            }
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
              isAvailable
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-amber-600 hover:bg-amber-700 text-white'
            }`}
          >
            {isAvailable ? t('worker.mark_busy') : t('worker.mark_available')}
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center space-x-3 text-xs text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {actionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center space-x-3 text-xs text-emerald-800">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="w-10 h-10 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mb-3">
            <Clock className="w-5 h-5" />
          </div>
          <div className="text-2xl font-extrabold text-gray-900">{metrics?.pending_requests || 0}</div>
          <div className="text-xs text-gray-500 mt-1 font-medium">{t('worker.pending_inquiries')}</div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
            <Briefcase className="w-5 h-5" />
          </div>
          <div className="text-2xl font-extrabold text-gray-900">{metrics?.active_jobs || 0}</div>
          <div className="text-xs text-gray-500 mt-1 font-medium">{t('worker.active_jobs')}</div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div className="text-2xl font-extrabold text-gray-900">₹{metrics?.total_earnings || 0}</div>
          <div className="text-xs text-gray-500 mt-1 font-medium">{t('worker.total_earnings')}</div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
            <Star className="w-5 h-5" />
          </div>
          <div className="text-2xl font-extrabold text-gray-900 flex items-center space-x-1">
            <span>{Number(metrics?.average_rating || 0).toFixed(1)}</span>
            <span className="text-xs font-normal text-gray-400">/ 5</span>
          </div>
          <div className="text-xs text-gray-500 mt-1 font-medium">
            {metrics?.total_reviews || 0} {t('card.reviews')}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 space-x-3 sm:space-x-6 text-xs sm:text-sm font-bold overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('bookings')}
          className={`py-2 px-2 border-b-2 whitespace-nowrap ${
            activeTab === 'bookings' ? 'border-orange-600 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          {t('worker.tab_bookings')} ({recentBookings.length})
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`py-2 px-2 border-b-2 whitespace-nowrap ${
            activeTab === 'profile' ? 'border-orange-600 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          {t('worker.tab_profile')}
        </button>
        <button
          onClick={() => setActiveTab('portfolio_kyc')}
          className={`py-2 px-2 border-b-2 whitespace-nowrap ${
            activeTab === 'portfolio_kyc' ? 'border-orange-600 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          {t('worker.tab_portfolio_kyc')}
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`py-2 px-2 border-b-2 whitespace-nowrap ${
            activeTab === 'reviews' ? 'border-orange-600 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          {t('worker.tab_reviews')} ({recentReviews.length})
        </button>
      </div>

      {/* TAB 1: Bookings & Applications */}
      {activeTab === 'bookings' && (
        <div className="space-y-8">
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h2 className="text-lg font-bold text-gray-900">{t('worker.bookings_heading')}</h2>
              <span className="text-xs text-gray-500 font-medium">{recentBookings.length}</span>
            </div>

            {recentBookings.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-xs">{t('worker.no_bookings')}</div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentBookings.map((b) => (
                  <div key={b.id} className="py-4 space-y-3">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
                            {b.booking_number}
                          </span>
                          <h3 className="text-sm font-bold text-gray-900">{b.work_title}</h3>
                        </div>

                        <div className="flex items-center space-x-4 text-xs text-gray-500 flex-wrap">
                          <span className="flex items-center space-x-1">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{new Date(b.start_date).toLocaleDateString('mr-IN')} ({b.duration_days}d)</span>
                          </span>
                          <span className="flex items-center space-x-1 font-bold text-gray-900">
                            <IndianRupee className="w-3.5 h-3.5" />
                            <span>{Math.round(Number(b.daily_wage))}/day (₹{Math.round(Number(b.total_estimated_amount))})</span>
                          </span>
                          {b.customer && (
                            <span className="text-gray-600">
                              <b>{b.customer.name}</b> ({b.customer.mobile})
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 flex-wrap gap-1 shrink-0">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            b.status === 'pending'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : b.status === 'accepted'
                              ? 'bg-blue-50 text-blue-800 border border-blue-200'
                              : b.status === 'in_progress'
                              ? 'bg-purple-50 text-purple-800 border border-purple-200'
                              : b.status === 'completed'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : b.status === 'disputed'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {t(`status.${b.status}`)}
                        </span>

                        {b.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleBookingResponse(b.id, 'accept')}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{t('worker.accept')}</span>
                            </button>
                            <button
                              onClick={() => handleBookingResponse(b.id, 'reject')}
                              className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center space-x-1"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>{t('worker.reject')}</span>
                            </button>
                          </>
                        )}

                        {b.status === 'accepted' && (
                          <button
                            onClick={() => handleStatusChange(b.id, 'in_progress')}
                            className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center space-x-1"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>{t('worker.start_work')}</span>
                          </button>
                        )}

                        {b.status === 'in_progress' && (
                          <button
                            onClick={() => handleStatusChange(b.id, 'completed')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{t('worker.complete_work')}</span>
                          </button>
                        )}

                        {['accepted', 'in_progress', 'completed'].includes(b.status) && (
                          <button
                            onClick={() => setComplaintBooking(b)}
                            className="px-2.5 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center space-x-1"
                            title={t('complaint.raise_btn')}
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>{t('complaint.raise_btn')}</span>
                          </button>
                        )}

                        {b.status_history && b.status_history.length > 0 && (
                          <button
                            onClick={() => setExpandedHistoryId(expandedHistoryId === b.id ? null : b.id)}
                            className="p-1.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50"
                            title="Timeline"
                          >
                            <History className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {expandedHistoryId === b.id && b.status_history && (
                      <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100 text-xs space-y-1.5">
                        {b.status_history.map((h) => (
                          <div key={h.id} className="flex items-center justify-between text-gray-600">
                            <span>
                              <b className="uppercase text-gray-800">{h.to_status}</b>
                              {h.comment ? ` — ${h.comment}` : ''}
                            </span>
                            <span className="text-[10px] text-gray-400">
                              {new Date(h.created_at).toLocaleString('mr-IN')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Worker Job Applications */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-900">{t('worker.my_applications')}</h2>
              <Link to="/hiring-requests" className="text-xs font-bold text-orange-600 hover:underline">
                {t('nav.hiring_requests')} →
              </Link>
            </div>
            {applications.length === 0 ? (
              <p className="text-xs text-gray-400 py-4">{t('worker.no_applications')}</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {applications.map((app) => (
                  <div key={app.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <Link
                        to={`/hiring-requests/${app.hiring_request_id}`}
                        className="font-bold text-gray-900 hover:text-orange-600"
                      >
                        {app.hiring_request?.title}
                      </Link>
                      <div className="text-gray-500">
                        {app.hiring_request?.customer?.business_name || app.hiring_request?.customer?.name} • ₹{Math.round(Number(app.proposed_wage || app.hiring_request?.offered_wage || 0))}/day
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full font-bold uppercase text-[10px] bg-orange-50 text-orange-700 border border-orange-100">
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Edit Profile & Skills */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfileAndSkills} className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
            {t('worker.edit_profile_heading')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{isMarathi ? c.marathi_name || c.name : c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">District</label>
              <select
                value={districtId}
                onChange={(e) => setDistrictId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>{isMarathi ? d.marathi_name : d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Taluka</label>
              <select
                value={talukaId}
                onChange={(e) => setTalukaId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
              >
                {talukas.map((tl) => (
                  <option key={tl.id} value={tl.id}>{isMarathi ? tl.marathi_name : tl.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Village / City</label>
              <input
                type="text"
                value={villageCity}
                onChange={(e) => setVillageCity(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">PIN Code</label>
              <input
                type="text"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Experience (Years)</label>
              <input
                type="number"
                min="0"
                max="50"
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Radius (km)</label>
              <input
                type="number"
                min="1"
                max="200"
                value={workingRadiusKm}
                onChange={(e) => setWorkingRadiusKm(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Daily Wage (₹)</label>
              <input
                type="number"
                min="100"
                value={dailyWage}
                onChange={(e) => setDailyWage(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Hourly Wage (₹)</label>
              <input
                type="number"
                min="0"
                value={hourlyWage}
                onChange={(e) => setHourlyWage(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Monthly Wage (₹)</label>
              <input
                type="number"
                min="0"
                value={monthlyWage}
                onChange={(e) => setMonthlyWage(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200"
              />
            </div>
          </div>

          <label className="flex items-center space-x-2 text-xs font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={isNegotiable}
              onChange={(e) => setIsNegotiable(e.target.checked)}
              className="rounded text-orange-600"
            />
            <span>Wage is negotiable</span>
          </label>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">About Me / Work Bio</label>
            <textarea
              rows={3}
              value={aboutMe}
              onChange={(e) => setAboutMe(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-gray-200"
            />
          </div>

          {availableSkills.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-2">{t('worker.select_skills')}</label>
              <div className="flex flex-wrap gap-2">
                {availableSkills.map((sk) => {
                  const active = selectedSkillIds.includes(sk.id);
                  return (
                    <button
                      type="button"
                      key={sk.id}
                      onClick={() => toggleSkill(sk.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-orange-600 text-white border-orange-600'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {isMarathi ? sk.marathi_name || sk.name : sk.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSavingProfile}
              className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-sm disabled:opacity-50"
            >
              {isSavingProfile ? t('common.submitting') : t('worker.save_profile')}
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: Portfolio & KYC */}
      {activeTab === 'portfolio_kyc' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Portfolio Upload & Gallery */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
              <ImageIcon className="w-5 h-5 text-orange-600" />
              <span>{t('worker.portfolio_heading')}</span>
            </h2>

            <form onSubmit={handleUploadPortfolio} className="space-y-3 p-4 rounded-2xl bg-gray-50 border border-gray-100">
              <input
                type="text"
                placeholder={t('worker.portfolio_title_placeholder')}
                value={portfolioTitle}
                onChange={(e) => setPortfolioTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white"
              />
              <input
                type="file"
                required
                accept="image/*"
                onChange={(e) => setPortfolioFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-gray-600"
              />
              <button
                type="submit"
                disabled={isUploadingPortfolio || !portfolioFile}
                className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold flex items-center space-x-1.5 disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingPortfolio ? t('common.submitting') : t('worker.upload_photo')}</span>
              </button>
            </form>

            <div className="grid grid-cols-2 gap-3">
              {(profile?.portfolios || []).map((item) => (
                <div key={item.id} className="relative rounded-2xl overflow-hidden border border-gray-200 group">
                  <img
                    src={`${baseStorageUrl}/storage/${item.image_path}`}
                    alt={item.title || 'Portfolio'}
                    className="w-full h-32 object-cover"
                  />
                  <div className="p-2 bg-white flex items-center justify-between text-[11px]">
                    <span className="truncate font-semibold text-gray-700">{item.title}</span>
                    <button
                      type="button"
                      onClick={() => handleDeletePortfolio(item.id)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* KYC Documents Upload & Status */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
              <FileText className="w-5 h-5 text-emerald-600" />
              <span>{t('worker.kyc_heading')}</span>
            </h2>

            {profile?.rejection_reason && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                <b>Rejection Note:</b> {profile.rejection_reason}
              </div>
            )}

            <form onSubmit={handleUploadDocument} className="space-y-3 p-4 rounded-2xl bg-gray-50 border border-gray-100">
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white"
              >
                <option value="aadhaar">Aadhaar Card</option>
                <option value="voter_id">Voter ID</option>
                <option value="driving_license">Driving License</option>
                <option value="pan">PAN Card</option>
                <option value="trade_certificate">Trade Certificate</option>
              </select>
              <input
                type="text"
                placeholder="Document Number (e.g. XXXX-XXXX-1234)"
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-white font-mono"
              />
              <input
                type="file"
                required
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-gray-600"
              />
              <button
                type="submit"
                disabled={isUploadingDoc || !docFile}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-1.5 disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingDoc ? t('common.submitting') : t('worker.upload_doc')}</span>
              </button>
            </form>

            <div className="space-y-2">
              {(profile?.documents || []).map((doc) => (
                <div key={doc.id} className="p-3 rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold uppercase text-gray-800">{doc.document_type}</span>
                    {doc.document_number && <span className="text-gray-500 ml-2 font-mono">{doc.document_number}</span>}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      doc.verification_status === 'verified'
                        ? 'bg-emerald-100 text-emerald-700'
                        : doc.verification_status === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {doc.verification_status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Reviews */}
      {activeTab === 'reviews' && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
            {t('worker.tab_reviews')}
          </h2>

          {recentReviews.length === 0 ? (
            <p className="text-xs text-gray-400 py-4">अद्याप नवीन अभिप्राय नाहीत.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentReviews.map((r) => (
                <div key={r.id} className="p-4 rounded-2xl bg-gray-50/70 border border-gray-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-800">{r.customer?.name}</span>
                    <div className="flex items-center space-x-1 text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className={`w-3 h-3 ${r.rating >= s ? 'fill-amber-400' : 'text-gray-200'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 italic">"{r.review_text}"</p>
                  <span className="text-[10px] text-gray-400 block">
                    {new Date(r.created_at).toLocaleDateString('mr-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ComplaintModal
        booking={complaintBooking}
        isOpen={!!complaintBooking}
        onClose={() => setComplaintBooking(null)}
        onSuccess={fetchDashboardData}
      />
    </div>
  );
};

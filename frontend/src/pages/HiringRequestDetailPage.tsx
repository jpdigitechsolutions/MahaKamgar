import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { HiringRequest } from '../types';
import api from '../services/api';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  IndianRupee,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Star,
  ShieldCheck,
  Briefcase,
  BookmarkCheck
} from 'lucide-react';

export const HiringRequestDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const [requestData, setRequestData] = useState<HiringRequest | null>(null);
  const [myApplication, setMyApplication] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Worker apply form
  const [proposedWage, setProposedWage] = useState<number>(0);
  const [applyNotes, setApplyNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDetail = async () => {
    try {
      setIsLoading(true);
      const res = await api.get(`/hiring-requests/${id}`);
      if (res.data.success) {
        setRequestData(res.data.data);
        setMyApplication(res.data.my_application || null);
        setProposedWage(Number(res.data.data.offered_wage) || 700);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || t('common.error'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchDetail();
  }, [id]);

  const handleWorkerApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setActionMsg(null);
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      setIsSubmitting(true);
      const res = await api.post(`/hiring-requests/${id}/apply`, {
        proposed_wage: proposedWage,
        notes: applyNotes || 'मी या कामासाठी उपलब्ध आहे.',
      });
      if (res.data.success) {
        setActionMsg(res.data.message);
        fetchDetail();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || t('common.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRespondToApplicant = async (applicationId: number, action: 'shortlist' | 'accept' | 'reject') => {
    setError(null);
    setActionMsg(null);
    try {
      const res = await api.post(`/hiring-requests/${id}/applications/${applicationId}/respond`, {
        action,
      });
      if (res.data.success) {
        setActionMsg(res.data.message);
        fetchDetail();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || t('common.error'));
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs text-gray-500">{t('common.loading')}</p>
      </div>
    );
  }

  if (!requestData) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-sm font-bold text-red-600">{error || 'Hiring request not found'}</p>
        <Link to="/hiring-requests" className="inline-block px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold">
          {t('nav.hiring_requests')}
        </Link>
      </div>
    );
  }

  const isMarathi = language === 'mr';
  const isOwner = user && user.id === requestData.customer_id;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <Link
          to={isOwner && user?.role === 'contractor' ? '/dashboard/contractor' : '/hiring-requests'}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-gray-500 hover:text-orange-600"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('common.back')}</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center space-x-2 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {actionMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center space-x-2 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Main Job Info Card */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row justify-between gap-4 border-b border-gray-100 pb-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-orange-50 text-orange-700 border border-orange-100">
                {isMarathi ? requestData.category?.marathi_name || requestData.category?.name : requestData.category?.name}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  requestData.status === 'open'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {requestData.status.toUpperCase()}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">{requestData.title}</h1>
            <p className="text-xs text-gray-500">
              {t('hiring.posted_by')}: <b className="text-gray-800">{requestData.customer?.business_name || requestData.customer?.name}</b>
            </p>
          </div>

          <div className="bg-orange-50/70 border border-orange-100 rounded-2xl p-4 shrink-0 min-w-[200px]">
            <div className="text-[11px] text-gray-500 uppercase font-bold">{t('hiring.offered_wage')}</div>
            <div className="text-2xl font-extrabold text-orange-700 flex items-center mt-0.5">
              <IndianRupee className="w-5 h-5" />
              <span>{Math.round(Number(requestData.offered_wage))}</span>
              <span className="text-xs font-normal text-gray-500 ml-1">{t('card.per_day')}</span>
            </div>
            <div className="text-xs font-bold text-gray-700 mt-2 flex items-center space-x-1">
              <Users className="w-3.5 h-3.5 text-orange-600" />
              <span>{requestData.workers_confirmed} / {requestData.workers_needed} {t('hiring.confirmed')}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-bold text-gray-900">{t('hiring.description')}</h2>
          <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">{requestData.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-gray-100 text-xs">
            <div className="flex items-start space-x-2">
              <MapPin className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-gray-400 block">{t('hiring.location')}</span>
                <span className="font-bold text-gray-800">
                  {requestData.work_address}, {isMarathi ? requestData.taluka?.marathi_name : requestData.taluka?.name}, {isMarathi ? requestData.district?.marathi_name : requestData.district?.name}
                </span>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <Calendar className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-gray-400 block">{t('booking.start_date')}</span>
                <span className="font-bold text-gray-800">
                  {new Date(requestData.start_date).toLocaleDateString('mr-IN')} ({requestData.duration_days} days)
                </span>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <Briefcase className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-gray-400 block">{t('hiring.applicants')}</span>
                <span className="font-bold text-gray-800">{requestData.applications_count ?? requestData.applications?.length ?? 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Worker Apply Box (if not owner & request is open) */}
      {!isOwner && requestData.status === 'open' && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-gray-900">{t('hiring.apply_title')}</h2>
          {myApplication ? (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{t('hiring.already_applied')} (Status: <b className="uppercase">{myApplication.status}</b>)</span>
              </div>
              <span className="font-bold">₹{Math.round(Number(myApplication.proposed_wage || requestData.offered_wage))}</span>
            </div>
          ) : (
            <form onSubmit={handleWorkerApply} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">{t('hiring.proposed_wage')} (₹)</label>
                <input
                  type="number"
                  min="100"
                  required
                  value={proposedWage}
                  onChange={(e) => setProposedWage(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">{t('hiring.notes')}</label>
                <input
                  type="text"
                  value={applyNotes}
                  onChange={(e) => setApplyNotes(e.target.value)}
                  placeholder={t('hiring.notes_placeholder')}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-sm disabled:opacity-50"
              >
                {isSubmitting ? t('common.submitting') : t('hiring.apply_btn')}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Owner Applicants Management Section */}
      {isOwner && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-gray-900">
              {t('hiring.applicants_list')} ({requestData.applications?.length || 0})
            </h2>
          </div>

          {!requestData.applications || requestData.applications.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8">{t('hiring.no_applicants')}</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {requestData.applications.map((app) => {
                const wp = app.worker?.worker_profile;
                return (
                  <div key={app.id} className="py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <Link
                          to={wp ? `/workers/${wp.id}` : '#'}
                          className="text-sm font-bold text-gray-900 hover:text-orange-600"
                        >
                          {app.worker?.name}
                        </Link>
                        {wp?.verification_status === 'verified' && (
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        )}
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-gray-100 text-gray-700">
                          {app.status}
                        </span>
                      </div>

                      <div className="text-xs text-gray-500 flex items-center space-x-3 flex-wrap">
                        <span>{app.worker?.mobile}</span>
                        {wp && (
                          <>
                            <span>• {wp.category?.name} ({wp.experience_years} yrs)</span>
                            <span className="flex items-center space-x-0.5">
                              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                              <span>{Number(wp.average_rating || 0).toFixed(1)}</span>
                            </span>
                          </>
                        )}
                        <span className="font-bold text-gray-900">
                          • Proposed: ₹{Math.round(Number(app.proposed_wage || requestData.offered_wage))}/day
                        </span>
                      </div>
                      {app.notes && <p className="text-xs text-gray-600 italic">"{app.notes}"</p>}
                    </div>

                    {['applied', 'shortlisted'].includes(app.status) && requestData.status === 'open' && (
                      <div className="flex items-center space-x-2 shrink-0">
                        {app.status === 'applied' && (
                          <button
                            onClick={() => handleRespondToApplicant(app.id, 'shortlist')}
                            className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold flex items-center space-x-1"
                          >
                            <BookmarkCheck className="w-3.5 h-3.5" />
                            <span>{t('hiring.shortlist')}</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleRespondToApplicant(app.id, 'accept')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{t('hiring.accept_hire')}</span>
                        </button>
                        <button
                          onClick={() => handleRespondToApplicant(app.id, 'reject')}
                          className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center space-x-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{t('hiring.reject')}</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

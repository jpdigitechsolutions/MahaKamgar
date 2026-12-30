import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Booking, HiringRequest } from '../../types';
import api from '../../services/api';
import { ReviewModal } from '../../components/common/ReviewModal';
import { ComplaintModal } from '../../components/common/ComplaintModal';
import {
  Calendar,
  IndianRupee,
  Star,
  CheckCircle2,
  AlertCircle,
  User as UserIcon,
  Search,
  PlusCircle,
  Phone,
  AlertTriangle,
  History
} from 'lucide-react';

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [metrics, setMetrics] = useState<any>(null);
  const [recentPosts, setRecentPosts] = useState<HiringRequest[]>([]);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [selectedBookingForReview, setSelectedBookingForReview] = useState<Booking | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [complaintBooking, setComplaintBooking] = useState<Booking | null>(null);
  const [expandedHistoryId, setExpandedHistoryId] = useState<number | null>(null);

  const fetchCustomerData = async () => {
    try {
      setIsLoading(true);
      const [dashRes, bookRes] = await Promise.all([
        api.get('/customer/dashboard'),
        api.get('/customer/bookings'),
      ]);

      if (dashRes.data.success) {
        setMetrics(dashRes.data.data.metrics);
        setRecentPosts(dashRes.data.data.recent_hiring_requests || []);
      }
      if (bookRes.data.success) {
        setAllBookings(bookRes.data.data.data || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'डॅशबोर्ड माहिती मिळवण्यात अडचण आली.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerData();
  }, []);

  const handleUpdateStatus = async (bookingId: number, status: string) => {
    setError(null);
    setActionSuccess(null);
    try {
      const res = await api.post(`/bookings/${bookingId}/status`, {
        status,
        comment: `ग्राहक कृती: ${status}`,
      });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        fetchCustomerData();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'स्थिती बदलण्यात अडचण आली.');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm text-gray-500">{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center space-x-1 text-xs font-semibold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full mb-2">
            <UserIcon className="w-3.5 h-3.5" />
            <span>{t('customer.dashboard_title')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {t('common.welcome')}, {user?.name}!
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            {t('customer.dashboard_subtitle')}
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <Link
            to="/workers"
            className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-1.5"
          >
            <Search className="w-4 h-4" />
            <span>{t('nav.find_workers')}</span>
          </Link>
          <Link
            to="/hiring-requests"
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold text-xs transition-colors flex items-center space-x-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t('nav.hiring_requests')}</span>
          </Link>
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

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="text-2xl font-extrabold text-orange-600">{metrics?.active_bookings || 0}</div>
          <div className="text-xs text-gray-500 mt-1 font-medium">{t('customer.active_bookings')}</div>
        </div>
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="text-2xl font-extrabold text-emerald-600">{metrics?.completed_bookings || 0}</div>
          <div className="text-xs text-gray-500 mt-1 font-medium">{t('customer.completed_bookings')}</div>
        </div>
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="text-2xl font-extrabold text-gray-900">₹{metrics?.total_spent || 0}</div>
          <div className="text-xs text-gray-500 mt-1 font-medium">{t('customer.total_spent')}</div>
        </div>
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
          <div className="text-2xl font-extrabold text-blue-600">{metrics?.hiring_requests_count || 0}</div>
          <div className="text-xs text-gray-500 mt-1 font-medium">{t('customer.hiring_posts')}</div>
        </div>
      </div>

      {/* Bookings List */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <h2 className="text-lg font-bold text-gray-900">{t('customer.my_bookings')}</h2>
          <span className="text-xs text-gray-500 font-medium">{allBookings.length}</span>
        </div>

        {allBookings.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-xs space-y-3">
            <p>{t('customer.no_bookings')}</p>
            <Link to="/workers" className="inline-block px-4 py-2 rounded-xl bg-orange-600 text-white font-bold text-xs">
              {t('nav.find_workers')}
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {allBookings.map((b) => (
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
                      {b.worker && (
                        <span className="text-gray-700 flex items-center space-x-1">
                          <span><b>{b.worker.name}</b></span>
                          <a href={`tel:${b.worker.mobile}`} className="text-orange-600 hover:underline flex items-center space-x-0.5">
                            <Phone className="w-3 h-3 ml-1" />
                            <span>{b.worker.mobile}</span>
                          </a>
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

                    {b.status === 'in_progress' && (
                      <button
                        onClick={() => handleUpdateStatus(b.id, 'completed')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t('worker.complete_work')}</span>
                      </button>
                    )}

                    {b.status === 'completed' && !b.review && (
                      <button
                        onClick={() => {
                          setSelectedBookingForReview(b);
                          setReviewModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center space-x-1"
                      >
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span>{t('customer.give_review')}</span>
                      </button>
                    )}

                    {b.status === 'completed' && b.review && (
                      <span className="text-xs font-semibold text-emerald-600 flex items-center space-x-1">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{b.review.rating}★</span>
                      </span>
                    )}

                    {['pending', 'accepted'].includes(b.status) && (
                      <button
                        onClick={() => handleUpdateStatus(b.id, 'cancelled')}
                        className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold"
                      >
                        {t('common.cancel')}
                      </button>
                    )}

                    {['accepted', 'in_progress', 'completed'].includes(b.status) && (
                      <button
                        onClick={() => setComplaintBooking(b)}
                        className="px-2.5 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center space-x-1"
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

      {/* Recent Hiring Posts */}
      {recentPosts.length > 0 && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
            {t('customer.hiring_posts')}
          </h2>
          <div className="divide-y divide-gray-100">
            {recentPosts.map((req) => (
              <div key={req.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                <div>
                  <Link to={`/hiring-requests/${req.id}`} className="font-bold text-gray-900 hover:text-orange-600">
                    {req.title}
                  </Link>
                  <div className="text-gray-500">
                    {req.workers_confirmed}/{req.workers_needed} confirmed • {req.applications_count || 0} applicants
                  </div>
                </div>
                <Link to={`/hiring-requests/${req.id}`} className="text-orange-600 font-bold hover:underline">
                  {t('hiring.details')} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      <ReviewModal
        booking={selectedBookingForReview}
        isOpen={reviewModalOpen}
        onClose={() => {
          setReviewModalOpen(false);
          setSelectedBookingForReview(null);
        }}
        onSuccess={fetchCustomerData}
      />

      <ComplaintModal
        booking={complaintBooking}
        isOpen={!!complaintBooking}
        onClose={() => setComplaintBooking(null)}
        onSuccess={fetchCustomerData}
      />
    </div>
  );
};

import React, { useState } from 'react';
import { WorkerProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { X, Calendar, MapPin, IndianRupee, CheckCircle2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface DirectHireModalProps {
  worker: WorkerProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (booking: any) => void;
}

export const DirectHireModal: React.FC<DirectHireModalProps> = ({
  worker,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { t, language } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [workTitle, setWorkTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [durationDays, setDurationDays] = useState(1);
  const [dailyWage, setDailyWage] = useState<number>(0);
  const [workAddress, setWorkAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<any>(null);

  // Initialize wage when worker opens
  React.useEffect(() => {
    if (worker) {
      setDailyWage(Number(worker.daily_wage) || 750);
      setWorkTitle(`${worker.category?.name || 'काम'} संदर्भातील काम`);
      // Default tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setStartDate(tomorrow.toISOString().split('T')[0]);
    }
  }, [worker]);

  if (!isOpen || !worker) return null;

  const totalAmount = dailyWage * durationDays;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!workTitle.trim() || !startDate || !workAddress.trim()) {
      setError('कृपया सर्व आवश्यक माहिती भरा.');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await api.post('/bookings/direct-hire', {
        worker_id: worker.user_id,
        work_title: workTitle,
        start_date: startDate,
        duration_days: durationDays,
        daily_wage: dailyWage,
        work_address: workAddress,
        district_id: worker.district_id,
        taluka_id: worker.taluka_id,
      });

      if (res.data.success) {
        setBookingSuccess(res.data.data);
        if (onSuccess) onSuccess(res.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'मागणी नोंदवण्यात त्रुटी आली. कृपया पुन्हा प्रयत्न करा.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-600 to-amber-600 px-6 py-5 text-white flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-200">
              {t('booking.direct_hire')}
            </span>
            <h2 className="text-lg font-bold">{worker.user?.name}</h2>
          </div>
          <button
            onClick={() => {
              setBookingSuccess(null);
              onClose();
            }}
            className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {bookingSuccess ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">
              बुकिंग यशस्वीरित्या नोंदवली गेली!
            </h3>
            <p className="text-sm text-gray-600">
              बुकिंग क्रमांक:{' '}
              <span className="font-mono font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
                {bookingSuccess.booking_number}
              </span>
            </p>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              कामगारास आपल्या मागणीचा एसएमएस / संदेश पाठवला आहे. कामगाराने मागणी स्वीकारताच आपणास सूचित केले जाईल.
            </p>
            <div className="pt-4 flex justify-center space-x-3">
              <button
                onClick={() => {
                  setBookingSuccess(null);
                  onClose();
                  navigate('/dashboard/customer');
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-orange-600 text-white hover:bg-orange-700 transition-colors"
              >
                माझ्या बुकिंग्स पहा
              </button>
              <button
                onClick={() => {
                  setBookingSuccess(null);
                  onClose();
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
              >
                बंद करा
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-2 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                कामाचे शीर्षक / प्रकार <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={workTitle}
                onChange={(e) => setWorkTitle(e.target.value)}
                placeholder="उदा. २ बेडरूम वायरिंग, बाथरूम पाईप दुरुस्ती..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('booking.start_date')} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="date"
                    required
                    value={startDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                  />
                  <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {t('booking.duration')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  required
                  value={durationDays}
                  onChange={(e) => setDurationDays(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t('booking.wage_rate')} (₹) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="100"
                  step="50"
                  required
                  value={dailyWage}
                  onChange={(e) => setDailyWage(Number(e.target.value))}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-bold text-gray-900"
                />
                <IndianRupee className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t('booking.address')} <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={2}
                value={workAddress}
                onChange={(e) => setWorkAddress(e.target.value)}
                placeholder="घर / साईट क्रमांक, गल्ली, लँडमार्क आणि तालुका..."
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 resize-none"
              ></textarea>
            </div>

            {/* Total Estimated Box */}
            <div className="bg-orange-50/70 border border-orange-100 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-orange-800 font-medium block">
                  {t('booking.total_cost')} ({durationDays} दिवस)
                </span>
                <span className="text-xs text-gray-500">
                  कामाच्या शेवटच्या दिवशी थेट कामगारास देय
                </span>
              </div>
              <div className="text-xl font-extrabold text-orange-700 flex items-center">
                <IndianRupee className="w-5 h-5 inline" />
                <span>{totalAmount}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                रद्द करा
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-xs font-bold text-white shadow-md shadow-orange-600/30 transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'नोंदणी करत आहे...' : t('booking.confirm_hire')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

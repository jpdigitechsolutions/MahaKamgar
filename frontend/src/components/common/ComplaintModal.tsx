import React, { useState } from 'react';
import { Booking } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import { X, AlertTriangle, CheckCircle2, AlertCircle } from 'lucide-react';

interface ComplaintModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ComplaintModal: React.FC<ComplaintModalProps> = ({
  booking,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { t } = useLanguage();
  const [category, setCategory] = useState('wage_dispute');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketNumber, setTicketNumber] = useState<string | null>(null);

  if (!isOpen || !booking) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!description.trim()) {
      setError(t('complaint.desc_required'));
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await api.post(`/bookings/${booking.id}/complaint`, {
        complaint_category: category,
        description,
      });

      if (res.data.success) {
        setTicketNumber(res.data.data?.ticket_number || 'TKT');
        if (onSuccess) onSuccess();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || t('common.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setTicketNumber(null);
    setDescription('');
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-100">
        <div className="bg-red-600 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5" />
            <h2 className="text-base font-bold">{t('complaint.title')}</h2>
          </div>
          <button
            onClick={resetAndClose}
            className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {ticketNumber ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">{t('complaint.submitted_title')}</h3>
            <p className="text-xs text-gray-600">
              {t('complaint.ticket_label')}:{' '}
              <span className="font-mono font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                {ticketNumber}
              </span>
            </p>
            <button
              onClick={resetAndClose}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800"
            >
              {t('common.close')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-xl border border-gray-100">
              <span className="font-mono font-bold text-gray-800">{booking.booking_number}</span> — {booking.work_title}
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-2 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t('complaint.category')}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              >
                <option value="wage_dispute">{t('complaint.cat_wage')}</option>
                <option value="work_quality">{t('complaint.cat_quality')}</option>
                <option value="no_show">{t('complaint.cat_noshow')}</option>
                <option value="misconduct">{t('complaint.cat_misconduct')}</option>
                <option value="other">{t('complaint.cat_other')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {t('complaint.description')} <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t('complaint.placeholder')}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 resize-none"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-bold text-white shadow-sm disabled:opacity-50"
              >
                {isSubmitting ? t('common.submitting') : t('complaint.submit')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { WorkerProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { Star, ShieldCheck, MapPin, Briefcase, IndianRupee, ArrowRight } from 'lucide-react';

interface WorkerCardProps {
  worker: WorkerProfile;
  onHireClick?: (worker: WorkerProfile) => void;
}

export const WorkerCard: React.FC<WorkerCardProps> = ({ worker, onHireClick }) => {
  const { language, t } = useLanguage();

  const isMarathi = language === 'mr';
  const categoryName = isMarathi
    ? worker.category?.marathi_name || worker.category?.name
    : worker.category?.name;

  const districtName = isMarathi
    ? worker.district?.marathi_name || worker.district?.name
    : worker.district?.name;

  const talukaName = isMarathi
    ? worker.taluka?.marathi_name || worker.taluka?.name
    : worker.taluka?.name;

  const isVerified = worker.verification_status === 'verified';
  const isAvailable = worker.availability_status === 'available_now';

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1">
      <div>
        {/* Top Header: Badge & Status */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                {worker.user?.name ? worker.user.name.charAt(0) : 'W'}
              </div>
              {isVerified && (
                <div
                  className="absolute -bottom-1 -right-1 bg-emerald-600 text-white rounded-full p-0.5 shadow border-2 border-white"
                  title={t('card.verified')}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
              )}
            </div>

            <div>
              <h3 className="text-base font-bold text-gray-900 group-hover:text-orange-600 transition-colors line-clamp-1">
                {worker.user?.name}
              </h3>
              <div className="flex items-center space-x-1.5 mt-0.5">
                <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold bg-orange-50 text-orange-700 border border-orange-100">
                  {categoryName}
                </span>
                <span className="text-[11px] text-gray-500">
                  {worker.experience_years} {t('card.exp')}
                </span>
              </div>
            </div>
          </div>

          {/* Availability badge */}
          <div className="shrink-0">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${
                isAvailable
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                  isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              ></span>
              {isAvailable ? t('card.available') : t('card.busy')}
            </span>
          </div>
        </div>

        {/* Location & Rating */}
        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 py-3 border-y border-gray-50 my-3">
          <div className="flex items-center space-x-1 text-gray-500 truncate">
            <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span className="truncate">{talukaName ? `${talukaName}, ` : ''}{districtName}</span>
          </div>

          <div className="flex items-center justify-end space-x-1">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="font-bold text-gray-900">{Number(worker.average_rating || 0).toFixed(1)}</span>
            <span className="text-gray-400">({worker.total_reviews})</span>
          </div>
        </div>

        {/* Skills Snippet */}
        {worker.skills && worker.skills.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {worker.skills.slice(0, 3).map((s) => (
              <span
                key={s.id}
                className="px-2 py-0.5 rounded-md text-[10px] bg-gray-50 text-gray-600 border border-gray-100"
              >
                {isMarathi ? s.marathi_name || s.name : s.name}
              </span>
            ))}
            {worker.skills.length > 3 && (
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-gray-50 text-gray-400">
                +{worker.skills.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Bio snippet */}
        {worker.about_me && (
          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-4">
            {worker.about_me}
          </p>
        )}
      </div>

      {/* Bottom Wage and Action Buttons */}
      <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
        <div>
          <span className="text-[11px] text-gray-400 uppercase tracking-wider block">दैनिक दर</span>
          <div className="flex items-baseline text-gray-900 font-extrabold text-base">
            <IndianRupee className="w-3.5 h-3.5 text-gray-600 inline" />
            <span>{Math.round(Number(worker.daily_wage))}</span>
            <span className="text-xs font-normal text-gray-500 ml-0.5">{t('card.per_day')}</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            to={`/workers/${worker.id}`}
            className="p-2 rounded-xl text-gray-600 hover:text-orange-600 hover:bg-orange-50 border border-gray-200 transition-colors"
            title={t('card.view_profile')}
          >
            <ArrowRight className="w-4 h-4" />
          </Link>

          {onHireClick && (
            <button
              onClick={() => onHireClick(worker)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 shadow-sm shadow-orange-600/30 transition-all hover:shadow"
            >
              {t('card.hire_now')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

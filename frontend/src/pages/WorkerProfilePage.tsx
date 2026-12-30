import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { WorkerProfile, Review } from '../types';
import api from '../services/api';
import { DirectHireModal } from '../components/common/DirectHireModal';
import {
  Star,
  ShieldCheck,
  MapPin,
  Briefcase,
  IndianRupee,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Share2,
  Image as ImageIcon
} from 'lucide-react';

export const WorkerProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, language } = useLanguage();

  const [worker, setWorker] = useState<WorkerProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hireModalOpen, setHireModalOpen] = useState(false);

  useEffect(() => {
    const fetchWorkerDetails = async () => {
      try {
        setIsLoading(true);
        const res = await api.get(`/workers/${id}`);
        if (res.data.success) {
          setWorker(res.data.data.worker);
          setReviews(res.data.data.reviews || []);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'कामगाराची माहिती मिळवण्यात त्रुटी आली.');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchWorkerDetails();
    }
  }, [id]);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm text-gray-500">कामगाराची प्रोफाईल लोड होत आहे...</p>
      </div>
    );
  }

  if (error || !worker) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="text-red-500 text-lg font-bold">कामगार आढळला नाही</div>
        <p className="text-xs text-gray-500">{error}</p>
        <Link
          to="/workers"
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>सर्व कामगार पहा</span>
        </Link>
      </div>
    );
  }

  const isMarathi = language === 'mr';
  const categoryName = isMarathi ? worker.category?.marathi_name || worker.category?.name : worker.category?.name;
  const districtName = isMarathi ? worker.district?.marathi_name || worker.district?.name : worker.district?.name;
  const talukaName = isMarathi ? worker.taluka?.marathi_name || worker.taluka?.name : worker.taluka?.name;
  const isVerified = worker.verification_status === 'verified';
  const isAvailable = worker.availability_status === 'available_now';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <div>
        <Link
          to="/workers"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-gray-500 hover:text-orange-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>कामगार यादीकडे परत जा</span>
        </Link>
      </div>

      {/* Main Profile Card */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
            <div className="relative">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white text-3xl font-extrabold shadow-md">
                {worker.user?.name.charAt(0) || 'W'}
              </div>
              {isVerified && (
                <div
                  className="absolute -bottom-2 -right-2 bg-emerald-600 text-white rounded-full p-1.5 shadow-md border-2 border-white"
                  title="शासकीय ओळख पडताळणी पूर्ण (KYC Verified)"
                >
                  <ShieldCheck className="w-5 h-5" />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                  {worker.user?.name}
                </h1>
                {isVerified && (
                  <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t('card.verified')}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-3 text-xs text-gray-600 flex-wrap">
                <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 font-bold border border-orange-100">
                  {categoryName}
                </span>
                <span className="flex items-center space-x-1 text-gray-500">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>{worker.experience_years} {t('card.exp')}</span>
                </span>
                <span className="flex items-center space-x-1 text-gray-500">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{worker.village_city}, {talukaName}, {districtName}</span>
                </span>
              </div>

              {/* Rating */}
              <div className="flex items-center space-x-2 pt-1">
                <div className="flex items-center space-x-1 text-amber-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        Math.round(Number(worker.average_rating || 0)) >= star
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-gray-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-extrabold text-gray-900">
                  {Number(worker.average_rating || 0).toFixed(1)}
                </span>
                <span className="text-xs text-gray-400">
                  ({worker.total_reviews} ग्राहक अभिप्राय)
                </span>
              </div>
            </div>
          </div>

          {/* Right: Direct Hire Action Box */}
          <div className="bg-orange-50/60 border border-orange-100 rounded-2xl p-5 w-full md:w-64 space-y-3 shrink-0">
            <div>
              <span className="text-[11px] text-gray-500 uppercase tracking-wider block">दैनिक मजुरी दर</span>
              <div className="flex items-baseline text-gray-900 font-extrabold text-2xl">
                <IndianRupee className="w-5 h-5 text-gray-700 inline" />
                <span>{Math.round(Number(worker.daily_wage))}</span>
                <span className="text-xs font-normal text-gray-500 ml-1">{t('card.per_day')}</span>
              </div>
              {worker.hourly_wage && (
                <div className="text-xs text-gray-500 mt-0.5">
                  ताशी दर: ₹{Math.round(Number(worker.hourly_wage))} / तास
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-orange-200/60">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                  isAvailable
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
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

            <button
              onClick={() => setHireModalOpen(true)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-sm shadow-md shadow-orange-600/30 transition-all text-center block"
            >
              {t('card.hire_now')}
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Details & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: About & Skills */}
        <div className="lg:col-span-2 space-y-6">
          {/* About Me */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900">
              कामगाराबद्दल माहिती (About Worker)
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
              {worker.about_me || 'या कामगाराने अद्याप सविस्तर माहिती प्रविष्ट केलेली नाही.'}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-gray-100 text-xs">
              <div>
                <span className="text-gray-400 block">काम करण्याची कक्षा</span>
                <span className="font-bold text-gray-800 mt-0.5 block">{worker.working_radius_km} किमी (Radius)</span>
              </div>
              <div>
                <span className="text-gray-400 block">दर वाटाघाटी</span>
                <span className="font-bold text-gray-800 mt-0.5 block">
                  {worker.is_wage_negotiable ? 'होय (चर्चा शक्य)' : 'निश्चित दर'}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block">पडताळणी स्थिती</span>
                <span className="font-bold text-gray-800 mt-0.5 block">
                  {worker.verification_status === 'verified'
                    ? worker.verified_at
                      ? new Date(worker.verified_at).toLocaleDateString('mr-IN')
                      : 'सत्यापित'
                    : worker.verification_status === 'pending'
                    ? 'प्रलंबित (Pending)'
                    : 'असत्यापित'}
                </span>
              </div>
            </div>
          </div>

          {/* Trade Skills Competencies */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900">
              कामाची कौशल्ये व प्राविण्य (Skills & Expertise)
            </h2>
            <div className="flex flex-wrap gap-2">
              {worker.skills && worker.skills.length > 0 ? (
                worker.skills.map((skill) => (
                  <span
                    key={skill.id}
                    className="px-3.5 py-1.5 rounded-xl bg-orange-50 text-orange-800 border border-orange-100 text-xs font-semibold"
                  >
                    {isMarathi ? skill.marathi_name || skill.name : skill.name}
                  </span>
                ))
              ) : (
                <span className="text-xs text-gray-400">कौशल्ये लवकरच जोडली जातील.</span>
              )}
            </div>
          </div>

          {/* Work Portfolio Gallery */}
          {worker.portfolios && worker.portfolios.length > 0 && (
            <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
                <ImageIcon className="w-5 h-5 text-orange-600" />
                <span>पूर्ण केलेल्या कामांचे फोटो (Work Portfolio)</span>
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {worker.portfolios.map((item) => {
                  const baseStorageUrl = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/api\/v1\/?$/, '');
                  const imgUrl = item.image_path.startsWith('http')
                    ? item.image_path
                    : `${baseStorageUrl}/storage/${item.image_path}`;
                  return (
                    <div key={item.id} className="group relative rounded-2xl overflow-hidden border border-gray-100 bg-gray-50">
                      <img
                        src={imgUrl}
                        alt={item.title || 'Work sample'}
                        className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {item.title && (
                        <div className="p-2 text-[11px] font-semibold text-gray-700 truncate bg-white">
                          {item.title}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Customer Reviews Section */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h2 className="text-lg font-bold text-gray-900">
                ग्राहकांचे अभिप्राय ({reviews.length})
              </h2>
              <div className="flex items-center space-x-1 text-sm font-bold text-gray-800">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>{Number(worker.average_rating || 0).toFixed(1)} / 5</span>
              </div>
            </div>

            {reviews.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">
                या कामगारासाठी अद्याप नवीन अभिप्राय नाहीत. काम पूर्ण झाल्यावर पहिला अभिप्राय नोंदवा!
              </p>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-2xl bg-gray-50/70 border border-gray-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-7 h-7 rounded-full bg-orange-200 text-orange-800 text-xs font-bold flex items-center justify-center">
                          {rev.customer?.name.charAt(0) || 'C'}
                        </div>
                        <span className="text-xs font-bold text-gray-800">{rev.customer?.name}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-amber-400">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${rev.rating >= s ? 'fill-amber-400' : 'text-gray-200'}`}
                          />
                        ))}
                      </div>
                    </div>
                    {rev.review_text && (
                      <p className="text-xs text-gray-600 leading-relaxed italic">
                        "{rev.review_text}"
                      </p>
                    )}
                    <span className="text-[10px] text-gray-400 block">
                      {new Date(rev.created_at).toLocaleDateString('mr-IN')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: KYC Verified Proofs & Safety */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-gray-900 flex items-center space-x-2">
              <ShieldCheck className={`w-4 h-4 ${isVerified ? 'text-emerald-600' : 'text-amber-500'}`} />
              <span>पडताळणी तपशील (KYC Status)</span>
            </h3>

            {isVerified ? (
              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center space-x-2.5 text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>मोबाईल क्रमांक ओटीपी द्वारे प्रमाणित</span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center space-x-2.5 text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>ओळखपत्र (KYC) टीमकडून तपासले</span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center space-x-2.5 text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>स्थानिक रहिवासी पत्ता प्रमाणित</span>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
                <div className="font-bold">
                  {worker.verification_status === 'pending'
                    ? 'ओळखपत्र पडताळणी प्रलंबित आहे (Pending Review)'
                    : worker.verification_status === 'rejected'
                    ? 'ओळखपत्र पडताळणी नाकारली आहे'
                    : 'ओळखपत्र अद्याप अपलोड केलेले नाही'}
                </div>
                <p className="text-[11px] text-amber-700">
                  मोबाईल क्रमांक सत्यापित आहे. कामगाराने सादर केलेल्या कागदपत्रांची पडताळणी अद्याप पूर्ण झालेली नाही.
                </p>
              </div>
            )}
          </div>

          {/* Safety Notice */}
          <div className="bg-slate-900 text-slate-300 rounded-3xl p-6 shadow-sm space-y-3 text-xs leading-relaxed">
            <h4 className="font-bold text-white text-sm">ग्राहकांसाठी सुरक्षा सूचना</h4>
            <p>
              १. कामाचे स्वरूप आणि दर काम सुरू करण्यापूर्वीच स्पष्ट करा.
            </p>
            <p>
              २. काम समाधानकारक पूर्ण झाल्यानंतरच ठरलेली मजुरी द्या.
            </p>
            <p>
              ३. काही अडचण किंवा वाद निर्माण झाल्यास आपल्या डॅशबोर्डवरून तक्रार नोंदवा किंवा support@jpdigitechsolutions.com वर संपर्क साधा.
            </p>
          </div>
        </div>
      </div>

      {/* Direct Hire Modal */}
      <DirectHireModal
        worker={worker}
        isOpen={hireModalOpen}
        onClose={() => setHireModalOpen(false)}
      />
    </div>
  );
};

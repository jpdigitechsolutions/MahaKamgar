import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Category, District, Taluka, WorkerProfile } from '../types';
import api from '../services/api';
import { WorkerCard } from '../components/common/WorkerCard';
import { DirectHireModal } from '../components/common/DirectHireModal';
import {
  Search,
  MapPin,
  Briefcase,
  ShieldCheck,
  CheckCircle,
  Users,
  Award,
  ArrowRight,
  Sparkles,
  Zap,
  Building,
  Droplet,
  Hammer,
  Paintbrush,
  Sprout,
  Flame,
  Truck,
  Wrench,
  Clock
} from 'lucide-react';

const categoryIconMap: Record<string, React.ReactNode> = {
  'Building': <Building className="w-6 h-6" />,
  'Zap': <Zap className="w-6 h-6" />,
  'Droplet': <Droplet className="w-6 h-6" />,
  'Hammer': <Hammer className="w-6 h-6" />,
  'Paintbrush': <Paintbrush className="w-6 h-6" />,
  'Sprout': <Sprout className="w-6 h-6" />,
  'Flame': <Flame className="w-6 h-6" />,
  'Sparkles': <Sparkles className="w-6 h-6" />,
  'Truck': <Truck className="w-6 h-6" />,
  'Wrench': <Wrench className="w-6 h-6" />,
};

export const HomePage: React.FC = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [talukas, setTalukas] = useState<Taluka[]>([]);
  const [featuredWorkers, setFeaturedWorkers] = useState<WorkerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search filter states
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedTaluka, setSelectedTaluka] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Direct hire modal state
  const [selectedWorkerForHire, setSelectedWorkerForHire] = useState<WorkerProfile | null>(null);
  const [hireModalOpen, setHireModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, distRes, featRes] = await Promise.all([
          api.get('/categories'),
          api.get('/geography/districts'),
          api.get('/workers/featured'),
        ]);

        if (catRes.data.success) setCategories(catRes.data.data);
        if (distRes.data.success) setDistricts(distRes.data.data);
        if (featRes.data.success) setFeaturedWorkers(featRes.data.data);
      } catch (err) {
        console.error('Failed to load home page data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Fetch talukas when district changes
  useEffect(() => {
    if (!selectedDistrict) {
      setTalukas([]);
      setSelectedTaluka('');
      return;
    }

    const fetchTalukas = async () => {
      try {
        const res = await api.get(`/geography/districts/${selectedDistrict}/talukas`);
        if (res.data.success) {
          setTalukas(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load talukas:', err);
      }
    };

    fetchTalukas();
  }, [selectedDistrict]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedCategory) params.append('category_id', selectedCategory);
    if (selectedDistrict) params.append('district_id', selectedDistrict);
    if (selectedTaluka) params.append('taluka_id', selectedTaluka);
    if (searchQuery.trim()) params.append('search', searchQuery.trim());
    navigate(`/workers?${params.toString()}`);
  };

  const isMarathi = language === 'mr';

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-orange-50/60 via-amber-50/30 to-white pt-10 pb-16 md:pt-16 md:pb-24 border-b border-orange-100/50">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-gradient-to-br from-orange-200/40 to-amber-200/20 blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-gradient-to-tr from-amber-200/30 to-orange-200/20 blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto space-y-5">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-orange-100/80 border border-orange-200 text-orange-800 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-orange-600" />
              <span>{t('hero.badge')}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight">
              {t('hero.title_start')}{' '}
              <span className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 bg-clip-text text-transparent">
                {t('hero.title_highlight')}
              </span>{' '}
              {t('hero.title_end')}
            </h1>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-2xl mx-auto">
              {t('hero.subtitle')}
            </p>
          </div>

          {/* Search Box Card */}
          <div className="mt-10 max-w-5xl mx-auto bg-white rounded-3xl p-4 sm:p-6 shadow-xl shadow-orange-500/5 border border-orange-100/80">
            <form onSubmit={handleHeroSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                {/* Category Selector */}
                <div className="relative">
                  <label className="block text-[11px] font-bold text-gray-500 mb-1 uppercase tracking-wider">
                    कामाचा प्रकार (Category)
                  </label>
                  <div className="relative">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50/50 hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 appearance-none font-medium text-gray-800 cursor-pointer"
                    >
                      <option value="">{t('search.all_categories')}</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {isMarathi ? c.marathi_name || c.name : c.name}
                        </option>
                      ))}
                    </select>
                    <Briefcase className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>

                {/* District Selector */}
                <div className="relative">
                  <label className="block text-[11px] font-bold text-gray-500 mb-1 uppercase tracking-wider">
                    जिल्हा (District)
                  </label>
                  <div className="relative">
                    <select
                      value={selectedDistrict}
                      onChange={(e) => setSelectedDistrict(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50/50 hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 appearance-none font-medium text-gray-800 cursor-pointer"
                    >
                      <option value="">{t('search.all_districts')}</option>
                      {districts.map((d) => (
                        <option key={d.id} value={d.id}>
                          {isMarathi ? d.marathi_name : d.name}
                        </option>
                      ))}
                    </select>
                    <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>

                {/* Taluka Selector */}
                <div className="relative">
                  <label className="block text-[11px] font-bold text-gray-500 mb-1 uppercase tracking-wider">
                    तालुका (Taluka)
                  </label>
                  <div className="relative">
                    <select
                      value={selectedTaluka}
                      disabled={!selectedDistrict}
                      onChange={(e) => setSelectedTaluka(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50/50 hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 appearance-none font-medium text-gray-800 disabled:opacity-50 cursor-pointer"
                    >
                      <option value="">{t('search.all_talukas')}</option>
                      {talukas.map((tItem) => (
                        <option key={tItem.id} value={tItem.id}>
                          {isMarathi ? tItem.marathi_name : tItem.name}
                        </option>
                      ))}
                    </select>
                    <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
                  </div>
                </div>

                {/* Keyword search input & button */}
                <div className="relative flex flex-col justify-end">
                  <label className="block text-[11px] font-bold text-gray-500 mb-1 uppercase tracking-wider">
                    शोध शब्द (Search Keyword)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="नाव, गाव, कौशल्य..."
                      className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-sm shadow-md shadow-orange-600/30 transition-all shrink-0 flex items-center justify-center space-x-1"
                    >
                      <Search className="w-4 h-4" />
                      <span className="hidden sm:inline">{t('search.btn')}</span>
                    </button>
                  </div>
                </div>
              </div>
            </form>

            {/* Quick Suggestions Tags */}
            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center flex-wrap gap-2 text-xs text-gray-500">
              <span className="font-semibold text-gray-700">लोकप्रिय:</span>
              <button
                type="button"
                onClick={() => navigate('/workers?category_id=2')}
                className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 hover:bg-orange-100 transition-colors font-medium"
              >
                इलेक्ट्रिशियन (Pune)
              </button>
              <button
                type="button"
                onClick={() => navigate('/workers?category_id=1')}
                className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 hover:bg-orange-100 transition-colors font-medium"
              >
                गवंडी (Nashik)
              </button>
              <button
                type="button"
                onClick={() => navigate('/workers?category_id=3')}
                className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 hover:bg-orange-100 transition-colors font-medium"
              >
                प्लंबर (Mumbai)
              </button>
              <button
                type="button"
                onClick={() => navigate('/workers?category_id=4')}
                className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 hover:bg-orange-100 transition-colors font-medium"
              >
                सुतार (Sambhajinagar)
              </button>
              <button
                type="button"
                onClick={() => navigate('/workers?category_id=6')}
                className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 hover:bg-orange-100 transition-colors font-medium"
              >
                शेती कामगार (Kolhapur)
              </button>
            </div>
          </div>

          {/* Quick Metrics ribbon */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-center">
            <div className="p-4 bg-white/70 backdrop-blur rounded-2xl border border-gray-100 shadow-sm">
              <div className="text-2xl font-extrabold text-orange-600">३६ जिल्हे</div>
              <div className="text-xs text-gray-500 mt-0.5">महाराष्ट्रभरात पूर्ण कव्हरेज</div>
            </div>
            <div className="p-4 bg-white/70 backdrop-blur rounded-2xl border border-gray-100 shadow-sm">
              <div className="text-2xl font-extrabold text-orange-600">३४९+ तालुके</div>
              <div className="text-xs text-gray-500 mt-0.5">गाव-खेड्यांपर्यंत कारागीर</div>
            </div>
            <div className="p-4 bg-white/70 backdrop-blur rounded-2xl border border-gray-100 shadow-sm">
              <div className="text-2xl font-extrabold text-orange-600">०% कमिशन</div>
              <div className="text-xs text-gray-500 mt-0.5">थेट कामगाराच्या हातात मजुरी</div>
            </div>
            <div className="p-4 bg-white/70 backdrop-blur rounded-2xl border border-gray-100 shadow-sm">
              <div className="text-2xl font-extrabold text-orange-600">१००% आधार</div>
              <div className="text-xs text-gray-500 mt-0.5">शासकीय ओळख पडताळणी</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trade Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              {t('cat.section_title')}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {t('cat.section_desc')}
            </p>
          </div>
          <Link
            to="/workers"
            className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center space-x-1"
          >
            <span>सर्व १० प्रवर्ग पहा</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((c) => {
            const icon = categoryIconMap[c.icon] || <Wrench className="w-6 h-6" />;
            return (
              <button
                key={c.id}
                onClick={() => navigate(`/workers?category_id=${c.id}`)}
                className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-xl hover:border-orange-200 hover:-translate-y-1 transition-all duration-300 text-left group flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-3 group-hover:bg-orange-600 group-hover:text-white transition-colors duration-300">
                    {icon}
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 group-hover:text-orange-600 transition-colors line-clamp-1">
                    {isMarathi ? c.marathi_name || c.name : c.name}
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                    {c.name}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between text-[11px] text-gray-500 font-medium">
                  <span>पहा</span>
                  <ArrowRight className="w-3.5 h-3.5 text-orange-500 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Verified Workers Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center space-x-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>प्रमाणित कामगार (KYC Verified)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              {t('featured.section_title')}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {t('featured.section_desc')}
            </p>
          </div>
          <Link
            to="/workers"
            className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center space-x-1"
          >
            <span>{t('featured.view_all')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredWorkers.map((worker) => (
            <WorkerCard
              key={worker.id}
              worker={worker}
              onHireClick={(w) => {
                setSelectedWorkerForHire(w);
                setHireModalOpen(true);
              }}
            />
          ))}
        </div>
      </section>

      {/* 4. How It Works Section */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-white py-16 rounded-3xl max-w-7xl mx-auto px-6 sm:px-12 relative overflow-hidden shadow-2xl">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-400 bg-orange-950/60 border border-orange-900/60 px-3 py-1 rounded-full">
            सुलभ व पारदर्शक पद्धत
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {t('hiw.title')}
          </h2>
          <p className="text-sm text-slate-400">
            {t('hiw.desc')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Step 1 */}
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 relative hover:border-orange-500/50 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold text-xl mb-4 border border-orange-500/30">
              १
            </div>
            <h3 className="text-lg font-bold text-white mb-2">{t('hiw.step1_title')}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t('hiw.step1_desc')}
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 relative hover:border-orange-500/50 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold text-xl mb-4 border border-orange-500/30">
              २
            </div>
            <h3 className="text-lg font-bold text-white mb-2">{t('hiw.step2_title')}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t('hiw.step2_desc')}
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 relative hover:border-orange-500/50 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold text-xl mb-4 border border-orange-500/30">
              ३
            </div>
            <h3 className="text-lg font-bold text-white mb-2">{t('hiw.step3_title')}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t('hiw.step3_desc')}
            </p>
          </div>
        </div>
      </section>

      {/* 5. Contractor / Bulk Hiring CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 rounded-3xl p-8 sm:p-12 text-white shadow-xl shadow-orange-600/20 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl text-center lg:text-left">
            <span className="text-xs uppercase font-bold tracking-wider px-3 py-1 rounded-full bg-white/20 text-white backdrop-blur">
              कंत्राटदार व बांधकाम व्यावसायिक
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t('cta.title')}
            </h2>
            <p className="text-sm text-orange-100 leading-relaxed">
              {t('cta.desc')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              to="/hiring-requests"
              className="px-6 py-3.5 rounded-2xl bg-white text-orange-700 hover:bg-orange-50 font-bold text-xs shadow-md transition-colors text-center"
            >
              {t('cta.post_req')}
            </Link>
            <Link
              to="/register"
              className="px-6 py-3.5 rounded-2xl bg-orange-800/40 hover:bg-orange-800/60 text-white border border-white/30 font-bold text-xs transition-colors text-center"
            >
              {t('cta.register_worker')}
            </Link>
          </div>
        </div>
      </section>

      {/* Direct Hire Modal */}
      <DirectHireModal
        worker={selectedWorkerForHire}
        isOpen={hireModalOpen}
        onClose={() => {
          setHireModalOpen(false);
          setSelectedWorkerForHire(null);
        }}
      />
    </div>
  );
};

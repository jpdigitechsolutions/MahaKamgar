import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Category, District, Taluka, WorkerProfile } from '../types';
import api from '../services/api';
import { WorkerCard } from '../components/common/WorkerCard';
import { DirectHireModal } from '../components/common/DirectHireModal';
import {
  Search,
  Filter,
  MapPin,
  Briefcase,
  ShieldCheck,
  RotateCcw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  HardHat
} from 'lucide-react';

export const WorkersSearchPage: React.FC = () => {
  const { t, language } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [workers, setWorkers] = useState<WorkerProfile[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [talukas, setTalukas] = useState<Taluka[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filter states
  const [categoryId, setCategoryId] = useState(searchParams.get('category_id') || '');
  const [districtId, setDistrictId] = useState(searchParams.get('district_id') || '');
  const [talukaId, setTalukaId] = useState(searchParams.get('taluka_id') || '');
  const [searchKeyword, setSearchKeyword] = useState(searchParams.get('search') || '');
  const [wageMin, setWageMin] = useState(searchParams.get('wage_min') || '');
  const [wageMax, setWageMax] = useState(searchParams.get('wage_max') || '');
  const [availability, setAvailability] = useState(searchParams.get('availability') || '');
  const [verifiedOnly, setVerifiedOnly] = useState(searchParams.get('verified_only') === '1');
  const [sortBy, setSortBy] = useState(searchParams.get('sort_by') || 'rating');

  // Hire modal
  const [selectedWorkerForHire, setSelectedWorkerForHire] = useState<WorkerProfile | null>(null);
  const [hireModalOpen, setHireModalOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Load master data once
  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        const [catRes, distRes] = await Promise.all([
          api.get('/categories'),
          api.get('/geography/districts'),
        ]);
        if (catRes.data.success) setCategories(catRes.data.data);
        if (distRes.data.success) setDistricts(distRes.data.data);
      } catch (err) {
        console.error('Error fetching master data:', err);
      }
    };
    fetchMasterData();
  }, []);

  // Fetch talukas when district changes
  useEffect(() => {
    if (!districtId) {
      setTalukas([]);
      setTalukaId('');
      return;
    }
    const fetchTalukas = async () => {
      try {
        const res = await api.get(`/geography/districts/${districtId}/talukas`);
        if (res.data.success) setTalukas(res.data.data);
      } catch (err) {
        console.error('Error fetching talukas:', err);
      }
    };
    fetchTalukas();
  }, [districtId]);

  // Execute query when filters change or page changes
  const fetchWorkers = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (categoryId) params.append('category_id', categoryId);
      if (districtId) params.append('district_id', districtId);
      if (talukaId) params.append('taluka_id', talukaId);
      if (searchKeyword.trim()) params.append('search', searchKeyword.trim());
      if (wageMin) params.append('wage_min', wageMin);
      if (wageMax) params.append('wage_max', wageMax);
      if (availability) params.append('availability', availability);
      if (verifiedOnly) params.append('verified_only', '1');
      if (sortBy) params.append('sort_by', sortBy);
      params.append('page', String(currentPage));
      params.append('per_page', '12');

      const res = await api.get(`/workers/search?${params.toString()}`);
      if (res.data.success) {
        setWorkers(res.data.data.data || []);
        setTotalPages(res.data.data.last_page || 1);
        setTotalCount(res.data.data.total || 0);
      }
    } catch (err) {
      console.error('Error searching workers:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, [categoryId, districtId, talukaId, availability, verifiedOnly, sortBy, currentPage]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchWorkers();
  };

  const handleResetFilters = () => {
    setCategoryId('');
    setDistrictId('');
    setTalukaId('');
    setSearchKeyword('');
    setWageMin('');
    setWageMax('');
    setAvailability('');
    setVerifiedOnly(false);
    setSortBy('rating');
    setCurrentPage(1);
    setSearchParams({});
  };

  const isMarathi = language === 'mr';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {t('nav.find_workers')}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            महाराष्ट्रातील ३६ जिल्ह्यांतील कुशल व पडताळणी झालेले कामगार शोधा ({totalCount} कामगार उपलब्ध)
          </p>
        </div>

        {/* Mobile filter button */}
        <button
          onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
          className="lg:hidden flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-white shadow-sm"
        >
          <Filter className="w-4 h-4 text-orange-600" />
          <span>फिल्टर्स निवडा ({totalCount})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <div
          className={`lg:block ${
            mobileFilterOpen ? 'block' : 'hidden'
          } bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-6 h-fit sticky top-24`}
        >
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center space-x-2 text-sm font-bold text-gray-900">
              <SlidersHorizontal className="w-4 h-4 text-orange-600" />
              <span>फिल्टर्स (Filters)</span>
            </div>
            <button
              onClick={handleResetFilters}
              className="text-xs text-orange-600 hover:text-orange-700 font-semibold flex items-center space-x-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>रीसेट करा</span>
            </button>
          </div>

          {/* Trade Category Filter */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">
              कामाचा प्रवर्ग (Category)
            </label>
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-medium cursor-pointer"
            >
              <option value="">{t('search.all_categories')}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {isMarathi ? c.marathi_name || c.name : c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Maharashtra District Filter */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">
              जिल्हा (36 Districts)
            </label>
            <select
              value={districtId}
              onChange={(e) => {
                setDistrictId(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-medium cursor-pointer"
            >
              <option value="">{t('search.all_districts')}</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {isMarathi ? d.marathi_name : d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Taluka Filter */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">
              तालुका (Taluka)
            </label>
            <select
              value={talukaId}
              disabled={!districtId}
              onChange={(e) => {
                setTalukaId(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-medium disabled:opacity-50 cursor-pointer"
            >
              <option value="">{t('search.all_talukas')}</option>
              {talukas.map((tItem) => (
                <option key={tItem.id} value={tItem.id}>
                  {isMarathi ? tItem.marathi_name : tItem.name}
                </option>
              ))}
            </select>
          </div>

          {/* Wage Range Inputs */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">
              {t('search.wage_range')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="किमान (उदा. ४००)"
                value={wageMin}
                onChange={(e) => setWageMin(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
              />
              <input
                type="number"
                placeholder="कमाल (उदा. १५००)"
                value={wageMax}
                onChange={(e) => setWageMax(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
              />
            </div>
            <button
              onClick={() => {
                setCurrentPage(1);
                fetchWorkers();
              }}
              className="mt-2 w-full py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-[11px] font-semibold text-gray-700 transition-colors"
            >
              दर लागू करा
            </button>
          </div>

          {/* Availability Toggle */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">
              उपलब्धता (Availability)
            </label>
            <div className="space-y-1.5 text-xs text-gray-700">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="availability"
                  value=""
                  checked={availability === ''}
                  onChange={() => {
                    setAvailability('');
                    setCurrentPage(1);
                  }}
                  className="text-orange-600 focus:ring-orange-500"
                />
                <span>सर्व कामगार</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="availability"
                  value="available"
                  checked={availability === 'available'}
                  onChange={() => {
                    setAvailability('available');
                    setCurrentPage(1);
                  }}
                  className="text-orange-600 focus:ring-orange-500"
                />
                <span>फक्त सध्या उपलब्ध (Available Now)</span>
              </label>
            </div>
          </div>

          {/* Verified Only Checkbox */}
          <div className="pt-2 border-t border-gray-100">
            <label className="flex items-center space-x-2 cursor-pointer text-xs font-semibold text-gray-800">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => {
                  setVerifiedOnly(e.target.checked);
                  setCurrentPage(1);
                }}
                className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
              />
              <span className="flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t('search.verified_only')}</span>
              </span>
            </label>
          </div>
        </div>

        {/* Main Workers Grid & Controls */}
        <div className="lg:col-span-3 space-y-6">
          {/* Top Bar: Keyword Search & Sort Dropdown */}
          <div className="bg-white rounded-2xl border border-gray-100 p-3 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder={t('search.keyword_placeholder')}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
            </form>

            <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
              <span className="text-xs text-gray-500 font-medium shrink-0">
                {t('search.sort_by')}:
              </span>
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-white font-medium cursor-pointer"
              >
                <option value="rating">{t('search.sort_rating')}</option>
                <option value="experience">{t('search.sort_exp')}</option>
                <option value="wage_asc">{t('search.sort_wage_low')}</option>
                <option value="wage_desc">{t('search.sort_wage_high')}</option>
                <option value="newest">नवीन नोंदणी</option>
              </select>
            </div>
          </div>

          {/* Workers Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm animate-pulse space-y-4"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-2xl bg-gray-200"></div>
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-100 rounded w-1/2"></div>
                    </div>
                  </div>
                  <div className="h-10 bg-gray-100 rounded"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : workers.length === 0 ? (
            <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 rounded-full bg-orange-50 text-orange-600 mx-auto flex items-center justify-center">
                <HardHat className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                कोणतेही कामगार आढळले नाहीत
              </h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                आपण निवडलेल्या जिल्हा किंवा प्रवर्गात सध्या कामगार उपलब्ध नाहीत. कृपया फिल्टर्स बदला किंवा रीसेट करा.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-orange-600 text-white hover:bg-orange-700 transition-colors"
              >
                सर्व फिल्टर्स रीसेट करा
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {workers.map((worker) => (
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
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs text-gray-500">
                पृष्ठ {currentPage} / {totalPages} (एकूण {totalCount} कामगार)
              </span>

              <div className="flex items-center space-x-2">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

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

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { WorkerProfile, User, Complaint, Category } from '../../types';
import api from '../../services/api';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Search,
  Check,
  X,
  AlertCircle,
  Eye,
  Trash2,
  Edit3,
  Plus,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'verifications' | 'users' | 'complaints' | 'categories'>('overview');
  const [metrics, setMetrics] = useState<any>(null);
  const [pendingVerifications, setPendingVerifications] = useState<WorkerProfile[]>([]);

  // Full worker verification queue state
  const [workersQueue, setWorkersQueue] = useState<WorkerProfile[]>([]);
  const [workerStatusFilter, setWorkerStatusFilter] = useState<string>('pending');
  const [workerSearch, setWorkerSearch] = useState('');
  const [workerPage, setWorkerPage] = useState(1);
  const [workerTotalPages, setWorkerTotalPages] = useState(1);
  const [rejectNotesMap, setRejectNotesMap] = useState<Record<number, string>>({});

  // Document Preview Modal
  const [docPreviewUrl, setDocPreviewUrl] = useState<string | null>(null);
  const [docPreviewType, setDocPreviewType] = useState<string>('');

  // Users & Complaints state
  const [usersList, setUsersList] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [complaintsList, setComplaintsList] = useState<Complaint[]>([]);
  const [complaintStatusFilter, setComplaintStatusFilter] = useState('');
  const [resolutionNotesMap, setResolutionNotesMap] = useState<Record<number, string>>({});

  // Categories & Skills CRUD state
  const [categoriesList, setCategoriesList] = useState<(Category & { workers_count?: number })[]>([]);
  const [newCatName, setNewCatName] = useState('');
  const [newCatMarathiName, setNewCatMarathiName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [skillCategoryId, setSkillCategoryId] = useState<number | ''>('');
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillMarathiName, setNewSkillMarathiName] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchAdminData = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/admin/dashboard');
      if (res.data.success) {
        setMetrics(res.data.data.metrics);
        setPendingVerifications(res.data.data.pending_verifications || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'प्रशासन डेटा मिळवता आला नाही.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchWorkersQueue = async () => {
    try {
      const params = new URLSearchParams();
      if (workerStatusFilter) params.append('status', workerStatusFilter);
      if (workerSearch.trim()) params.append('search', workerSearch.trim());
      params.append('page', String(workerPage));
      const res = await api.get(`/admin/workers?${params.toString()}`);
      if (res.data.success) {
        setWorkersQueue(res.data.data.data || []);
        setWorkerTotalPages(res.data.data.last_page || 1);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams();
      if (userSearch.trim()) params.append('search', userSearch.trim());
      const res = await api.get(`/admin/users?${params.toString()}`);
      if (res.data.success) setUsersList(res.data.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchComplaints = async () => {
    try {
      const params = new URLSearchParams();
      if (complaintStatusFilter) params.append('status', complaintStatusFilter);
      const res = await api.get(`/admin/complaints?${params.toString()}`);
      if (res.data.success) setComplaintsList(res.data.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAdminCategories = async () => {
    try {
      const res = await api.get('/admin/categories');
      if (res.data.success) setCategoriesList(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  useEffect(() => {
    if (activeTab === 'verifications') fetchWorkersQueue();
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'complaints') fetchComplaints();
    if (activeTab === 'categories') fetchAdminCategories();
  }, [activeTab, workerStatusFilter, workerPage, complaintStatusFilter]);

  const handleViewDocument = async (workerProfileId: number, docId: number) => {
    setError(null);
    try {
      const res = await api.get(`/admin/workers/${workerProfileId}/documents/${docId}`, {
        responseType: 'blob',
      });
      const blobUrl = URL.createObjectURL(res.data);
      setDocPreviewType(res.data.type || 'image/jpeg');
      setDocPreviewUrl(blobUrl);
    } catch (err: any) {
      setError('दस्तऐवज फाईल लोड करता आली नाही (कदाचित फक्त क्रमांक नोंदवलेला आहे).');
    }
  };

  const handleVerifyWorker = async (workerId: number, action: 'approve' | 'reject') => {
    setError(null);
    setActionSuccess(null);
    try {
      const customNote = rejectNotesMap[workerId];
      const res = await api.post(`/admin/workers/${workerId}/verify`, {
        action,
        notes: action === 'approve' ? 'आधार व ओळखपत्र योग्य' : (customNote || 'ओळखपत्र अपूर्ण किंवा अस्पष्ट'),
      });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        fetchAdminData();
        if (activeTab === 'verifications') fetchWorkersQueue();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'पडताळणी प्रक्रिया अयशस्वी.');
    }
  };

  const handleToggleUser = async (userId: number) => {
    setError(null);
    setActionSuccess(null);
    try {
      const res = await api.post(`/admin/users/${userId}/toggle-status`);
      if (res.data.success) {
        setActionSuccess(res.data.message);
        fetchUsers();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'स्थिती बदलता आली नाही.');
    }
  };

  const handleResolveComplaint = async (complaintId: number, bookingResolution?: 'completed' | 'cancelled') => {
    setError(null);
    setActionSuccess(null);
    try {
      const res = await api.post(`/admin/complaints/${complaintId}/resolve`, {
        status: 'resolved',
        resolution_notes: resolutionNotesMap[complaintId] || 'प्रशासनाने दोन्ही बाजूंची चौकशी करून वाद मिटवला.',
        booking_resolution: bookingResolution,
      });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        fetchComplaints();
        fetchAdminData();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'तक्रार निवारण अयशस्वी.');
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setActionSuccess(null);
    try {
      if (editingCatId) {
        const res = await api.put(`/admin/categories/${editingCatId}`, {
          name: newCatName,
          marathi_name: newCatMarathiName,
          slug: newCatSlug,
        });
        if (res.data.success) setActionSuccess(res.data.message);
      } else {
        const res = await api.post('/admin/categories', {
          name: newCatName,
          marathi_name: newCatMarathiName,
          slug: newCatSlug,
        });
        if (res.data.success) setActionSuccess(res.data.message);
      }
      setEditingCatId(null);
      setNewCatName('');
      setNewCatMarathiName('');
      setNewCatSlug('');
      fetchAdminCategories();
    } catch (err: any) {
      setError(err.response?.data?.message || 'प्रवर्ग जतन करताना त्रुटी आली.');
    }
  };

  const handleDeleteCategory = async (catId: number) => {
    setError(null);
    setActionSuccess(null);
    try {
      const res = await api.delete(`/admin/categories/${catId}`);
      if (res.data.success) {
        setActionSuccess(res.data.message);
        fetchAdminCategories();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'प्रवर्ग हटवता आला नाही.');
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillCategoryId) return;
    setError(null);
    setActionSuccess(null);
    try {
      const res = await api.post('/admin/skills', {
        category_id: skillCategoryId,
        name: newSkillName,
        marathi_name: newSkillMarathiName,
      });
      if (res.data.success) {
        setActionSuccess(res.data.message);
        setNewSkillName('');
        setNewSkillMarathiName('');
        fetchAdminCategories();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'कौशल्य जोडता आले नाही.');
    }
  };

  const handleDeleteSkill = async (skillId: number) => {
    setError(null);
    setActionSuccess(null);
    try {
      const res = await api.delete(`/admin/skills/${skillId}`);
      if (res.data.success) {
        setActionSuccess(res.data.message);
        fetchAdminCategories();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'कौशल्य हटवता आले नाही.');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm text-gray-500">प्रशासन डॅशबोर्ड लोड होत आहे...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-900/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs font-semibold mb-2">
            <ShieldCheck className="w-4 h-4 text-orange-400" />
            <span>महाकामगार राज्य प्रशासन केंद्र (State Administration)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            प्रशासक नियंत्रण कक्ष
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            ३६ जिल्ह्यांतील कामगार पडताळणी, ग्राहक सुरक्षा व वाद निवारण नियंत्रण
          </p>
        </div>

        <div className="text-right text-xs text-slate-400">
          <div>लॉगिन: <b className="text-white">{user?.name}</b></div>
          <div className="font-mono text-orange-400 mt-0.5">भूमिका: {user?.role.toUpperCase()}</div>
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

      {/* Admin Tabs */}
      <div className="flex border-b border-gray-200 space-x-2 sm:space-x-4 text-xs sm:text-sm font-bold overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('overview')}
          className={`py-2 px-3 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'overview' ? 'border-orange-600 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          डॅशबोर्ड विहंगावलोकन
        </button>
        <button
          onClick={() => setActiveTab('verifications')}
          className={`py-2 px-3 border-b-2 transition-colors whitespace-nowrap flex items-center space-x-1 ${
            activeTab === 'verifications' ? 'border-orange-600 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <span>कामगार KYC पडताळणी</span>
          {(metrics?.pending_kyc || 0) > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-red-100 text-red-700">
              {metrics.pending_kyc}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`py-2 px-3 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'users' ? 'border-orange-600 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          सर्व वापरकर्ते
        </button>
        <button
          onClick={() => setActiveTab('complaints')}
          className={`py-2 px-3 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'complaints' ? 'border-orange-600 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          तक्रारी व वाद ({metrics?.open_complaints || 0})
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`py-2 px-3 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'categories' ? 'border-orange-600 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          प्रवर्ग व कौशल्ये
        </button>
      </div>

      {/* TAB 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
              <div className="text-2xl font-extrabold text-gray-900">{metrics?.total_users || 0}</div>
              <div className="text-xs text-gray-500 mt-1 font-medium">एकूण नोंदणीकृत वापरकर्ते</div>
            </div>
            <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
              <div className="text-2xl font-extrabold text-orange-600">{metrics?.total_workers || 0}</div>
              <div className="text-xs text-gray-500 mt-1 font-medium">एकूण कुशल कामगार</div>
            </div>
            <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
              <div className="text-2xl font-extrabold text-emerald-600">{metrics?.verified_workers || 0}</div>
              <div className="text-xs text-gray-500 mt-1 font-medium">प्रमाणित कामगार (Verified KYC)</div>
            </div>
            <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
              <div className="text-2xl font-extrabold text-blue-600">₹{metrics?.total_volume || 0}</div>
              <div className="text-xs text-gray-500 mt-1 font-medium">एकूण मजुरी उलाढाल (Volume)</div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-orange-600" />
                <h2 className="text-base font-bold text-gray-900">
                  प्रलंबित कामगार पडताळणी रांग (Pending KYC Queue)
                </h2>
              </div>
              <button onClick={() => setActiveTab('verifications')} className="text-xs font-bold text-orange-600 hover:underline">
                सर्व पहा →
              </button>
            </div>

            {pendingVerifications.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">
                सर्व कामगारांची पडताळणी पूर्ण झाली आहे! कोणतीही नवीन विनंती प्रलंबित नाही.
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {pendingVerifications.map((w) => (
                  <div key={w.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold text-gray-900">{w.user?.name}</div>
                      <div className="text-[11px] text-gray-500">
                        {w.category?.marathi_name || w.category?.name} • {w.district?.name} • अनुभव: {w.experience_years} वर्षे
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleVerifyWorker(w.id, 'approve')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>मंजूर करा</span>
                      </button>
                      <button
                        onClick={() => handleVerifyWorker(w.id, 'reject')}
                        className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center space-x-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>नकार</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Full Verification Queue with Filters & Document Viewer */}
      {activeTab === 'verifications' && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-gray-900">कामगार ओळखपत्र पडताळणी (KYC Queue)</h2>

            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <input
                  type="text"
                  value={workerSearch}
                  onChange={(e) => setWorkerSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchWorkersQueue()}
                  placeholder="नाव किंवा मोबाईल..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-gray-200"
                />
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2" />
              </div>
              <select
                value={workerStatusFilter}
                onChange={(e) => {
                  setWorkerStatusFilter(e.target.value);
                  setWorkerPage(1);
                }}
                className="px-3 py-1.5 text-xs rounded-xl border border-gray-200 font-semibold"
              >
                <option value="">सर्व स्थिती</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
                <option value="unverified">Unverified</option>
              </select>
            </div>
          </div>

          {workersQueue.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8">निवडलेल्या फिल्टरमध्ये कामगार आढळले नाहीत.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {workersQueue.map((w) => (
                <div key={w.id} className="py-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-sm font-bold text-gray-900">{w.user?.name}</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-gray-100 text-gray-700">
                        {w.verification_status}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      मोबाईल: <b>{w.user?.mobile}</b> • प्रवर्ग: {w.category?.name} • जिल्हा: {w.district?.name} • ₹{Math.round(Number(w.daily_wage))}/दिवस
                    </div>

                    {/* Uploaded KYC Documents */}
                    {w.documents && w.documents.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {w.documents.map((doc) => (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => handleViewDocument(w.id, doc.id)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-[11px] font-semibold"
                          >
                            <Eye className="w-3 h-3" />
                            <span className="uppercase">{doc.document_type}</span>
                            {doc.document_number && <span className="font-mono">({doc.document_number})</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <input
                      type="text"
                      placeholder="नकार कारण (पर्यायी)"
                      value={rejectNotesMap[w.id] || ''}
                      onChange={(e) => setRejectNotesMap({ ...rejectNotesMap, [w.id]: e.target.value })}
                      className="px-2.5 py-1.5 text-xs rounded-xl border border-gray-200 w-40"
                    />
                    <button
                      onClick={() => handleVerifyWorker(w.id, 'approve')}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center space-x-1"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verify</span>
                    </button>
                    <button
                      onClick={() => handleVerifyWorker(w.id, 'reject')}
                      className="px-3.5 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center space-x-1"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {workerTotalPages > 1 && (
            <div className="pt-4 border-t border-gray-100 flex justify-end space-x-2">
              <button
                disabled={workerPage <= 1}
                onClick={() => setWorkerPage((p) => p - 1)}
                className="p-2 rounded-xl border border-gray-200 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={workerPage >= workerTotalPages}
                onClick={() => setWorkerPage((p) => p + 1)}
                className="p-2 rounded-xl border border-gray-200 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Users List */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
            <h2 className="text-lg font-bold text-gray-900">प्लॅटफॉर्म वापरकर्ते ({usersList.length})</h2>
            <div className="relative">
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
                placeholder="नाव / मोबाईल शोधा..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-gray-200"
              />
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3 rounded-l-xl">नाव</th>
                  <th className="p-3">मोबाईल</th>
                  <th className="p-3">भूमिका</th>
                  <th className="p-3">स्थिती</th>
                  <th className="p-3 rounded-r-xl">कृती</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="p-3 font-bold text-gray-900">{u.name}</td>
                    <td className="p-3 font-mono text-gray-600">{u.mobile}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-orange-50 text-orange-700">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="p-3">
                      {u.role !== 'superadmin' && (
                        <button
                          onClick={() => handleToggleUser(u.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                            u.status === 'active' ? 'text-red-600 hover:bg-red-50' : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          {u.status === 'active' ? 'निलंबित करा' : 'सक्रिय करा'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Complaints & Disputes */}
      {activeTab === 'complaints' && (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h2 className="text-lg font-bold text-gray-900">तक्रारी व वाद निवारण केंद्र ({complaintsList.length})</h2>
            <select
              value={complaintStatusFilter}
              onChange={(e) => setComplaintStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl border border-gray-200 font-semibold"
            >
              <option value="">सर्व तक्रारी</option>
              <option value="open">Open</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          {complaintsList.length === 0 ? (
            <p className="text-xs text-gray-400 py-6 text-center">सध्या कोणतीही तक्रार नाही.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {complaintsList.map((c) => (
                <div key={c.id} className="py-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
                      {c.ticket_number}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        c.status === 'open' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-gray-900">{c.complaint_category}</h3>
                  <p className="text-xs text-gray-600">{c.description}</p>
                  {c.resolution_notes && (
                    <p className="text-xs text-emerald-700 bg-emerald-50 p-2 rounded-lg">
                      <b>निर्णय:</b> {c.resolution_notes}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 text-xs">
                    <span className="text-gray-400">
                      तक्रारदार: {c.reporter?.name} • तारीख: {new Date(c.created_at).toLocaleDateString('mr-IN')}
                    </span>
                    {c.status === 'open' && (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          placeholder="निर्णय नोंद..."
                          value={resolutionNotesMap[c.id] || ''}
                          onChange={(e) => setResolutionNotesMap({ ...resolutionNotesMap, [c.id]: e.target.value })}
                          className="px-2.5 py-1 text-xs rounded-xl border border-gray-200 w-48"
                        />
                        <button
                          onClick={() => handleResolveComplaint(c.id, 'completed')}
                          className="px-3 py-1 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700"
                        >
                          निकाली काढा
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Full Category & Skill CRUD Manager */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Forms column */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                {editingCatId ? 'प्रवर्ग अद्यतनित करा (Edit Category)' : 'नवीन प्रवर्ग जोडा (Add Category)'}
              </h2>
              <form onSubmit={handleSaveCategory} className="space-y-3">
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => {
                    setNewCatName(e.target.value);
                    if (!editingCatId) setNewCatSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
                  }}
                  placeholder="English Name"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200"
                />
                <input
                  type="text"
                  required
                  value={newCatMarathiName}
                  onChange={(e) => setNewCatMarathiName(e.target.value)}
                  placeholder="मराठी नाव"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200"
                />
                <input
                  type="text"
                  required
                  value={newCatSlug}
                  onChange={(e) => setNewCatSlug(e.target.value)}
                  placeholder="slug"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 font-mono"
                />
                <div className="flex space-x-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs"
                  >
                    {editingCatId ? 'अद्यतनित करा' : 'प्रवर्ग जोडा'}
                  </button>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(null);
                        setNewCatName('');
                        setNewCatMarathiName('');
                        setNewCatSlug('');
                      }}
                      className="px-3 py-2 rounded-xl border border-gray-200 text-xs"
                    >
                      रद्द
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                नवीन कौशल्य जोडा (Add Skill)
              </h2>
              <form onSubmit={handleAddSkill} className="space-y-3">
                <select
                  required
                  value={skillCategoryId}
                  onChange={(e) => setSkillCategoryId(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200"
                >
                  <option value="">प्रवर्ग निवडा</option>
                  {categoriesList.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.marathi_name})</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  placeholder="Skill English Name"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200"
                />
                <input
                  type="text"
                  required
                  value={newSkillMarathiName}
                  onChange={(e) => setNewSkillMarathiName(e.target.value)}
                  placeholder="कौशल्याचे मराठी नाव"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>कौशल्य जोडा</span>
                </button>
              </form>
            </div>
          </div>

          {/* Categories & Skills List */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
              सर्व प्रवर्ग व कौशल्ये ({categoriesList.length})
            </h2>

            <div className="divide-y divide-gray-100">
              {categoriesList.map((cat) => (
                <div key={cat.id} className="py-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-gray-900">{cat.marathi_name}</span>
                      <span className="text-xs text-gray-500 ml-2">({cat.name})</span>
                      {!cat.is_active && (
                        <span className="ml-2 px-2 py-0.5 rounded text-[10px] bg-red-100 text-red-700 font-bold">Inactive</span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setNewCatName(cat.name);
                          setNewCatMarathiName(cat.marathi_name);
                          setNewCatSlug(cat.slug);
                        }}
                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50"
                        title="Edit Category"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {cat.skills && cat.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {cat.skills.map((sk) => (
                        <span
                          key={sk.id}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200 text-[11px] text-gray-700"
                        >
                          <span>{sk.marathi_name || sk.name}</span>
                          <button
                            onClick={() => handleDeleteSkill(sk.id)}
                            className="text-gray-400 hover:text-red-600"
                            title="Remove Skill"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {docPreviewUrl && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <span className="text-sm font-bold">KYC दस्तऐवज तपासणी</span>
              <button
                onClick={() => {
                  URL.revokeObjectURL(docPreviewUrl);
                  setDocPreviewUrl(null);
                }}
                className="p-1 rounded-full hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 max-h-[75vh] overflow-auto flex justify-center bg-gray-100">
              {docPreviewType.includes('pdf') ? (
                <iframe src={docPreviewUrl} className="w-full h-[65vh]" title="KYC Document" />
              ) : (
                <img src={docPreviewUrl} alt="KYC Document" className="max-h-[65vh] object-contain rounded-xl" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

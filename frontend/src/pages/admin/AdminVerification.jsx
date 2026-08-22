import React, { useState } from 'react';
import {
  useGetPendingProvidersQuery,
  useApproveProviderMutation,
  useRejectProviderMutation,
} from '../../redux/api/adminApi.js';
import { Button } from '../../components/common/Button.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { formatDate } from '../../utils/formatters.js';
import {
  ShieldCheck,
  Check,
  X,
  FileText,
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  AlertCircle,
  Eye,
  ExternalLink,
  Calendar,
  Award,
  Clock,
  Sparkles,
} from 'lucide-react';

const getImageUrl = (path) => {
  if (!path) return '';
  const apiBase = import.meta.env.VITE_API_URL || '/api';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/api/')) {
    return path;
  }
  return `${apiBase}/upload/view/${encodeURIComponent(path)}`;
};


export const AdminVerification = () => {
  const { data, isLoading, refetch } = useGetPendingProvidersQuery();
  const [approveProvider, { isLoading: isApproving }] = useApproveProviderMutation();
  const [rejectProvider, { isLoading: isRejecting }] = useRejectProviderMutation();

  const pendingProviders = data?.data?.providers || [];

  const [selectedProvider, setSelectedProvider] = useState(null);
  const [adminNote, setAdminNote] = useState('');
  const [previewImage, setPreviewImage] = useState(null);

  const handleOpenReview = (provider) => {
    setSelectedProvider(provider);
    setAdminNote('');
  };

  const handleCloseReview = () => {
    setSelectedProvider(null);
    setAdminNote('');
  };

  const handleApprove = async (providerId) => {
    try {
      await approveProvider({
        id: providerId,
        admin_note: adminNote.trim() || 'Verified and approved by administrator',
      }).unwrap();
      handleCloseReview();
      if (refetch) refetch();
    } catch (err) {
      alert(err?.data?.message || 'Approval failed.');
    }
  };

  const handleReject = async (providerId) => {
    try {
      await rejectProvider({
        id: providerId,
        admin_note: adminNote.trim() || 'Application rejected by administrator.',
      }).unwrap();
      handleCloseReview();
      if (refetch) refetch();
    } catch (err) {
      alert(err?.data?.message || 'Rejection failed.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600">
              <ShieldCheck className="w-6 h-6" />
            </span>
            Provider Application Verification
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review government citizenship credentials, trade experience, and verify service providers before they go live.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200/60 shadow-xs flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {pendingProviders.length} Pending Approval
          </span>
        </div>
      </div>

      {/* Main List */}
      {isLoading ? (
        <div className="py-20 text-center">
          <Loader size="md" message="Loading pending applications..." />
        </div>
      ) : pendingProviders.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="All caught up!"
          description="There are currently no pending provider applications awaiting moderation."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {pendingProviders.map((p) => {
            const avatarUrl = getImageUrl(p.profile_image_path);
            const docCount = p.documents?.length || 0;

            return (
              <div
                key={p.id}
                className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                {/* Left: User Profile & Info */}
                <div className="flex items-center gap-4">
                  {/* Profile Avatar */}
                  <div className="relative shrink-0 flex items-center justify-center">
                    <div
                      className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-indigo-100 shadow-sm bg-indigo-50 shrink-0 flex items-center justify-center"
                      style={{ width: '48px', height: '48px', minWidth: '48px', minHeight: '48px' }}
                    >
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={p.full_name}
                          className="w-full h-full object-cover block"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none';
                            if (e.target.nextSibling) {
                              e.target.nextSibling.style.display = 'flex';
                            }
                          }}
                        />
                      ) : null}
                      <div
                        className={`w-full h-full bg-linear-to-br from-indigo-500 to-indigo-700 text-white flex items-center justify-center font-bold text-base ${
                          avatarUrl ? 'hidden' : 'flex'
                        }`}
                      >
                        {p.full_name?.charAt(0)?.toUpperCase() || 'P'}
                      </div>
                    </div>
                    <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-white ring-1 ring-amber-500/20" />
                  </div>

                  {/* Details */}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{p.full_name}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                        {p.category_name || 'General Service'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        {p.email}
                      </span>
                      {p.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {p.phone}
                        </span>
                      )}
                      {(p.city || p.district) && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {[p.city, p.district].filter(Boolean).join(', ')}
                        </span>
                      )}
                      {p.created_at && (
                        <span className="flex items-center gap-1 text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          Applied {formatDate(p.created_at)}
                        </span>
                      )}
                    </div>

                    {/* Mini summary badges */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700">
                        {p.experience_years} {p.experience_years === 1 ? 'Year' : 'Years'} Exp
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/50">
                        {docCount} {docCount === 1 ? 'Document' : 'Documents'} Attached
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Review Button */}
                <div className="flex items-center gap-3 shrink-0 self-end lg:self-center">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => handleOpenReview(p)}
                    className="font-bold flex items-center gap-2 px-5 py-2.5 rounded-2xl shadow-sm hover:shadow-md transition-all"
                  >
                    <FileText className="w-4 h-4" />
                    Review Application
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Comprehensive Application Review Modal */}
      {selectedProvider && (
        <Modal
          isOpen={!!selectedProvider}
          onClose={handleCloseReview}
          title="Provider Verification Review"
          className="max-w-3xl"
        >
          <div className="space-y-6 max-h-[80vh] overflow-y-auto pr-1">
            {/* 1. Header Profile Banner */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-3.5">
                <div
                  className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-indigo-200 shadow-sm bg-indigo-50 shrink-0 flex items-center justify-center"
                  style={{ width: '56px', height: '56px', minWidth: '56px', minHeight: '56px' }}
                >
                  {selectedProvider.profile_image_path ? (
                    <img
                      src={getImageUrl(selectedProvider.profile_image_path)}
                      alt={selectedProvider.full_name}
                      className="w-full h-full object-cover block"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                        if (e.target.nextSibling) {
                          e.target.nextSibling.style.display = 'flex';
                        }
                      }}
                    />
                  ) : null}
                  <div
                    className={`w-full h-full bg-linear-to-br from-indigo-500 to-indigo-700 text-white flex items-center justify-center font-black text-xl ${
                      selectedProvider.profile_image_path ? 'hidden' : 'flex'
                    }`}
                  >
                    {selectedProvider.full_name?.charAt(0)?.toUpperCase() || 'P'}
                  </div>
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">{selectedProvider.full_name}</h2>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-0.5">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {selectedProvider.email}
                    </span>
                    {selectedProvider.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        {selectedProvider.phone}
                      </span>
                    )}
                    {(selectedProvider.city || selectedProvider.district) && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {[selectedProvider.city, selectedProvider.district].filter(Boolean).join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="shrink-0">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {selectedProvider.category_name || 'General Service'}
                </span>
              </div>
            </div>

            {/* 2. Trade & Experience Information */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-indigo-600" />
                Profession, Experience & Service Coverage
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Target Category</span>
                  <p className="font-bold text-slate-800 text-sm">
                    {selectedProvider.category_name || 'General Service'}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Experience</span>
                  <p className="font-bold text-slate-800 text-sm">
                    {selectedProvider.experience_years} {selectedProvider.experience_years === 1 ? 'Year' : 'Years'}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-indigo-500" /> Service Area
                  </span>
                  <p className="font-bold text-slate-800 text-sm truncate" title={selectedProvider.service_area}>
                    {selectedProvider.service_area || 'Not specified'}
                  </p>
                </div>
              </div>
            </div>

            {/* 3. Professional Bio & Statement */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                Professional Bio & Expertise Summary
              </h3>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed font-normal whitespace-pre-wrap">
                {selectedProvider.bio || 'No professional bio provided.'}
              </div>
            </div>

            {/* 4. Submitted Documents (Citizenship, ID, Certificates) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-indigo-600" />
                  Submitted Verification Documents ({selectedProvider.documents?.length || 0})
                </h3>
                <span className="text-[11px] text-slate-400">Click any document to inspect full-size</span>
              </div>

              {(!selectedProvider.documents || selectedProvider.documents.length === 0) ? (
                <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 text-center text-xs text-slate-400">
                  No documents were uploaded with this application.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {selectedProvider.documents.map((doc, idx) => {
                    const docUrl = getImageUrl(doc.file_path);
                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-800 truncate">
                            {doc.document_name || 'Document'}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 uppercase">
                            {doc.verification_status || 'Pending'}
                          </span>
                        </div>

                        {/* Document Image with Click to Zoom */}
                        <div
                          onClick={() => setPreviewImage(docUrl)}
                          className="group relative aspect-4/3 rounded-xl overflow-hidden border border-slate-100 bg-slate-100 cursor-pointer"
                        >
                          <img
                            src={docUrl}
                            alt={doc.document_name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            onError={(e) => {
                              e.target.src = 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=600&auto=format&fit=crop&q=80';
                            }}
                          />
                          <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white font-semibold text-xs">
                            <Eye className="w-4 h-4" /> Click to Inspect
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <a
                            href={docUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                          >
                            Open full original <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 5. Moderation Note & Action Decisions */}
            <div className="space-y-3 pt-4 border-t border-slate-200">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Admin Verification Note / Feedback
                </label>
                <textarea
                  rows={2}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Optional review feedback for approved providers, or specific reason for rejection..."
                  className="w-full p-3 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCloseReview}
                  className="w-full sm:w-auto"
                >
                  Cancel & Close
                </Button>

                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                  <Button
                    variant="danger"
                    size="md"
                    onClick={() => handleReject(selectedProvider.id)}
                    isLoading={isRejecting}
                    icon={X}
                    className="font-bold w-full sm:w-auto"
                  >
                    Reject Application
                  </Button>
                  <Button
                    variant="success"
                    size="md"
                    onClick={() => handleApprove(selectedProvider.id)}
                    isLoading={isApproving}
                    icon={Check}
                    className="font-bold w-full sm:w-auto"
                  >
                    Approve Provider
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Lightbox for Document Inspection */}
      {previewImage && (
        <Modal
          isOpen={!!previewImage}
          onClose={() => setPreviewImage(null)}
          title="Document High-Resolution Inspector"
          className="max-w-4xl"
        >
          <div className="space-y-3">
            <div className="max-h-[75vh] flex items-center justify-center bg-slate-950 rounded-2xl overflow-hidden p-2">
              <img
                src={previewImage}
                alt="Verification document full size"
                className="max-h-[72vh] w-auto object-contain rounded-xl"
              />
            </div>
            <div className="flex justify-between items-center text-xs text-slate-500 px-1">
              <span>Full resolution document stored on Supabase</span>
              <a
                href={previewImage}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1"
              >
                Open in new tab <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

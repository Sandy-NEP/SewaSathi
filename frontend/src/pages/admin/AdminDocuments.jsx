import React, { useState, useMemo } from 'react';
import { useGetAdminDocumentsQuery } from '../../redux/api/adminApi.js';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Button } from '../../components/common/Button.jsx';
import { formatDate } from '../../utils/formatters.js';
import {
  Folder,
  FolderOpen,
  FileText,
  Eye,
  ExternalLink,
  Search,
  CheckCircle2,
  Clock,
  ShieldCheck,
  User,
  Mail,
  Phone,
  MapPin,
  ChevronDown,
  ChevronUp,
  Files,
  SlidersHorizontal,
} from 'lucide-react';

const getImageUrl = (path) => {
  if (!path) return '';
  const apiBase = import.meta.env.VITE_API_URL || '/api';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/api/')) {
    return path;
  }
  return `${apiBase}/upload/view/${encodeURIComponent(path)}`;
};


export const AdminDocuments = () => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [previewImage, setPreviewImage] = useState(null);
  const [collapsedFolders, setCollapsedFolders] = useState({});

  const { data, isLoading } = useGetAdminDocumentsQuery({
    limit: 100,
  });

  const documents = data?.data?.documents || [];

  // Group documents by provider/user
  const userFolders = useMemo(() => {
    const groups = {};

    for (const doc of documents) {
      const folderKey = doc.provider_email || doc.provider_id || 'unknown';

      if (!groups[folderKey]) {
        groups[folderKey] = {
          folderKey,
          provider_id: doc.provider_id,
          name: doc.provider_name || 'Anonymous User',
          email: doc.provider_email || '',
          phone: doc.provider_phone || '',
          city: doc.provider_city || '',
          district: doc.provider_district || '',
          profile_image: doc.provider_profile_image || null,
          provider_status: doc.provider_verification_status || 'pending',
          documents: [],
        };
      }

      groups[folderKey].documents.push(doc);
    }

    // Convert to array and calculate folder-level verification status
    return Object.values(groups).map((folder) => {
      const allApproved =
        folder.documents.length > 0 &&
        folder.documents.every((d) => d.verification_status === 'approved');
      const hasPending = folder.documents.some((d) => d.verification_status === 'pending');
      const hasRejected = folder.documents.some((d) => d.verification_status === 'rejected');

      let folderStatus = 'pending';
      if (allApproved || folder.provider_status === 'approved') {
        folderStatus = 'verified';
      } else if (hasRejected) {
        folderStatus = 'rejected';
      }

      return {
        ...folder,
        folderStatus,
        hasPending,
      };
    });
  }, [documents]);

  // Filter user folders based on search & status
  const filteredFolders = useMemo(() => {
    return userFolders.filter((folder) => {
      // Status filter
      if (statusFilter === 'verified' && folder.folderStatus !== 'verified') return false;
      if (statusFilter === 'pending' && folder.folderStatus !== 'pending') return false;
      if (statusFilter === 'rejected' && folder.folderStatus !== 'rejected') return false;

      // Search filter (User name, email, phone, or doc title)
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchesUser =
          folder.name?.toLowerCase().includes(term) ||
          folder.email?.toLowerCase().includes(term) ||
          folder.phone?.toLowerCase().includes(term) ||
          folder.city?.toLowerCase().includes(term);
        const matchesDoc = folder.documents.some((d) =>
          d.document_name?.toLowerCase().includes(term) ||
          d.document_type?.toLowerCase().includes(term)
        );
        return matchesUser || matchesDoc;
      }

      return true;
    });
  }, [userFolders, statusFilter, searchTerm]);

  // Folder collapse toggle
  const toggleFolder = (folderKey) => {
    setCollapsedFolders((prev) => ({
      ...prev,
      [folderKey]: !prev[folderKey],
    }));
  };

  const toggleAllFolders = (collapse) => {
    const nextState = {};
    for (const f of userFolders) {
      nextState[f.folderKey] = collapse;
    }
    setCollapsedFolders(nextState);
  };

  // Stats calculation
  const totalFoldersCount = userFolders.length;
  const verifiedFoldersCount = userFolders.filter((f) => f.folderStatus === 'verified').length;
  const pendingFoldersCount = userFolders.filter((f) => f.folderStatus === 'pending').length;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600 shrink-0">
              <FolderOpen className="w-6 h-6" />
            </span>
            Document Verification Vault
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Archived repository of submitted National ID credentials, citizenship cards, and certificates organized by user.
          </p>
        </div>

        {/* Global Stats Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
            <Files className="w-3.5 h-3.5 text-slate-500" />
            {totalFoldersCount} User Folders ({documents.length} Files)
          </span>
          <span className="px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            {verifiedFoldersCount} Verified
          </span>
          <span className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/60 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            {pendingFoldersCount} Pending
          </span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Bar */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search folder by user name, email, or document..."
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-slate-50/50"
          />
        </div>

        {/* Filter Pills & Collapse Controls */}
        <div className="flex flex-wrap items-center justify-between md:justify-end gap-2 w-full md:w-auto">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'all'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Folders
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('verified')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'verified'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Verified
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'pending'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pending
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => toggleAllFolders(false)}
              className="text-xs py-1.5 px-2.5 rounded-xl"
            >
              Expand All
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => toggleAllFolders(true)}
              className="text-xs py-1.5 px-2.5 rounded-xl"
            >
              Collapse All
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="py-24 text-center">
          <Loader size="md" message="Loading user document folders..." />
        </div>
      ) : filteredFolders.length === 0 ? (
        <EmptyState
          icon={Folder}
          title="No document folders found"
          description={
            searchTerm
              ? `No user folders matched "${searchTerm}". Try another search term.`
              : 'There are no submitted documents in this category.'
          }
        />
      ) : (
        <div className="space-y-6">
          {filteredFolders.map((folder) => {
            const isCollapsed = !!collapsedFolders[folder.folderKey];
            const isVerified = folder.folderStatus === 'verified';
            const avatarUrl = getImageUrl(folder.profile_image);

            return (
              <div
                key={folder.folderKey}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
              >
                {/* Folder Header Banner (Click to toggle) */}
                <div
                  onClick={() => toggleFolder(folder.folderKey)}
                  className="p-4 sm:p-5 bg-linear-to-r from-slate-50/80 to-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer select-none border-b border-slate-100 hover:bg-slate-50/50 transition-colors"
                >
                  {/* Left: Folder Avatar & User Info (Responsive & Centered) */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* User Avatar - Strictly Controlled Size */}
                    <div className="relative shrink-0 flex items-center justify-center">
                      <div
                        className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-indigo-100 shadow-sm bg-indigo-50 shrink-0 flex items-center justify-center"
                        style={{ width: '48px', height: '48px', minWidth: '48px', minHeight: '48px' }}
                      >
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={folder.name}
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
                          className={`w-full h-full bg-linear-to-br from-indigo-500 to-indigo-700 text-white flex items-center justify-center font-black text-base ${
                            avatarUrl ? 'hidden' : 'flex'
                          }`}
                        >
                          {folder.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                      </div>
                      <div className="absolute -bottom-1 -right-1 p-0.5 rounded-full bg-white shadow-xs border border-slate-200 shrink-0">
                        {isCollapsed ? (
                          <Folder className="w-3.5 h-3.5 text-indigo-600 fill-indigo-100" />
                        ) : (
                          <FolderOpen className="w-3.5 h-3.5 text-amber-500 fill-amber-100" />
                        )}
                      </div>
                    </div>

                    {/* User & Folder Details */}
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                          {folder.name}
                        </h3>
                        <span className="text-xs font-medium text-slate-500 font-mono truncate">
                          ({folder.email})
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        {folder.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                            {folder.phone}
                          </span>
                        )}
                        {(folder.city || folder.district) && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            {[folder.city, folder.district].filter(Boolean).join(', ')}
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-slate-400 font-medium">
                          <Files className="w-3 h-3 shrink-0" />
                          {folder.documents.length} {folder.documents.length === 1 ? 'file' : 'files'} in folder
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Verification Status Badge & Toggle Button */}
                  <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                    {isVerified ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Verified
                      </span>
                    ) : folder.folderStatus === 'rejected' ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs">
                        Rejected
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200/80 shadow-2xs">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        Pending Verification
                      </span>
                    )}

                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors shrink-0">
                      {isCollapsed ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronUp className="w-4 h-4" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Folder Documents Grid (Visible when expanded) */}
                {!isCollapsed && (
                  <div className="p-5 sm:p-6 bg-slate-50/40">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {folder.documents.map((doc) => {
                        const docUrl = getImageUrl(doc.file_path);
                        const docApproved = doc.verification_status === 'approved' || isVerified;

                        return (
                          <div
                            key={doc.id}
                            className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs hover:shadow-sm transition-all space-y-3 flex flex-col justify-between"
                          >
                            {/* Top info */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider truncate">
                                  {doc.document_type?.replace(/_/g, ' ')}
                                </span>
                                {docApproved ? (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    Verified
                                  </span>
                                ) : doc.verification_status === 'rejected' ? (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                    Rejected
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                    Pending
                                  </span>
                                )}
                              </div>

                              {/* Document Thumbnail with Click-to-Zoom */}
                              <div
                                onClick={() => setPreviewImage(docUrl)}
                                className="group relative aspect-4/3 rounded-xl overflow-hidden bg-slate-100 border border-slate-100 cursor-pointer shadow-2xs"
                              >
                                <img
                                  src={docUrl}
                                  alt={doc.document_name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                  onError={(e) => {
                                    e.target.src =
                                      'https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=600&auto=format&fit=crop&q=80';
                                  }}
                                />
                                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white text-xs font-bold">
                                  <Eye className="w-4 h-4" /> Click to Inspect
                                </div>
                              </div>

                              {/* Document Name */}
                              <div>
                                <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                                  {doc.document_name || 'Document'}
                                </h4>
                                {doc.created_at && (
                                  <span className="text-[10px] text-slate-400 block mt-0.5">
                                    Uploaded {formatDate(doc.created_at)}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Bottom Link */}
                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                              <button
                                type="button"
                                onClick={() => setPreviewImage(docUrl)}
                                className="text-[11px] font-semibold text-slate-600 hover:text-indigo-600 flex items-center gap-1"
                              >
                                <Eye className="w-3 h-3" /> Quick View
                              </button>
                              <a
                                href={docUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                              >
                                Full File <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal for Document Full-Resolution Inspection */}
      {previewImage && (
        <Modal
          isOpen={!!previewImage}
          onClose={() => setPreviewImage(null)}
          title="Document High-Resolution Inspection"
          className="max-w-4xl"
        >
          <div className="space-y-3">
            <div className="max-h-[75vh] flex items-center justify-center bg-slate-950 rounded-2xl overflow-hidden p-2">
              <img
                src={previewImage}
                alt="Document full size"
                className="max-h-[72vh] w-auto object-contain rounded-xl"
              />
            </div>
            <div className="flex justify-between items-center text-xs text-slate-500 px-1">
              <span>High-resolution document stored in Supabase</span>
              <a
                href={previewImage}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1"
              >
                Open original in new tab <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

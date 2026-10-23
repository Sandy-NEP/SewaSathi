import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  useGetVerificationStatusQuery,
  useUploadDocumentMutation,
} from '../redux/api/providerApi.js';
import { Badge } from '../components/common/Badge.jsx';
import { Button } from '../components/common/Button.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { ImageUploader } from '../components/common/ImageUploader.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { ErrorMessage } from '../components/common/ErrorMessage.jsx';
import { DOCUMENT_TYPES } from '../utils/constants.js';
import { formatDate } from '../utils/formatters.js';
import { Clock, AlertCircle, FileText, Upload, CheckCircle, Briefcase } from 'lucide-react';

export const VerificationStatus = () => {
  const { data, isLoading, error, refetch } = useGetVerificationStatusQuery();
  const [uploadDocument, { isLoading: isUploadingDoc }] = useUploadDocumentMutation();

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [docType, setDocType] = useState('service_certificate');
  const [docName, setDocName] = useState('');
  const [docFile, setDocFile] = useState('');
  const [modalError, setModalError] = useState(null);

  const verification = data?.data;

  if (isLoading) {
    return (
      <div className="py-24 text-center">
        <Loader size="lg" message="Checking application verification status..." />
      </div>
    );
  }

  if (error || !verification) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4">
        <ErrorMessage
          title="No Provider Profile Found"
          message="You have not submitted a provider application yet."
          onRetry={refetch}
        />
        <div className="text-center mt-4">
          <Link to="/become-provider">
            <Button variant="primary" size="md">
              Apply as Provider Now
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const {
    status,
    admin_feedback,
    created_at,
    submitted_at = created_at,
    verified_at,
    category_name,
    documents = [],
  } = verification;

  const handleDocSubmit = async (e) => {
    e.preventDefault();
    if (!docFile) {
      setModalError('Please upload a document image.');
      return;
    }

    try {
      await uploadDocument({
        document_type: docType,
        document_name: docName || docType,
        file_path: docFile,
      }).unwrap();

      setIsUploadModalOpen(false);
      setDocFile('');
      setDocName('');
      setModalError(null);
      refetch();
    } catch (err) {
      setModalError(err?.data?.message || 'Failed to upload document.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          Provider Application Status
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Track the review status of your credentials and manage submitted documents.
        </p>
      </div>

      {/* Main Status Hero Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-card space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Category: {category_name || 'Service Professional'}
            </span>
            <div className="flex items-center gap-2 mt-1">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Application: <span className="capitalize">{status}</span>
              </h2>
              <Badge status={status} />
            </div>
          </div>

          {/* Action on status */}
          {status === 'approved' ? (
            <Link to="/provider-dashboard">
              <Button variant="primary" size="md" icon={Briefcase}>
                Go to Provider Dashboard
              </Button>
            </Link>
          ) : (
            <div className="text-xs text-slate-400">
              Submitted: {formatDate(submitted_at)}
            </div>
          )}
        </div>

        {/* State Banners */}
        {status === 'pending' && (
          <div className="p-5 rounded-2xl bg-amber-50 border border-amber-100 flex items-start gap-3 text-amber-900">
            <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <h4 className="font-bold text-sm">Under Review by SewaSathi Moderation Team</h4>
              <p className="text-amber-800 leading-relaxed">
                Your application has been received and is currently in the review queue. We verify national identity documents and trade certificates before activating booking capabilities.
              </p>
            </div>
          </div>
        )}

        {status === 'approved' && (
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-start gap-3 text-emerald-900">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <h4 className="font-bold text-sm">Congratulations! Your Provider Account is Active</h4>
              <p className="text-emerald-800 leading-relaxed">
                You are verified and listed on SewaSathi search directory. You can now setup your services, pricing, weekly availability, and receive customer booking requests.
              </p>
            </div>
          </div>
        )}

        {status === 'rejected' && (
          <div className="p-5 rounded-2xl bg-rose-50 border border-rose-100 flex items-start gap-3 text-rose-900">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <h4 className="font-bold text-sm">Application Needs Attention</h4>
              <p className="text-rose-800 leading-relaxed">
                {admin_feedback || 'Your application was not approved. Please upload clearer documents or update your profile information.'}
              </p>
            </div>
          </div>
        )}

        {/* Verification Documents List */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Submitted Documents ({documents.length})
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsUploadModalOpen(true)}
              icon={Upload}
            >
              Upload Additional Doc
            </Button>
          </div>

          {documents.length === 0 ? (
            <p className="text-xs text-slate-400">No documents uploaded yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 capitalize">
                        {doc.document_name || doc.document_type?.replace(/_/g, ' ')}
                      </h4>
                      <p className="text-[10px] text-slate-400">
                        {formatDate(doc.created_at)}
                      </p>
                    </div>
                  </div>

                  <Badge status={doc.verification_status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upload Document Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload Verification Document"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleDocSubmit} className="space-y-4">
          {modalError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-xs">
              {modalError}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Document Type
            </label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 bg-white"
            >
              {DOCUMENT_TYPES.map((dt) => (
                <option key={dt.value} value={dt.value}>
                  {dt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Document Title / Description
            </label>
            <input
              type="text"
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              placeholder="e.g. Vocational Training Certificate 2024"
              className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="space-y-1.5">
            <ImageUploader
              label="Document Image"
              value={docFile}
              fileName={docType || 'document'}
              onChange={setDocFile}
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => setIsUploadModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isUploadingDoc}
              icon={Upload}
            >
              Upload Document
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

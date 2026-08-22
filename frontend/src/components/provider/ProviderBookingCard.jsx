import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Phone, User, Check, X, Play, CheckCircle2, Eye, DollarSign, Image as ImageIcon } from 'lucide-react';
import { Badge } from '../common/Badge.jsx';
import { Button } from '../common/Button.jsx';
import { Modal } from '../common/Modal.jsx';
import { formatCurrency, formatDate, formatTime, formatDateTime } from '../../utils/formatters.js';

export const ProviderBookingCard = ({
  booking,
  onAccept = () => {},
  onReject = () => {},
  onStartJob = () => {},
  onCompleteJob = () => {},
  isLoading = false,
}) => {
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const {
    id,
    customer_name,
    customer_phone,
    service_title,
    category_name,
    issue_description,
    service_address,
    building_number,
    city,
    district,
    scheduled_date,
    scheduled_start,
    status,
    estimated_price,
    final_price,
    attachments = [],
    customer_note,
  } = booking;

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-card transition-all space-y-4">
      {/* Top Header: Customer info & status */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
            {customer_name ? customer_name.charAt(0).toUpperCase() : 'C'}
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">{customer_name || 'Customer'}</h4>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              {customer_phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400" /> {customer_phone}
                </span>
              )}
              {city && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400" /> {city}
                </span>
              )}
            </div>
          </div>
        </div>

        <Badge status={status} />
      </div>

      {/* Service Details & Scheduled Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400">Service</span>
          <p className="font-bold text-slate-800">{service_title || category_name || 'General Service'}</p>
        </div>
        <div className="space-y-1 sm:text-right">
          <span className="text-[10px] uppercase font-bold text-slate-400">
            {status === 'completed' ? 'Completed At' : 'Schedule'}
          </span>
          <div className="font-bold text-slate-800 flex items-center sm:justify-end gap-1">
            {status === 'completed' && (booking.completed_at || booking.updated_at) ? (
              <span className="text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                {formatDateTime(booking.completed_at || booking.updated_at)}
              </span>
            ) : (
              <>
                <Calendar className="w-3 h-3 text-indigo-500" /> {formatDate(scheduled_date)} at {formatTime(scheduled_start)}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Problem Description */}
      <div className="space-y-1">
        <span className="text-[10px] uppercase font-bold text-slate-400">Problem Description</span>
        <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/50 p-3 rounded-xl border border-slate-100">
          {issue_description}
        </p>
      </div>

      {/* Address */}
      <div className="flex items-start gap-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100/80">
        <MapPin className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-bold text-slate-800">{service_address}</span>
          {building_number && (
            <span className="ml-1.5 inline-block text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
              Bldg/House #{building_number}
            </span>
          )}
          <span className="block text-[11px] text-slate-500">
            {city}{district ? `, ${district}` : ''}
          </span>
        </div>
      </div>

      {/* Attached Images */}
      {attachments.length > 0 && (
        <div className="flex items-center gap-2 pt-1">
          <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
            <ImageIcon className="w-3 h-3" /> {attachments.length} photos:
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {attachments.map((att, idx) => (
              <img
                key={idx}
                src={typeof att === 'string' ? att : att.file_path}
                alt="Problem attachment"
                onClick={() => setPreviewImage(typeof att === 'string' ? att : att.file_path)}
                className="w-8 h-8 rounded-lg object-cover cursor-pointer hover:opacity-80 border border-slate-200"
              />
            ))}
          </div>
        </div>
      )}

      {/* Price info & Action buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <span className="text-xs text-slate-500 font-medium">Estimated Price:</span>
          <span className="text-sm font-black text-indigo-600">
            {formatCurrency(final_price || estimated_price || 500)}
          </span>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Link to={`/bookings/${id}`} className="flex-1 sm:flex-initial">
            <Button variant="outline" size="sm" className="w-full" icon={Eye}>
              Details
            </Button>
          </Link>

          {/* Conditional Workflow Action Buttons */}
          {status === 'pending' && (
            <>
              <Button
                variant="danger"
                size="sm"
                onClick={() => typeof onReject === 'function' && onReject(id)}
                disabled={isLoading}
                icon={X}
              >
                Reject
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => typeof onAccept === 'function' && onAccept(id)}
                isLoading={isLoading}
                icon={Check}
              >
                Accept
              </Button>
            </>
          )}

          {status === 'accepted' && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => typeof onStartJob === 'function' && onStartJob(id)}
              isLoading={isLoading}
              icon={Play}
            >
              Start Job
            </Button>
          )}

          {status === 'in_progress' && (
            <Button
              variant="success"
              size="sm"
              onClick={() => typeof onCompleteJob === 'function' && onCompleteJob(id)}
              isLoading={isLoading}
              icon={CheckCircle2}
            >
              Complete Job
            </Button>
          )}
        </div>
      </div>

      {/* Image Preview Lightbox Modal */}
      {previewImage && (
        <Modal isOpen={!!previewImage} onClose={() => setPreviewImage(null)} title="Problem Photo Preview">
          <div className="max-h-[70vh] overflow-hidden rounded-2xl flex items-center justify-center bg-slate-950">
            <img
              src={previewImage}
              alt="Issue preview"
              className="max-h-[70vh] w-auto object-contain rounded-2xl"
            />
          </div>
        </Modal>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  useGetMyServicesQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
  useGetCategoriesQuery,
} from '../redux/api/serviceApi.js';
import { Button } from '../components/common/Button.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { ConfirmDialog } from '../components/common/ConfirmDialog.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { formatCurrency } from '../utils/formatters.js';
import { PRICING_TYPES } from '../utils/constants.js';
import { Plus, Edit2, Trash2, Layers, DollarSign, Check, AlertCircle } from 'lucide-react';

export const ManageServices = () => {
  const { data: servData, isLoading, refetch } = useGetMyServicesQuery();
  const { data: catData } = useGetCategoriesQuery();

  const [createService, { isLoading: isCreating }] = useCreateServiceMutation();
  const [updateService, { isLoading: isUpdating }] = useUpdateServiceMutation();
  const [deleteService, { isLoading: isDeleting }] = useDeleteServiceMutation();

  const services = servData?.data || [];
  const categories = catData?.data || [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const [formData, setFormData] = useState({
    category_id: '',
    title: '',
    description: '',
    pricing_type: 'starting_from',
    starting_price: 500,
    hourly_rate: '',
    fixed_price: '',
  });
  const [formError, setFormError] = useState(null);

  const handleOpenAdd = () => {
    setEditingService(null);
    setFormData({
      category_id: categories[0]?.id || '',
      title: '',
      description: '',
      pricing_type: 'starting_from',
      starting_price: 500,
      hourly_rate: '',
      fixed_price: '',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s) => {
    setEditingService(s);
    setFormData({
      category_id: s.category_id || categories[0]?.id || '',
      title: s.title || '',
      description: s.description || '',
      pricing_type: s.pricing_type || 'starting_from',
      starting_price: s.starting_price || 500,
      hourly_rate: s.hourly_rate || '',
      fixed_price: s.fixed_price || '',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.title.trim()) {
      setFormError('Please provide a service title.');
      return;
    }

    try {
      const payload = {
        ...formData,
        starting_price: parseFloat(formData.starting_price) || 0,
        hourly_rate: formData.hourly_rate ? parseFloat(formData.hourly_rate) : null,
        fixed_price: formData.fixed_price ? parseFloat(formData.fixed_price) : null,
      };

      if (editingService) {
        await updateService({ id: editingService.id, ...payload }).unwrap();
      } else {
        await createService(payload).unwrap();
      }

      setIsModalOpen(false);
      refetch();
    } catch (err) {
      setFormError(err?.data?.message || 'Failed to save service.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    try {
      await deleteService(deleteTargetId).unwrap();
      setDeleteTargetId(null);
      refetch();
    } catch (err) {
      alert(err?.data?.message || 'Failed to delete service.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            My Services & Pricing
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Create specific service items, specify pricing models (Hourly, Fixed, Starting From), and descriptions.
          </p>
        </div>

        <Button variant="primary" size="md" onClick={handleOpenAdd} icon={Plus}>
          Add New Service
        </Button>
      </div>

      {isLoading ? (
        <div className="py-20 text-center">
          <Loader size="md" message="Loading your services..." />
        </div>
      ) : services.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No services added yet"
          description="Add your first service offering with your custom pricing to start accepting bookings."
          actionLabel="Add Service Now"
          onAction={handleOpenAdd}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-card transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                      {s.category_name || 'Service'}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-1.5">{s.title}</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-indigo-600 block">
                      {formatCurrency(s.starting_price)}
                    </span>
                    <span className="text-[10px] text-slate-400 capitalize">
                      {s.pricing_type?.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {s.description && (
                  <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                    {s.description}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-50">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenEdit(s)}
                  icon={Edit2}
                >
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                  onClick={() => setDeleteTargetId(s.id)}
                  icon={Trash2}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Service Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingService ? 'Edit Service' : 'Add New Service'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-xs">
              {formError}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Category
            </label>
            <select
              value={formData.category_id}
              onChange={(e) => setFormData((prev) => ({ ...prev, category_id: e.target.value }))}
              className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Service Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Pipe Leak Inspection & Repair"
              className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Description
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Provide details about what is included in this service."
              className="w-full p-3 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Pricing Model
              </label>
              <select
                value={formData.pricing_type}
                onChange={(e) => setFormData((prev) => ({ ...prev, pricing_type: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white"
              >
                {PRICING_TYPES.map((pt) => (
                  <option key={pt.value} value={pt.value}>
                    {pt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Starting Rate (NPR) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.starting_price}
                onChange={(e) => setFormData((prev) => ({ ...prev, starting_price: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isCreating || isUpdating}
            >
              {editingService ? 'Save Changes' : 'Create Service'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Service"
        message="Are you sure you want to remove this service from your catalog? Existing bookings will remain unaffected."
        isLoading={isDeleting}
      />
    </div>
  );
};

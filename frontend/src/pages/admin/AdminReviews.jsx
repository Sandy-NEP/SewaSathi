import React, { useState } from 'react';
import {
  useGetAdminReviewsQuery,
  useDeleteAdminReviewMutation,
} from '../../redux/api/adminApi.js';
import { Rating } from '../../components/common/Rating.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { Pagination } from '../../components/common/Pagination.jsx';
import { formatDate } from '../../utils/formatters.js';
import { Trash2, MessageSquare, Star } from 'lucide-react';

export const AdminReviews = () => {
  const [page, setPage] = useState(1);
  const { data, isLoading, refetch } = useGetAdminReviewsQuery({ page, limit: 10 });
  const [deleteReview] = useDeleteAdminReviewMutation();

  const reviews = data?.data?.reviews || [];
  const totalPages = data?.data?.totalPages || 1;

  const handleDelete = async (id) => {
    if (window.confirm('Delete this customer review? The provider rating will automatically recompute.')) {
      await deleteReview(id).unwrap();
      refetch();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Review Moderation</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Monitor feedback submitted by customers for completed jobs. Remove any fraudulent or abusive comments.
        </p>
      </div>

      {isLoading ? (
        <div className="py-20 text-center">
          <Loader size="md" message="Loading reviews..." />
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-xs">No reviews submitted yet.</div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-100">
            {reviews.map((r) => (
              <div key={r.id} className="p-6 flex flex-col sm:flex-row items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3">
                    <Rating value={r.rating} size="sm" />
                    <span className="text-xs font-bold text-slate-900">
                      {r.customer_name} ➔ {r.provider_name}
                    </span>
                    <span className="text-[10px] text-slate-400">{formatDate(r.created_at)}</span>
                  </div>

                  {r.comment && (
                    <p className="text-xs text-slate-700 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 leading-relaxed">
                      "{r.comment}"
                    </p>
                  )}
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  className="text-rose-600 hover:bg-rose-50"
                  onClick={() => handleDelete(r.id)}
                  icon={Trash2}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>

          <div className="px-6">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
};

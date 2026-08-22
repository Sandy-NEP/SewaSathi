import React, { useState } from 'react';
import { useGetMyReviewsQuery } from '../redux/api/reviewApi.js';
import { Rating } from '../components/common/Rating.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Pagination } from '../components/common/Pagination.jsx';
import { formatDate } from '../utils/formatters.js';
import { Star, MessageSquare } from 'lucide-react';

export const MyReviews = () => {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetMyReviewsQuery({ page, limit: 10 });

  const reviews = data?.data?.reviews || [];
  const totalPages = data?.data?.totalPages || 1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">My Submitted Reviews</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Reviews you have written for completed service appointments.
        </p>
      </div>

      {isLoading ? (
        <div className="py-20 text-center">
          <Loader size="md" message="Loading your reviews..." />
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No reviews yet"
          description="Once your booked services are marked as completed, you can write reviews here."
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Provider: {r.provider_name}
                  </h3>
                  <span className="text-xs text-slate-400">{formatDate(r.created_at)}</span>
                </div>
                <Rating value={r.rating} size="md" />
              </div>

              {r.comment && (
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  "{r.comment}"
                </p>
              )}
            </div>
          ))}

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { useCreateReviewMutation } from '../../redux/api/reviewApi.js';
import { Rating } from '../common/Rating.jsx';
import { Button } from '../common/Button.jsx';
import { Star, MessageSquare, AlertCircle, CheckCircle } from 'lucide-react';

export const ReviewForm = ({ booking, onSuccess, onCancel }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState(null);

  const [createReview, { isLoading }] = useCreateReviewMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!rating || rating < 1 || rating > 5) {
      setFormError('Please select a rating between 1 and 5 stars.');
      return;
    }

    setFormError(null);

    try {
      await createReview({
        booking_id: booking.id,
        rating,
        comment: comment.trim(),
      }).unwrap();

      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setFormError(err?.data?.message || 'Failed to submit review. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="text-center pb-2">
        <h4 className="text-base font-bold text-slate-900">How was your service experience?</h4>
        <p className="text-xs text-slate-500 mt-0.5">
          Share your feedback for {booking.provider_name || 'the service provider'}
        </p>
      </div>

      {formError && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-100 flex items-start gap-2.5 text-rose-700 text-xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      {/* Star Rating selector */}
      <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
        <span className="text-xs font-bold text-slate-600 mb-2 uppercase tracking-wider">
          Tap stars to rate
        </span>
        <Rating
          value={rating}
          onChange={setRating}
          size="lg"
          interactive
        />
        <span className="text-xs font-extrabold text-amber-500 mt-2">
          {rating === 5 && 'Outstanding ⭐⭐⭐⭐⭐'}
          {rating === 4 && 'Very Good ⭐⭐⭐⭐'}
          {rating === 3 && 'Average ⭐⭐⭐'}
          {rating === 2 && 'Poor ⭐⭐'}
          {rating === 1 && 'Terrible ⭐'}
        </span>
      </div>

      {/* Feedback Comment */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
          Detailed Review / Feedback (Optional)
        </label>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="E.g., Arrived on time, identified the problem quickly and cleaned up afterwards."
          className="w-full p-3.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 leading-relaxed"
          maxLength={1000}
        />
        <div className="flex justify-between text-[10px] text-slate-400">
          <span>Honest reviews help other customers hire with confidence.</span>
          <span>{comment.length}/1000</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
        {onCancel && (
          <Button variant="outline" size="sm" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isLoading}
          icon={CheckCircle}
        >
          Submit Review
        </Button>
      </div>
    </form>
  );
};

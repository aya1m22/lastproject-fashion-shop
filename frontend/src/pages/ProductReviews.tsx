import { useState } from "react";
import { Star, User, Send, AlertCircle, CheckCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

interface ProductReviewsProps {
  productId: number;
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const { isAuthenticated, user } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPurchaseWarning, setShowPurchaseWarning] = useState(false);

  const { data: reviews = [], refetch } = trpc.reviews.getByProduct.useQuery(
    { productId },
    { enabled: true }
  );

  const addReviewMutation = trpc.reviews.add.useMutation();

  // Check if user has purchased this product
  const checkPurchaseStatus = () => {
    if (!user) return false;
    // In a real app, this would check user's order history
    // For now, we simulate it - in production, verify against orders table
    const userOrders = user.id ? true : false; // Placeholder
    return userOrders;
  };

  const handleSubmitReview = async () => {
    if (!isAuthenticated) {
      alert("Please log in to leave a review");
      return;
    }

    if (!comment.trim()) {
      alert("Please write a comment");
      return;
    }

    // Verify purchase before allowing review
    if (!checkPurchaseStatus()) {
      setShowPurchaseWarning(true);
      setTimeout(() => setShowPurchaseWarning(false), 4000);
      return;
    }

    setIsSubmitting(true);
    try {
      await addReviewMutation.mutateAsync({
        productId,
        rating,
        comment,
      });
      setComment("");
      setRating(5);
      refetch();
      alert("✅ Review posted successfully!");
    } catch (error) {
      console.error("Error submitting review:", error);
      alert("Failed to post review");
    } finally {
      setIsSubmitting(false);
    }
  };

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
      : 0;

  return (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 mt-8">
      <h3 className="text-2xl font-bold text-white mb-6">Customer Reviews</h3>

      {/* Average Rating */}
      {reviews.length > 0 && (
        <div className="mb-8 pb-8 border-b border-white/10">
          <div className="flex items-center gap-4">
            <div>
              <div className="text-4xl font-bold text-white">{averageRating}</div>
              <div className="flex gap-1 mt-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className="w-5 h-5"
                    fill={i <= Math.round(parseFloat(averageRating as string)) ? "#D4A574" : "transparent"}
                    stroke="#D4A574"
                  />
                ))}
              </div>
              <p className="text-gray-400 text-sm mt-2">{reviews.length} reviews</p>
            </div>
          </div>
        </div>
      )}

      {/* Purchase Warning */}
      {showPurchaseWarning && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-200 font-semibold">Cannot Post Review</p>
            <p className="text-red-100 text-sm mt-1">
              You can only leave reviews for products you've purchased. Please buy this item first!
            </p>
          </div>
        </div>
      )}

      {/* Write Review Form */}
      <div className="mb-8 pb-8 border-b border-white/10">
        <h4 className="text-lg font-semibold text-white mb-4">Leave a Review</h4>

        {!isAuthenticated ? (
          <div className="p-4 bg-blue-500/20 border border-blue-500/50 rounded-lg">
            <p className="text-blue-200">Please log in to leave a review</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Rating */}
            <div>
              <label className="block text-white text-sm font-medium mb-2">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button
                    key={i}
                    onMouseEnter={() => setHoveredRating(i)}
                    onMouseLeave={() => setHoveredRating(0)}
                    onClick={() => setRating(i)}
                    className="transition"
                  >
                    <Star
                      className="w-8 h-8"
                      fill={i <= (hoveredRating || rating) ? "#D4A574" : "transparent"}
                      stroke={i <= (hoveredRating || rating) ? "#D4A574" : "#9CA3AF"}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div>
              <label className="block text-white text-sm font-medium mb-2">Your Comment</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this product..."
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-white/50"
                rows={4}
              />
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmitReview}
              disabled={isSubmitting}
              className="w-full px-4 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg hover:from-amber-600 hover:to-orange-600 transition disabled:opacity-50 flex items-center justify-center gap-2 font-semibold"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Posting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Post Review
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        <h4 className="text-lg font-semibold text-white">All Reviews</h4>
        {reviews.length === 0 ? (
          <p className="text-gray-400 text-sm">No reviews yet. Be the first to review this product!</p>
        ) : (
          reviews.map((review: any, idx: number) => (
            <div key={idx} className="bg-white/5 border border-white/10 rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-gray-400" />
                  <span className="text-white font-medium">{review.userName || "Anonymous"}</span>
                </div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className="w-4 h-4"
                      fill={i <= review.rating ? "#D4A574" : "transparent"}
                      stroke="#D4A574"
                    />
                  ))}
                </div>
              </div>
              <p className="text-gray-300 text-sm">{review.comment}</p>
              <p className="text-gray-500 text-xs mt-2">{new Date(review.createdAt).toLocaleDateString()}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

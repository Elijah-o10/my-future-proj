import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";

interface ReviewFormProps {
  toUserId: number;
  serviceId?: number;
  productId?: number;
  onSuccess?: () => void;
}

export default function ReviewForm({ toUserId, serviceId, productId, onSuccess }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  
  const { user: currentUser, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createReviewMutation = useMutation({
    mutationFn: async (reviewData: {
      fromUserId: number;
      toUserId: number;
      serviceId?: number;
      productId?: number;
      rating: number;
      comment?: string;
    }) => {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reviewData),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Failed to submit review" }));
        throw new Error(error.message || "Failed to submit review");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Review submitted!",
        description: "Your review has been posted successfully.",
      });
      // Reset form
      setRating(0);
      setComment("");
      setIsVisible(false);
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ["/api/users", toUserId, "reviews"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", toUserId] });
      if (serviceId) {
        queryClient.invalidateQueries({ queryKey: ["/api/services", serviceId, "reviews"] });
      }
      if (productId) {
        queryClient.invalidateQueries({ queryKey: ["/api/products", productId, "reviews"] });
      }
      onSuccess?.();
    },
    onError: (error) => {
      toast({
        title: "Failed to submit review",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated || !currentUser) {
      toast({
        title: "Please sign in",
        description: "You need to be signed in to leave a review.",
        variant: "destructive",
      });
      return;
    }

    if (currentUser.id === toUserId) {
      toast({
        title: "Cannot review yourself",
        description: "You cannot leave a review for yourself.",
        variant: "destructive",
      });
      return;
    }

    if (rating === 0) {
      toast({
        title: "Rating required",
        description: "Please select a rating from 1-5 stars.",
        variant: "destructive",
      });
      return;
    }

    createReviewMutation.mutate({
      fromUserId: currentUser.id,
      toUserId,
      serviceId,
      productId,
      rating,
      comment: comment.trim() || undefined,
    });
  };

  if (!isAuthenticated) {
    return (
      <Card className="border-dashed border-2 border-slate-300">
        <CardContent className="p-6 text-center">
          <p className="text-slate-600 mb-4">Sign in to leave a review</p>
          <Button
            onClick={() => window.location.href = "/auth"}
            variant="outline"
          >
            Sign In
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (currentUser?.id === toUserId) {
    return null; // Don't show review form for own profile
  }

  if (!isVisible) {
    return (
      <div className="text-center">
        <Button
          onClick={() => setIsVisible(true)}
          variant="outline"
          className="bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 border-purple-200"
        >
          <Star className="w-4 h-4 mr-2" />
          Write a Review
        </Button>
      </div>
    );
  }

  return (
    <Card className="border-purple-200 shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold text-gray-900">
          Leave a Review
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="rating" className="text-sm font-medium text-gray-700 mb-2 block">
              Rating *
            </Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= (hoveredRating || rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="comment" className="text-sm font-medium text-gray-700 mb-2 block">
              Comment (optional)
            </Label>
            <Textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience..."
              className="min-h-[100px] resize-none"
              maxLength={500}
            />
            <div className="text-xs text-gray-500 mt-1">
              {comment.length}/500 characters
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="submit"
              disabled={createReviewMutation.isPending || rating === 0}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              {createReviewMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit Review
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsVisible(false)}
              disabled={createReviewMutation.isPending}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
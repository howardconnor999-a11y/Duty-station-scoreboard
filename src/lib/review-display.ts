import type { ApprovedReview } from "@/lib/types";

export function reviewHasWrittenDetail(review: ApprovedReview): boolean {
  return Boolean(
    review.lived ||
      review.yearsStationed ||
      review.familyStage.length > 0 ||
      review.wouldChooseAgain ||
      review.highlights.length > 0 ||
      review.watchouts.length > 0 ||
      review.bestFor.length > 0 ||
      review.incomingTip ||
      review.wishKnew ||
      review.notes ||
      review.pros ||
      review.cons ||
      review.kidsNotes ||
      review.livingPreference ||
      Object.values(review.offPostTags).some((tags) => tags.length > 0) ||
      Object.values(review.localRecommendations).some((value) => value.trim()),
  );
}

export function reviewHasStarRatings(review: ApprovedReview): boolean {
  return Object.values(review.ratings).some((value) => value !== null);
}

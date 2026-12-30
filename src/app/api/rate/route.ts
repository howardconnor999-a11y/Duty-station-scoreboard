import { handleQuickRatingSubmission } from "@/lib/submit-review";

export async function POST(request: Request) {
  return handleQuickRatingSubmission(request);
}

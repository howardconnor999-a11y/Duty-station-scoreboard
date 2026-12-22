import { handleReviewSubmission } from "@/lib/submit-review";

export async function POST(request: Request) {
  return handleReviewSubmission(request);
}

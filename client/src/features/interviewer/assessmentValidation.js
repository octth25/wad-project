export const ASSESSMENT_FEEDBACK_MAX = 2000;

export function validateAssessment({ score, feedback }) {
  const fields = {};
  const rawScore = typeof score === "string" ? score.trim() : score;
  const parsedScore =
    rawScore === "" || rawScore === null || rawScore === undefined ? NaN : Number(rawScore);

  if (!Number.isInteger(parsedScore) || parsedScore < 1 || parsedScore > 5) {
    fields.score = "Vui lòng chọn điểm đánh giá là số nguyên từ 1 đến 5.";
  }

  const trimmedFeedback = typeof feedback === "string" ? feedback.trim() : "";
  if (trimmedFeedback.length < 1 || trimmedFeedback.length > ASSESSMENT_FEEDBACK_MAX) {
    fields.feedback = `Vui lòng nhập nhận xét phỏng vấn từ 1 đến ${ASSESSMENT_FEEDBACK_MAX} ký tự.`;
  }

  return fields;
}

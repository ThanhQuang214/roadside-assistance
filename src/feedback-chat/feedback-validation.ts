// Validation đánh giá (UC06 – M2) và tin nhắn (UC07 – M4) – dùng chung API và form. Quy tắc: api-contract.md §1.4, §3.7.
import type { FieldError } from '../auth/auth-validation.ts';

export const MAX_COMMENT = 500;
export const MAX_MESSAGE = 1000;

export function validateReview(b: any): FieldError | null {
  if (!(Number.isInteger(b?.stars) && b.stars >= 1 && b.stars <= 5)) return { field: 'stars', message: 'Vui lòng chọn số sao từ 1 đến 5.' };
  if (b.comment != null && (typeof b.comment !== 'string' || b.comment.trim().length > MAX_COMMENT)) {
    return { field: 'comment', message: `Nhận xét tối đa ${MAX_COMMENT} ký tự.` };
  }
  return null;
}

export function validateMessage(content: unknown): FieldError | null {
  const n = typeof content === 'string' ? content.trim().length : 0;
  return n >= 1 && n <= MAX_MESSAGE ? null : { field: 'content', message: `Tin nhắn phải có từ 1 đến ${MAX_MESSAGE} ký tự.` };
}

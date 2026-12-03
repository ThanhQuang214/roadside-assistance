// AISubsystem – phân hệ giao tiếp Actor S1 (Dịch vụ AI phân loại sự cố), cùng mẫu với MapsSubsystem.
// Thiết kế: docs/design/M1-tuan3-ai-phan-loai.md. Dịch vụ Python ở ai-service/ (TF-IDF + Logistic Regression).
import { INCIDENT_TYPES, URGENCIES, type IncidentType, type Urgency } from './incident-types.ts';

export type AiClassification = { incidentType: IncidentType; urgency: Urgency; confidence: number };

/** Interface của phân hệ: đổi mô hình (scikit-learn, LLM…) chỉ cần cài lại interface này. Lỗi/timeout → ném lỗi. */
export interface IAiSubsystem {
  classify(description: string): Promise<AiClassification>;
}

/** Gọi `POST {baseUrl}/classify`; quá `timeoutMs` (UC03-4.1: 5 giây) hoặc trả dữ liệu ngoài danh sách nhãn → ném lỗi. */
export class HttpAiSubsystem implements IAiSubsystem {
  readonly baseUrl: string;
  readonly timeoutMs: number;

  constructor(baseUrl = process.env.AI_URL ?? 'http://localhost:8001', timeoutMs = 5000) {
    this.baseUrl = baseUrl;
    this.timeoutMs = timeoutMs;
  }

  async classify(description: string): Promise<AiClassification> {
    const r = await fetch(`${this.baseUrl}/classify`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ description }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    const d = await r.json() as Partial<AiClassification>;
    if (!r.ok || !INCIDENT_TYPES.includes(d.incidentType!) || !URGENCIES.includes(d.urgency!)
      || typeof d.confidence !== 'number' || d.confidence < 0 || d.confidence > 1) {
      throw new Error(`AI trả dữ liệu không hợp lệ (HTTP ${r.status})`);
    }
    return { incidentType: d.incidentType!, urgency: d.urgency!, confidence: d.confidence };
  }
}

let instance: IAiSubsystem | undefined;

export function getAiSubsystem(): IAiSubsystem {
  return (instance ??= new HttpAiSubsystem());
}

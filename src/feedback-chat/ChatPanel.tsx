// UC07 Trao đổi thông tin theo mã đơn (M4) – khung chat polling, dùng ở S04 (người gặp sự cố) và C-02 (công ty).
// Thiết kế: docs/design/M4-tuan3-chat-cam-nang.md. Cha đặt key={requestId} để đổi đơn là làm mới khung chat.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { apiFetch, useAuth } from '../auth/session.tsx';
import { Alert } from '../shared/ui/feedback.tsx';
import { Button, CARD, Field } from '../shared/ui/form.tsx';
import { formatTime } from '../shared/ui/format.ts';
import { usePolling } from '../shared/ui/use-polling.ts';
import type { Message, MessageList } from './chat.api.ts';
import { MAX_MESSAGE, validateMessage } from './feedback-validation.ts';

export function ChatPanel({ requestId, otherName, canSend }: { requestId: number; otherName: string; canSend: boolean }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [lastReadOutgoingId, setLastReadOutgoingId] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [sendError, setSendError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [sending, setSending] = useState(false);
  const lastId = useRef(0);
  const latestLoad = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);

  // Chỉ lấy tin mới hơn tin cuối đã có; lượt polling chồng nhau thì bỏ tin trùng id.
  async function load() {
    const loadId = ++latestLoad.current;
    try {
      const { items, lastReadOutgoingId: readId } = await apiFetch<MessageList>(`/rescue-requests/${requestId}/messages?afterId=${lastId.current}`);
      // Lượt tải cũ có thể về sau lượt tải mới. Mốc đã xem chỉ tiến lên.
      if (readId != null) setLastReadOutgoingId((previous) => Math.max(previous ?? 0, readId));
      if (items.length) {
        for (const item of items) lastId.current = Math.max(lastId.current, item.id);
        setMessages((prev) => {
          const byId = new Map(prev.map((message) => [message.id, message]));
          for (const item of items) byId.set(item.id, item);
          return [...byId.values()].sort((a, b) => a.id - b.id);
        });
      }
      if (loadId === latestLoad.current) setLoadError('');
    } catch (e) {
      if (loadId === latestLoad.current) setLoadError((e as Error).message);
    }
  }
  // Đơn đã kết thúc không nhận thêm tin → tải một lần, không polling.
  usePolling(load, canSend ? 3000 : null, [requestId]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages.length]);

  // Gửi xong thì tải lại theo afterId (không tự chèn tin) để không bỏ sót tin bên kia gửi xen giữa.
  async function send(e: FormEvent) {
    e.preventDefault();
    const fieldErr = validateMessage(text);
    if (fieldErr) return setSendError(fieldErr.message);
    setSending(true);
    try {
      await apiFetch(`/rescue-requests/${requestId}/messages`, { method: 'POST', body: JSON.stringify({ content: text }) });
      setText((draft) => draft === text ? '' : draft);
      setSendError('');
      await load();
    } catch (e) {
      setSendError((e as Error).message); // giữ nội dung để gửi lại
    } finally {
      setSending(false);
    }
  }

  return (
    <section className={`${CARD} flex flex-col gap-3`} aria-label="Trao đổi tin nhắn">
      <h2 className="text-heading">Trao đổi với {otherName}</h2>
      {loadError && <Alert tone="warning">Chưa tải được tin nhắn mới: {loadError}</Alert>}
      <div ref={listRef} role="log" aria-label="Tin nhắn" className="flex max-h-72 min-h-24 flex-col gap-2 overflow-y-auto rounded-control bg-background p-3">
        {messages.length === 0 && <p className="m-auto text-body-sm text-text-sub">Chưa có tin nhắn nào.</p>}
        {messages.map((m) => {
          const mine = m.senderUserId === user?.id;
          return (
            <div key={m.id} className={`flex max-w-[85%] flex-col gap-0.5 ${mine ? 'items-end self-end' : 'items-start self-start'}`}>
              <p className={`whitespace-pre-line break-words rounded-card px-3 py-2 text-body-sm ${mine ? 'bg-primary text-surface' : 'border border-border bg-surface'}`}>
                {m.content}
              </p>
              <span className="text-caption text-text-sub">
                {mine ? 'Bạn' : otherName} · {formatTime(m.createdAt)}
                {mine && m.id === lastReadOutgoingId && <span> · <span className="font-medium text-primary">Đã xem</span></span>}
              </span>
            </div>
          );
        })}
      </div>
      {canSend ? (
        <form onSubmit={send} noValidate className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <Field label="Tin nhắn" placeholder="Nhập nội dung cần trao đổi…" maxLength={MAX_MESSAGE} value={text}
              onChange={(e) => { setText(e.target.value); setSendError(''); }} error={sendError || undefined} />
          </div>
          {/* mt-6 = chiều cao nhãn + khoảng cách, để nút thẳng hàng với ô nhập */}
          <Button className="mt-6" loading={sending} loadingText="Đang gửi…">Gửi</Button>
        </form>
      ) : (
        <p className="text-body-sm text-text-sub">Đơn cứu hộ đã kết thúc, chỉ xem lại được tin nhắn.</p>
      )}
    </section>
  );
}

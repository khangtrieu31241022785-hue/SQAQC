import React, { useState } from 'react';
import {
  ChevronDown,
  MessageSquareText,
  Send,
  Star,
} from 'lucide-react';

interface FeedbackViewProps {
  notify: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    description?: string
  ) => void;
}

const FAQS = [
  {
    question: 'Làm thế nào để tra cứu đơn hàng?',
    answer:
      'Chọn mục “Tra cứu đơn hàng”, nhập số điện thoại đã dùng khi đặt hàng và bấm Tìm kiếm.',
  },
  {
    question: 'Khi nào đơn hàng có thể được hủy?',
    answer:
      'Đơn ở trạng thái Chờ xác nhận có thể được hủy tại màn hình tra cứu đơn bằng số điện thoại.',
  },
  {
    question: 'Tôi có thể đặt set quà theo yêu cầu không?',
    answer:
      'Có. Chọn “Set Quà Thiết Kế Riêng”, điền dịp, số lượng, ngân sách và yêu cầu khắc để gửi đề xuất.',
  },
  {
    question: 'Mã Đại sứ được áp dụng như thế nào?',
    answer:
      'Chọn một Đại sứ trong “Góc Đại sứ” hoặc nhập mã trong giỏ hàng trước khi hoàn tất đơn.',
  },
];

export const FeedbackView: React.FC<FeedbackViewProps> = ({ notify }) => {
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [category, setCategory] = useState('Câu hỏi sản phẩm');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (message.trim().length < 10) {
      notify('warning', 'Nội dung chưa đủ chi tiết', 'Vui lòng nhập ít nhất 10 ký tự.');
      return;
    }

    setSubmitting(true);
    const feedback = {
      category,
      rating,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };
    const saved = (() => {
      try {
        const existing = JSON.parse(localStorage.getItem('lotusshop_feedback') || '[]');
        return Array.isArray(existing) ? [...existing, feedback] : [feedback];
      } catch {
        return [feedback];
      }
    })();
    localStorage.setItem('lotusshop_feedback', JSON.stringify(saved));

    window.setTimeout(() => {
      setSubmitting(false);
      setMessage('');
      setRating(5);
      notify(
        'success',
        'Đã gửi phản hồi',
        'Lotus Shop đã ghi nhận góp ý của bạn. Cảm ơn bạn đã đồng hành!'
      );
    }, 350);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_.95fr]">
      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
            <MessageSquareText className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              Trung tâm hỗ trợ
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
              Câu hỏi thường gặp
            </h1>
          </div>
        </div>

        <div className="mt-6 divide-y divide-stone-100 rounded-2xl border border-stone-200">
          {FAQS.map((faq, index) => {
            const open = openFaq === index;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? -1 : index)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-sm font-bold text-slate-800">{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition ${
                      open ? 'rotate-180 text-emerald-700' : ''
                    }`}
                  />
                </button>
                {open && (
                  <p className="px-5 pb-5 text-sm leading-6 text-slate-600">{faq.answer}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl bg-gradient-to-br from-emerald-950 to-emerald-800 p-5 text-white shadow-lg sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">
          Gửi phản hồi
        </p>
        <h2 className="mt-2 text-2xl font-extrabold">Chúng tôi đang lắng nghe</h2>
        <p className="mt-2 text-sm leading-6 text-emerald-100">
          Chia sẻ trải nghiệm để Lotus Shop cải thiện dịch vụ tốt hơn.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-xs font-semibold text-emerald-100">
              Chủ đề
            </label>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white outline-none focus:border-rose-300"
            >
              <option className="text-slate-900">Câu hỏi sản phẩm</option>
              <option className="text-slate-900">Trải nghiệm mua hàng</option>
              <option className="text-slate-900">Giao hàng &amp; thanh toán</option>
              <option className="text-slate-900">Đề xuất tính năng</option>
              <option className="text-slate-900">Khiếu nại khác</option>
            </select>
          </div>

          <fieldset>
            <legend className="mb-2 text-xs font-semibold text-emerald-100">
              Mức độ hài lòng
            </legend>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${star} sao`}
                  className="rounded-lg p-1 transition hover:scale-110"
                >
                  <Star
                    className={`h-7 w-7 ${
                      star <= rating
                        ? 'fill-amber-300 text-amber-300'
                        : 'text-white/35'
                    }`}
                  />
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="feedback-message" className="mb-2 block text-xs font-semibold text-emerald-100">
              Nội dung
            </label>
            <textarea
              id="feedback-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={5}
              maxLength={500}
              placeholder="Bạn cần hỗ trợ điều gì..."
              className="w-full resize-none rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white outline-none placeholder:text-emerald-200/60 focus:border-rose-300"
            />
            <p className="mt-1 text-right text-[11px] text-emerald-200">
              {message.length}/500
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-950 shadow-sm transition hover:bg-rose-50 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Đang gửi...' : 'Gửi phản hồi'}
          </button>
        </form>
      </section>
    </div>
  );
};

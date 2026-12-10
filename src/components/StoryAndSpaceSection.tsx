import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Clock, MapPin, Phone } from 'lucide-react';
import {
  INTERIOR_IMAGE,
  RESERVATION_TIME_SLOTS,
  STORE_BRANCHES,
} from '../data/menu';
import type { ReservationInput, ReservationRecord } from '../types/shop';
import { validateReservationForm } from '../utils/shopLogic';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface StoryAndSpaceSectionProps {
  onCreateReservation: (input: ReservationInput) => ReservationRecord;
}

const CUSTOMER_QUOTES = [
  {
    quote:
      'Trà sữa Ô Long ở đây giữ rõ mùi trà rang hậu thanh, chọn 50% đường và ít đá là vừa vặn cả buổi chiều làm việc.',
    author: 'Lê Thảo Vy',
    context: 'Kiến trúc sư · Khách quen chi nhánh Lê Thánh Tôn',
  },
  {
    quote:
      'Cold Brew Cam Sả uống cực kỳ sạch vị, không gắt cổ. Đặt giao về văn phòng tách đá riêng vẫn thơm như uống tại quầy.',
    author: 'Phạm Quốc Bảo',
    context: 'Quản lý sản phẩm · Thảo Điền',
  },
];

function getTomorrowIsoDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split('T')[0];
}

export function StoryAndSpaceSection({
  onCreateReservation,
}: StoryAndSpaceSectionProps) {
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [branchId, setBranchId] = useState(STORE_BRANCHES[0].id);
  const [date, setDate] = useState(getTomorrowIsoDate);
  const [timeSlot, setTimeSlot] = useState(RESERVATION_TIME_SLOTS[2]);
  const [guests, setGuests] = useState(2);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState<ReservationRecord | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload: ReservationInput = {
      guestName,
      phone,
      branchId,
      date,
      timeSlot,
      guests,
      note,
    };
    const nextErrors = validateReservationForm(payload);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    const saved = onCreateReservation(payload);
    setConfirmed(saved);
    setGuestName('');
    setPhone('');
    setNote('');
  };

  return (
    <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10 lg:py-20">
      {/* Part 1: Craft & Story */}
      <div id="story" className="scroll-mt-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <Reveal className="lg:col-span-7">
            <div className="group aspect-[16/9] w-full overflow-hidden rounded-2xl border border-hairline bg-subtle">
              <ResilientImage
                src={INTERIOR_IMAGE}
                alt="Không gian quán cà phê và trà sữa Lá & Hạt với quầy đá travertine và ánh nắng chiều"
                fallbackTitle="Không gian Lá & Hạt Sài Gòn"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </Reveal>

          <Reveal delayMs={90} className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.08em] text-accent">
              Câu chuyện nguyên liệu
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-ink lg:text-4xl">
              Một quầy bar cho cả người mê cà phê lẫn người sành trà.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted lg:text-[15px]">
              Thay vì chạy theo syrup ngọt gắt, Lá &amp; Hạt chọn làm việc trực tiếp cùng nông hộ
              Cầu Đất (1.500m) và xưởng sao trà Ô Long tại Bảo Lộc. Cà phê được rang mẻ nhỏ mỗi
              thứ Hai, còn trà sữa được ủ nguyên lá ở nhiệt độ kiểm soát 88°C để giữ trọn hương thơm
              tự nhiên.
            </p>

            {/* Adjacent proof quotes */}
            <div className="mt-8 space-y-5 border-t border-hairline pt-6">
              {CUSTOMER_QUOTES.map((item) => (
                <figure key={item.author}>
                  <blockquote className="text-sm leading-relaxed text-ink">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="mt-1.5 text-xs text-muted">
                    <span className="font-semibold text-ink">{item.author}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{item.context}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      {/* Part 2: Branches & Table Reservation */}
      <div
        id="space"
        className="mt-20 grid scroll-mt-24 grid-cols-1 gap-10 border-t border-hairline pt-16 lg:grid-cols-12 lg:gap-12"
      >
        <Reveal className="lg:col-span-6">
          <p className="text-xs font-medium tracking-[0.08em] text-accent">
            Không gian &amp; Chi nhánh
          </p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-ink">
            Ghé quán thưởng trà hoặc đặt trước bàn làm việc.
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
            Ánh sáng tự nhiên, quầy pha chế mở và bàn gỗ sồi rộng rãi. Chọn chi nhánh bên dưới để
            điền sẵn vào khung giữ chỗ cho từ 1 đến 12 người.
          </p>

          <div className="mt-8 space-y-3">
            {STORE_BRANCHES.map((branch) => {
              const selected = branch.id === branchId;
              return (
                <button
                  key={branch.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setBranchId(branch.id)}
                  className={`block w-full rounded-xl border p-5 text-left transition-all duration-200 ${
                    selected
                      ? 'border-accent bg-surface shadow-[0_10px_28px_rgba(0,0,0,0.3)]'
                      : 'border-hairline bg-surface/40 hover:border-strong-border hover:bg-surface/80'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-base font-semibold text-ink">{branch.name}</h3>
                    <span
                      className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                        selected ? 'text-accent' : 'text-muted'
                      }`}
                    >
                      {selected ? 'Đang chọn' : 'Chọn chi nhánh'}
                    </span>
                  </div>
                  <div className="mt-2.5 space-y-1.5 text-sm text-muted">
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      <span>{branch.address}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      <span>{branch.hours}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      <span className="tabular-nums">{branch.phone}</span>
                    </p>
                  </div>
                  <p className="mt-2.5 text-xs text-muted">{branch.seatingNote}</p>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Reservation Form */}
        <Reveal delayMs={100} className="lg:col-span-6">
          <div className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
            <h3 className="font-serif text-2xl font-semibold text-ink">
              Đặt bàn trước
            </h3>
            <p className="mt-1.5 text-sm text-muted">
              Giữ chỗ miễn phí trong vòng 15 phút kể từ giờ hẹn.
            </p>

            {confirmed && (
              <div
                data-testid="reservation-confirmed"
                className="animate-toast-in mt-5 rounded-xl border border-accent/30 bg-accent-soft p-4"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <div className="text-sm">
                    <p className="font-semibold text-ink">
                      Đã giữ bàn thành công · Mã #{confirmed.id}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {confirmed.guestName} ({confirmed.guests} khách) · {confirmed.timeSlot} ngày{' '}
                      {confirmed.date} tại {confirmed.branchName}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="res-branch"
                  className="block text-xs font-semibold text-ink"
                >
                  Chi nhánh
                </label>
                <select
                  id="res-branch"
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-hairline bg-canvas px-3.5 text-sm text-ink transition-colors focus:border-accent focus:bg-surface focus:outline-none"
                >
                  {STORE_BRANCHES.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="res-date"
                    className="block text-xs font-semibold text-ink"
                  >
                    Ngày đến
                  </label>
                  <input
                    id="res-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-hairline bg-canvas px-3 text-sm tabular-nums text-ink transition-colors focus:border-accent focus:bg-surface focus:outline-none"
                  />
                  {errors.date && (
                    <p className="mt-1 text-xs text-danger">{errors.date}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="res-time"
                    className="block text-xs font-semibold text-ink"
                  >
                    Khung giờ
                  </label>
                  <select
                    id="res-time"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-hairline bg-canvas px-3 text-sm tabular-nums text-ink transition-colors focus:border-accent focus:bg-surface focus:outline-none"
                  >
                    {RESERVATION_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="res-guests"
                    className="block text-xs font-semibold text-ink"
                  >
                    Số khách
                  </label>
                  <input
                    id="res-guests"
                    type="number"
                    min={1}
                    max={12}
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="mt-1.5 h-11 w-full rounded-lg border border-hairline bg-canvas px-3 text-sm tabular-nums text-ink transition-colors focus:border-accent focus:bg-surface focus:outline-none"
                  />
                  {errors.guests && (
                    <p className="mt-1 text-xs text-danger">{errors.guests}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="res-name"
                    className="block text-xs font-semibold text-ink"
                  >
                    Họ và tên
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Trần Gia Huy"
                    className="mt-1.5 h-11 w-full rounded-lg border border-hairline bg-canvas px-3.5 text-sm text-ink transition-colors placeholder:text-muted/75 focus:border-accent focus:bg-surface focus:outline-none"
                  />
                  {errors.guestName && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-danger">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.guestName}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="res-phone"
                    className="block text-xs font-semibold text-ink"
                  >
                    Số điện thoại
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0987 654 321"
                    className="mt-1.5 h-11 w-full rounded-lg border border-hairline bg-canvas px-3.5 text-sm tabular-nums text-ink transition-colors placeholder:text-muted/75 focus:border-accent focus:bg-surface focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-danger">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="res-note"
                  className="block text-xs font-semibold text-ink"
                >
                  Yêu cầu chỗ ngồi (tuỳ chọn)
                </label>
                <input
                  id="res-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Gần cửa sổ, cần ổ cắm laptop..."
                  className="mt-1.5 h-11 w-full rounded-lg border border-hairline bg-canvas px-3.5 text-sm text-ink transition-colors placeholder:text-muted/75 focus:border-accent focus:bg-surface focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-lg bg-accent px-5 text-sm font-medium text-accent-ink transition-all duration-150 hover:bg-accent-hover active:scale-[0.98]"
              >
                Xác nhận đặt bàn
              </button>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

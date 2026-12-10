import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE } from '../data/menu';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

const CRAFT_HIGHLIGHTS = [
  {
    index: '01.',
    title: 'Hạt rang trong 7 ngày',
    description:
      'Arabica Cầu Đất và Robusta mật ong Buôn Ma Thuột rang mới định kỳ mỗi tuần.',
  },
  {
    index: '02.',
    title: 'Trà lá ủ mới mỗi 4 giờ',
    description:
      'Không dùng bột pha sẵn; lá Ô Long và lục trà Nhật được ủ nguyên lá theo mẻ nhỏ.',
  },
  {
    index: '03.',
    title: 'Miễn phí giao từ 150.000₫',
    description:
      'Đóng gói tách đá riêng giữ trọn hương vị, hoặc đặt trước đến lấy tại quầy không cần chờ.',
  },
];

export function HeroSection() {
  return (
    <section id="top" className="mx-auto max-w-7xl px-6 pt-10 pb-14 lg:px-10 lg:pt-14 lg:pb-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
        {/* Left editorial column with staggered entrance */}
        <div className="flex flex-col justify-between lg:col-span-5 lg:py-4">
          <div className="space-y-6">
            <p
              className="animate-hero-rise text-xs font-medium tracking-[0.08em] text-accent"
              style={{ animationDelay: '0ms' }}
            >
              Cà phê đặc sản · Trà Ô Long thủ công · Sài Gòn
            </p>

            <h1
              className="animate-hero-rise font-serif text-[clamp(2.35rem,4vw,3.6rem)] font-semibold leading-[1.12] tracking-tight text-ink"
              style={{ animationDelay: '70ms' }}
            >
              Hạt rang mỗi sáng, lá trà ủ chậm.
            </h1>

            <p
              className="animate-hero-rise max-w-lg text-[15px] leading-relaxed text-muted lg:text-base"
              style={{ animationDelay: '140ms' }}
            >
              Từ hạt Arabica Cầu Đất rang mẻ nhỏ đến lá Ô Long Tứ Quý Bảo Lộc ủ tươi từng bình,
              mỗi ly tại Lá &amp; Hạt được pha chế theo đúng độ ngọt, độ đá và topping bạn chọn.
            </p>

            <div
              className="animate-hero-rise flex flex-wrap items-center gap-6 pt-2"
              style={{ animationDelay: '210ms' }}
            >
              <a
                href="#menu"
                className="group inline-flex h-12 items-center gap-2.5 rounded-lg bg-accent px-6 text-sm font-medium text-accent-ink transition-all duration-150 hover:bg-accent-hover active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <span>Khám phá thực đơn</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>

              <a
                href="#space"
                className="inline-flex h-12 items-center text-sm font-medium text-ink underline decoration-strong-border underline-offset-4 transition-colors duration-150 hover:text-accent hover:decoration-accent whitespace-nowrap shrink-0"
              >
                Đặt bàn tại quán
              </a>
            </div>
          </div>

          <div
            className="animate-hero-rise mt-10 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-hairline pt-5 text-xs text-muted"
            style={{ animationDelay: '280ms' }}
          >
            <span className="whitespace-nowrap">Mở cửa 07:00 – 22:00</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="whitespace-nowrap">Quận 1 &amp; Thảo Điền</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="whitespace-nowrap">Giao nhanh 25 phút</span>
          </div>
        </div>

        {/* Right full-height photography with gentle settle */}
        <div className="lg:col-span-7">
          <div className="group aspect-[4/3] w-full overflow-hidden rounded-2xl border border-hairline bg-subtle lg:aspect-auto lg:h-full lg:min-h-[460px]">
            <ResilientImage
              src={HERO_IMAGE}
              alt="Cà phê kem muối và trà sữa ô long trân châu đường đen trên quầy đá travertine tại Lá & Hạt"
              fallbackTitle="Quầy pha chế Lá & Hạt"
              loading="eager"
              className="animate-hero-photo h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
            />
          </div>
        </div>
      </div>

      {/* Full-width quiet facts strip with staggered scroll reveal */}
      <div className="mt-12 grid grid-cols-1 gap-6 border-y border-hairline py-6 md:grid-cols-3 md:gap-8">
        {CRAFT_HIGHLIGHTS.map((fact, idx) => (
          <Reveal key={fact.index} delayMs={idx * 80}>
            <p className="text-sm font-semibold text-ink">
              <span className="mr-1.5 font-mono text-accent">{fact.index}</span>
              {fact.title}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{fact.description}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  cartPulseKey: number;
  historyCount: number;
  onOpenCart: () => void;
  onOpenHistory: () => void;
}

type SectionId = 'menu' | 'story' | 'space' | null;

export function Header({
  cartCount,
  cartPulseKey,
  historyCount,
  onOpenCart,
  onOpenHistory,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>(null);

  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      setScrollProgress(progress);
      setIsScrolled(scrollTop > 12);

      // Lightweight scroll-spy across main sections
      const probeY = scrollTop + 140;
      const spaceEl = document.getElementById('space');
      const storyEl = document.getElementById('story');
      const menuEl = document.getElementById('menu');

      if (spaceEl && probeY >= spaceEl.offsetTop) {
        setActiveSection('space');
      } else if (storyEl && probeY >= storyEl.offsetTop) {
        setActiveSection('story');
      } else if (menuEl && probeY >= menuEl.offsetTop) {
        setActiveSection('menu');
      } else {
        setActiveSection(null);
      }
    };

    const handleScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const handleHistoryClick = () => {
    setMobileMenuOpen(false);
    onOpenHistory();
  };

  const navLinkClass = (section: SectionId) =>
    `relative whitespace-nowrap shrink-0 py-1 transition-colors duration-150 ${
      activeSection === section
        ? 'text-ink'
        : 'text-muted hover:text-ink'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 border-b border-hairline bg-header backdrop-blur-md transition-shadow duration-200 ${
        isScrolled ? 'shadow-[0_8px_30px_rgba(0,0,0,0.35)]' : ''
      }`}
    >
      {/* Hairline scroll-reading progress bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 h-[2px] overflow-hidden bg-transparent"
      >
        <div
          data-testid="scroll-progress-bar"
          className="h-full w-full origin-left bg-accent will-change-transform"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-serif text-xl font-semibold tracking-tight text-ink transition-opacity duration-150 hover:opacity-85 whitespace-nowrap shrink-0"
        >
          Lá &amp; Hạt
        </a>

        {/* Zone 2: 4 clean single-line navigation links with scroll-spy indicator */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          <a href="#menu" className={navLinkClass('menu')}>
            Thực đơn
            <span
              aria-hidden="true"
              className={`absolute right-0 -bottom-0.5 left-0 h-[1.5px] origin-left bg-accent transition-transform duration-200 ${
                activeSection === 'menu' ? 'scale-x-100' : 'scale-x-0'
              }`}
            />
          </a>
          <a href="#story" className={navLinkClass('story')}>
            Câu chuyện
            <span
              aria-hidden="true"
              className={`absolute right-0 -bottom-0.5 left-0 h-[1.5px] origin-left bg-accent transition-transform duration-200 ${
                activeSection === 'story' ? 'scale-x-100' : 'scale-x-0'
              }`}
            />
          </a>
          <a href="#space" className={navLinkClass('space')}>
            Không gian
            <span
              aria-hidden="true"
              className={`absolute right-0 -bottom-0.5 left-0 h-[1.5px] origin-left bg-accent transition-transform duration-200 ${
                activeSection === 'space' ? 'scale-x-100' : 'scale-x-0'
              }`}
            />
          </a>
          <button
            type="button"
            onClick={onOpenHistory}
            className="whitespace-nowrap shrink-0 py-1 text-muted transition-colors duration-150 hover:text-ink"
          >
            {historyCount > 0 ? `Đơn hàng (${historyCount})` : 'Đơn hàng'}
          </button>
        </nav>

        {/* Zone 3: 1 primary action (with mobile nav toggle on narrow viewports) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Đóng điều hướng' : 'Mở điều hướng'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink transition-colors duration-150 hover:bg-subtle md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <button
            key={cartPulseKey}
            type="button"
            onClick={onOpenCart}
            aria-label={`Mở giỏ hàng, hiện có ${cartCount} món`}
            className={`inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-ink transition-all duration-150 hover:bg-accent-hover active:scale-[0.98] whitespace-nowrap shrink-0 ${
              cartPulseKey > 0 ? 'animate-cart-bump' : ''
            }`}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Giỏ hàng</span>
            <span
              data-testid="header-cart-count"
              className="tabular-nums font-semibold"
            >
              ({cartCount})
            </span>
          </button>
        </div>
      </div>

      {/* Mobile navigation disclosure */}
      {mobileMenuOpen && (
        <nav
          aria-label="Điều hướng di động"
          className="animate-toast-in border-t border-hairline bg-surface px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <a
              href="#menu"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-subtle"
            >
              Thực đơn
            </a>
            <a
              href="#story"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-subtle"
            >
              Câu chuyện
            </a>
            <a
              href="#space"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-subtle"
            >
              Không gian &amp; Đặt bàn
            </a>
            <button
              type="button"
              onClick={handleHistoryClick}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-ink transition-colors hover:bg-subtle"
            >
              {historyCount > 0 ? `Đơn hàng & Lịch đặt (${historyCount})` : 'Đơn hàng & Lịch đặt'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

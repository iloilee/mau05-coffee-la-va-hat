import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { MENU_CATEGORIES } from '../data/menu';
import type { MenuFilterCategory, MenuItem, MenuSort } from '../types/shop';
import { formatVnd } from '../utils/shopLogic';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface MenuSectionProps {
  items: MenuItem[];
  categoryCounts: Record<MenuFilterCategory, number>;
  activeCategory: MenuFilterCategory;
  searchQuery: string;
  sortBy: MenuSort;
  onCategoryChange: (category: MenuFilterCategory) => void;
  onSearchChange: (query: string) => void;
  onSortChange: (sort: MenuSort) => void;
  onResetFilters: () => void;
  onSelectItem: (item: MenuItem) => void;
  onQuickAddItem: (item: MenuItem) => void;
}

export function MenuSection({
  items,
  categoryCounts,
  activeCategory,
  searchQuery,
  sortBy,
  onCategoryChange,
  onSearchChange,
  onSortChange,
  onResetFilters,
  onSelectItem,
  onQuickAddItem,
}: MenuSectionProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const tabGroupRef = useRef<HTMLDivElement>(null);
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  const featuredItems = items.filter((item) => item.featured);
  const ledgerItems = items.filter((item) => !item.featured);

  // Keyboard shortcut "/" focuses menu search cleanly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Measure active tab position for smooth GPU-composited sliding highlight
  useLayoutEffect(() => {
    const updateIndicator = () => {
      const container = tabGroupRef.current;
      const activeBtn = tabButtonRefs.current[activeCategory];
      if (!container || !activeBtn) return;
      setIndicator({
        left: activeBtn.offsetLeft,
        top: activeBtn.offsetTop,
        width: activeBtn.offsetWidth,
        height: activeBtn.offsetHeight,
      });
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeCategory]);

  return (
    <section id="menu" className="mx-auto max-w-7xl scroll-mt-16 px-6 py-12 lg:px-10 lg:py-16">
      {/* Header & Controls */}
      <Reveal>
        <div className="flex flex-col gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-ink lg:text-4xl">
              Thực đơn hôm nay
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted lg:text-[15px]">
              Bấm <strong className="font-medium text-ink">+</strong> để thêm nhanh chuẩn vị quán (Size M · 70% đường), hoặc chọn <strong className="font-medium text-ink">Tuỳ chỉnh</strong> để điều chỉnh theo gu riêng.
            </p>
          </div>

          {/* Search + Sort */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <label htmlFor="menu-search" className="sr-only">
                Tìm kiếm đồ uống hoặc bánh ngọt
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Tìm cà phê, ô long, matcha"
                className="h-11 w-full rounded-lg border border-hairline bg-surface pr-10 pl-10 text-sm text-ink transition-colors placeholder:text-muted/75 focus:border-accent focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Xoá từ khoá tìm kiếm"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted transition-colors hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-hairline px-1.5 py-0.5 font-mono text-[11px] text-muted/80 sm:inline-block"
                >
                  /
                </kbd>
              )}
            </div>

            <div>
              <label htmlFor="menu-sort" className="sr-only">
                Sắp xếp thực đơn
              </label>
              <select
                id="menu-sort"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as MenuSort)}
                className="h-11 w-full rounded-lg border border-hairline bg-surface px-3.5 text-sm font-medium text-ink transition-colors focus:border-accent focus:outline-none sm:w-auto"
              >
                <option value="popular">Phổ biến nhất</option>
                <option value="price-asc">Giá thấp đến cao</option>
                <option value="price-desc">Giá cao đến thấp</option>
              </select>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Category segmented filter bar with sliding indicator & tabular counts */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div
          ref={tabGroupRef}
          role="group"
          aria-label="Lọc theo danh mục"
          className="relative inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-hairline bg-subtle p-1"
        >
          {indicator && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 rounded-lg bg-surface ring-1 ring-hairline transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                width: `${indicator.width}px`,
                height: `${indicator.height}px`,
                transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
              }}
            />
          )}

          {MENU_CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            const count = categoryCounts[category.id];
            return (
              <button
                key={category.id}
                ref={(el) => {
                  tabButtonRefs.current[category.id] = el;
                }}
                type="button"
                aria-pressed={isActive}
                onClick={() => onCategoryChange(category.id)}
                className={`relative z-10 inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  isActive ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                <span>{category.label}</span>
                <span
                  className={`text-xs tabular-nums ${
                    isActive ? 'text-accent' : 'text-muted/75'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-muted tabular-nums">
          Hiển thị {items.length} món
        </p>
      </div>

      {/* Empty state */}
      {items.length === 0 ? (
        <div
          data-testid="menu-empty-state"
          className="mt-12 rounded-2xl border border-hairline bg-surface px-6 py-16 text-center"
        >
          <p className="font-serif text-xl font-medium text-ink">
            Không tìm thấy món phù hợp
          </p>
          <p className="mt-2 text-sm text-muted">
            Không có đồ uống hoặc bánh nào khớp với bộ lọc hiện tại.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-6 inline-flex h-10 items-center rounded-lg bg-accent px-5 text-sm font-medium text-accent-ink transition-all duration-150 hover:bg-accent-hover active:scale-[0.98]"
          >
            Xem toàn bộ thực đơn
          </button>
        </div>
      ) : (
        <>
          {/* Featured Signature Photo Grid */}
          {featuredItems.length > 0 && (
            <div className="mt-10">
              <div className="mb-5 flex items-baseline justify-between">
                <h3 className="font-serif text-xl font-semibold text-ink">
                  Món đặc trưng tại quầy
                </h3>
                <span className="text-xs text-muted">Pha mới theo từng đơn</span>
              </div>

              <div
                data-testid="featured-menu-grid"
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
              >
                {featuredItems.map((item, idx) => (
                  <Reveal key={item.id} delayMs={idx * 65} className="h-full">
                    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-hairline bg-surface transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-accent/55 hover:shadow-[0_14px_34px_rgba(0,0,0,0.42)]">
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        aria-label={`Xem chi tiết và tuỳ chỉnh ${item.name}`}
                        className="aspect-[4/3] w-full overflow-hidden bg-subtle text-left"
                      >
                        <ResilientImage
                          src={item.image ?? ''}
                          alt={item.name}
                          fallbackTitle={item.name}
                          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                        />
                      </button>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <p className="text-xs font-medium text-muted">
                            {item.categoryLabel}
                            {item.originNote ? ` · ${item.originNote}` : ''}
                          </p>
                          <h4 className="mt-1.5 text-base font-semibold text-ink transition-colors group-hover:text-accent">
                            <button
                              type="button"
                              onClick={() => onSelectItem(item)}
                              className="text-left focus:outline-none"
                            >
                              {item.name}
                            </button>
                          </h4>
                          <p className="mt-1.5 text-xs leading-relaxed text-muted">
                            {item.tastingNotes}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-2 border-t border-hairline pt-4">
                          <span className="text-[15px] font-semibold text-ink tabular-nums">
                            {formatVnd(item.basePrice)}
                          </span>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onQuickAddItem(item)}
                              aria-label={`Thêm nhanh ${item.name}`}
                              title="Thêm nhanh chuẩn quán (Size M · 70% đường)"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-strong-border bg-elevated text-ink transition-all duration-150 hover:border-accent hover:bg-accent hover:text-accent-ink active:scale-[0.95]"
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectItem(item)}
                              aria-label={`Tuỳ chỉnh và chọn ${item.name}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-medium text-accent-ink transition-all duration-150 hover:bg-accent-hover active:scale-[0.98] whitespace-nowrap shrink-0"
                            >
                              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Tuỳ chỉnh</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {/* Editorial Bar Menu Ledger */}
          {ledgerItems.length > 0 && (
            <div className={featuredItems.length > 0 ? 'mt-14' : 'mt-10'}>
              <div className="mb-4 flex items-baseline justify-between border-b border-hairline pb-3">
                <h3 className="font-serif text-xl font-semibold text-ink">
                  {featuredItems.length > 0 ? 'Danh mục quầy pha chế & bánh kèm' : 'Danh sách món'}
                </h3>
                <span className="text-xs text-muted">Giá đã bao gồm VAT</span>
              </div>

              <div
                data-testid="ledger-menu-list"
                className="grid grid-cols-1 gap-x-12 md:grid-cols-2"
              >
                {ledgerItems.map((item) => (
                  <article
                    key={item.id}
                    className="group -mx-3 flex items-start justify-between gap-4 rounded-xl border-b border-hairline px-3 py-5 transition-colors duration-150 hover:bg-surface/70"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted">{item.categoryLabel}</p>
                      <h4 className="mt-1 text-base font-semibold text-ink transition-colors group-hover:text-accent">
                        <button
                          type="button"
                          onClick={() => onSelectItem(item)}
                          className="text-left focus:outline-none"
                        >
                          {item.name}
                        </button>
                      </h4>
                      <p className="mt-1 text-sm leading-relaxed text-muted">
                        {item.description}
                      </p>
                      <p className="mt-1.5 text-xs text-muted/90">{item.tastingNotes}</p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-2.5 pt-1">
                      <span className="text-[15px] font-semibold text-ink tabular-nums">
                        {formatVnd(item.basePrice)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {item.customizable ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onQuickAddItem(item)}
                              aria-label={`Thêm nhanh ${item.name}`}
                              title="Thêm nhanh chuẩn quán"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-surface text-ink transition-all duration-150 hover:border-accent hover:bg-accent hover:text-accent-ink active:scale-[0.95]"
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onSelectItem(item)}
                              aria-label={`Chọn ${item.name}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-strong-border bg-surface px-3 text-xs font-medium text-ink transition-all duration-150 hover:border-accent hover:bg-accent hover:text-accent-ink active:scale-[0.98] whitespace-nowrap shrink-0"
                            >
                              <span>Tuỳ chỉnh</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onQuickAddItem(item)}
                            aria-label={`Thêm nhanh ${item.name}`}
                            className="inline-flex h-9 items-center gap-1 rounded-lg border border-strong-border bg-surface px-3.5 text-xs font-medium text-ink transition-all duration-150 hover:border-accent hover:bg-accent hover:text-accent-ink active:scale-[0.98] whitespace-nowrap shrink-0"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Thêm</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-hairline bg-surface transition-colors duration-200">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between lg:px-10">
        <div>
          <p className="font-serif text-lg font-semibold text-ink">Lá &amp; Hạt</p>
          <p className="mt-1 text-xs text-muted">
            Cà phê đặc sản Cầu Đất &amp; Trà Ô Long Bảo Lộc · Mở cửa 07:00 – 22:00
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-muted">
          <a href="#menu" className="hover:text-ink hover:underline underline-offset-4">
            Thực đơn
          </a>
          <a href="#story" className="hover:text-ink hover:underline underline-offset-4">
            Câu chuyện
          </a>
          <a href="#space" className="hover:text-ink hover:underline underline-offset-4">
            Chi nhánh &amp; Đặt bàn
          </a>
          <span className="text-muted/80">© 2026 Lá &amp; Hạt Sài Gòn</span>
        </div>
      </div>
    </footer>
  );
}

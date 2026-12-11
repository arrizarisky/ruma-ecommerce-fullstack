import Link from 'next/link';
import {
  FooterLocaleSelectors,
  FooterModalTrigger,
} from './FooterInteractive';

export function Footer() {
  return (
    <footer
      id="main-footer"
      className="w-full bg-[#1A241E] text-white border-t border-[#1F2937]"
    >
      {/* Main Upper Footer Container */}
      <div className="max-w-7xl mx-auto pt-16 sm:pt-20 pb-12 sm:pb-16 px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-8">
          {/* Column 1: Brand Logo & Description & Inline SVG Social Icons */}
          <div className="lg:col-span-4 pr-0 lg:pr-8 space-y-5 sm:space-y-6">
            <div>
              <Link
                href="/"
                className="text-left group focus:outline-none shrink-0 py-1 inline-block"
                aria-label="Ruma. Beranda"
              >
                <span className="font-brand font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white group-hover:text-[#DB9558] transition-colors leading-none select-none inline-block">
                  Ruma<span className="text-[#DB9558]">.</span>
                </span>
              </Link>
            </div>

            <p className="text-[#9CA3AF] text-sm sm:text-[15px] leading-relaxed max-w-sm">
              Solusi furnitur multifungsi pintar berstandar tinggi untuk hunian
              kompak, apartemen studio, dan kamar kos. Maksimalkan kenyamanan
              ruang hidup Anda bersama Ruma.
            </p>

            {/* 5 Social Media Circle Icons (Inline SVGs — lucide-react v1.87 removed brand icons) */}
            <div className="flex items-center gap-2.5 sm:gap-3 pt-1">
              {/* Facebook */}
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                id="footer-social-facebook"
                aria-label="Facebook"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#1F2937] hover:bg-[#DB9558] hover:text-[#1A241E] text-[#D1D5DB] flex items-center justify-center transition-all duration-200 shadow-xs hover:scale-105"
              >
                <svg
                  className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M13.5 22v-8.25h2.77l.41-3.21h-3.18V8.49c0-.93.26-1.56 1.59-1.56h1.7V4.06c-.3-.04-1.31-.13-2.49-.13-2.46 0-4.15 1.5-4.15 4.26v2.35H7.37v3.21h2.78V22h3.35z" />
                </svg>
              </a>

              {/* X / Twitter */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                id="footer-social-twitter"
                aria-label="Twitter"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#1F2937] hover:bg-[#DB9558] hover:text-[#1A241E] text-[#D1D5DB] flex items-center justify-center transition-all duration-200 shadow-xs hover:scale-105"
              >
                <svg
                  className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              {/* Pinterest */}
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noreferrer"
                id="footer-social-pinterest"
                aria-label="Pinterest"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#1F2937] hover:bg-[#DB9558] hover:text-[#1A241E] text-[#D1D5DB] flex items-center justify-center transition-all duration-200 shadow-xs hover:scale-105"
              >
                <svg
                  className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                id="footer-social-instagram"
                aria-label="Instagram"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#1F2937] hover:bg-[#DB9558] hover:text-[#1A241E] text-[#D1D5DB] flex items-center justify-center transition-all duration-200 shadow-xs hover:scale-105"
              >
                <svg
                  className="w-4 h-4 sm:w-4.5 sm:h-4.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                id="footer-social-youtube"
                aria-label="YouTube"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#1F2937] hover:bg-[#DB9558] hover:text-[#1A241E] text-[#D1D5DB] flex items-center justify-center transition-all duration-200 shadow-xs hover:scale-105"
              >
                <svg
                  className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Company */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-white tracking-wide">
              Company
            </h3>
            <ul className="space-y-2.5 sm:space-y-3 text-sm text-[#9CA3AF] font-medium">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="hover:text-white transition-colors"
                >
                  Blog
                </Link>
              </li>
              <li>
                <FooterModalTrigger modalType="contact" label="Contact Us" />
              </li>
              <li>
                <FooterModalTrigger modalType="career" label="Career" />
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Services */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-white tracking-wide">
              Customer Services
            </h3>
            <ul className="space-y-2.5 sm:space-y-3 text-sm text-[#9CA3AF] font-medium">
              <li>
                <Link
                  href="/account"
                  className="hover:text-white transition-colors"
                >
                  My Account
                </Link>
              </li>
              <li>
                <Link
                  href="/track"
                  className="hover:text-white transition-colors"
                >
                  Track Your Order
                </Link>
              </li>
              <li>
                <FooterModalTrigger modalType="return" label="Return" />
              </li>
              <li>
                <Link
                  href="/#faqs-section"
                  className="hover:text-white transition-colors"
                >
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Our Information */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-white tracking-wide">
              Our Information
            </h3>
            <ul className="space-y-2.5 sm:space-y-3 text-sm text-[#9CA3AF] font-medium">
              <li>
                <FooterModalTrigger modalType="privacy" label="Privacy" />
              </li>
              <li>
                <FooterModalTrigger
                  modalType="terms"
                  label="User Terms & Condition"
                />
              </li>
              <li>
                <FooterModalTrigger modalType="return" label="Return Policy" />
              </li>
              <li>
                <FooterModalTrigger
                  modalType="demo"
                  label="Panduan Uji (Sandbox)"
                />
              </li>
            </ul>
          </div>

          {/* Column 5: Contact Info */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-white tracking-wide">
              Contact Info
            </h3>
            <ul className="space-y-2.5 sm:space-y-3 text-sm text-[#9CA3AF] font-medium">
              <li>
                <a
                  href="tel:+6281288007862"
                  className="hover:text-white transition-colors block"
                >
                  +62 812-8800-RUMA
                </a>
              </li>
              <li>
                <a
                  href="mailto:halo@ruma.id"
                  className="hover:text-white transition-colors block break-all"
                >
                  halo@ruma.id
                </a>
              </li>
              <li className="leading-relaxed text-[#9CA3AF]">
                Jl. Senopati No. 88, Kebayoran Baru, Jakarta Selatan 12190
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="w-full bg-[#1A241E] text-[#9CA3AF] py-3.5 sm:py-4 px-4 sm:px-8 lg:px-12 border-t border-[#1F2937]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm font-semibold">
          <p className="text-center sm:text-left select-none">
            Copyright &copy; 2026 Ruma. All Rights Reserved.
          </p>

          <FooterLocaleSelectors />
        </div>
      </div>
    </footer>
  );
}

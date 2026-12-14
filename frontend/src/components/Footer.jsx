export function Footer({ currentPath, onNavigate, onJumpToSection, onOpenBag }) {
  const handleLinkClick = (event, path, hash = '') => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(path, hash);
  };

  const navLinkClass = (path) =>
    `inline-block text-left text-sm transition-colors cursor-pointer ${
      currentPath === path ? 'text-white font-semibold' : 'text-[#DFCDC0] hover:text-white'
    }`;

  return (
    <footer className="bg-cocoa-deep text-[#F5ECE4] border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-14 pb-8 sm:pb-10">
        {/* Balanced 4-Column Top Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-8 items-start">
          {/* Brand & Kitchen Details */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className="inline-flex items-center gap-2.5 font-display text-2xl font-semibold tracking-tight text-white"
            >
              <svg
                viewBox="0 0 28 28"
                className="w-6 h-6 text-[#F28CA0] shrink-0"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M14 4c1.2 1.4 1.6 2.8 0 4.2-1.6-1.4-1.2-2.8 0-4.2Z"
                  fill="currentColor"
                />
                <path
                  d="M6.5 14.5c0-3 3.4-5.2 7.5-5.2s7.5 2.2 7.5 5.2v6.8a1.7 1.7 0 0 1-1.7 1.7H8.2a1.7 1.7 0 0 1-1.7-1.7v-6.8Z"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                />
                <path
                  d="M6.5 15.2c1.5 1.3 3 1.3 4.5 0 1.5 1.3 3 1.3 4.5 0 1.5 1.3 3 1.3 4.5 0 .6.5 1 .7 1.5.7"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <span>Crumb &amp; Co.</span>
            </a>

            <p className="text-sm text-[#DFCDC0] leading-relaxed max-w-xs">
              100% eggless, pure vegetarian artisanal patisserie crafting small-batch celebration
              cakes fresh every morning in Indiranagar, Bengaluru.
            </p>

            <div className="space-y-1 text-xs text-[#CBB5A6] pt-1">
              <p>
                Open Daily · <span className="font-mono tabular-nums text-[#F5ECE4]">9:30 AM – 9:30 PM IST</span>
              </p>
              <p className="font-mono tabular-nums break-words">
                FSSAI Reg. No. 21226000000000 (Demo)
              </p>
            </div>
          </div>

          {/* Column 2: Bakery */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Bakery
            </h2>
            <ul className="space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToSection('menu')}
                  className="text-sm text-[#DFCDC0] hover:text-white transition-colors cursor-pointer"
                >
                  Cake Menu
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToSection('occasions')}
                  className="text-sm text-[#DFCDC0] hover:text-white transition-colors cursor-pointer"
                >
                  Shop by Occasion
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToSection('my-orders')}
                  className="text-sm text-[#DFCDC0] hover:text-white transition-colors cursor-pointer"
                >
                  My Orders
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenBag}
                  className="text-sm text-[#DFCDC0] hover:text-white transition-colors cursor-pointer"
                >
                  Order Bag
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Company
            </h2>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="/about"
                  onClick={(e) => handleLinkClick(e, '/about')}
                  className={navLinkClass('/about')}
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => handleLinkClick(e, '/contact')}
                  className={navLinkClass('/contact')}
                >
                  Contact Us
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => handleLinkClick(e, '/contact')}
                  className="inline-block text-sm text-[#DFCDC0] hover:text-white transition-colors cursor-pointer"
                >
                  Custom &amp; Wedding Cakes
                </a>
              </li>
              <li>
                <a
                  href="/terms#delivery"
                  onClick={(e) => handleLinkClick(e, '/terms', 'delivery')}
                  className="inline-block text-sm text-[#DFCDC0] hover:text-white transition-colors cursor-pointer"
                >
                  Pickup &amp; Local Delivery
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal & Food Safety */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Legal &amp; Food Safety
            </h2>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="/terms"
                  onClick={(e) => handleLinkClick(e, '/terms')}
                  className={navLinkClass('/terms')}
                >
                  Terms &amp; Conditions
                </a>
              </li>
              <li>
                <a
                  href="/privacy"
                  onClick={(e) => handleLinkClick(e, '/privacy')}
                  className={navLinkClass('/privacy')}
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/terms#cancellations"
                  onClick={(e) => handleLinkClick(e, '/terms', 'cancellations')}
                  className="inline-block text-sm text-[#DFCDC0] hover:text-white transition-colors cursor-pointer"
                >
                  Cancellation &amp; Refunds
                </a>
              </li>
              <li>
                <a
                  href="/terms#allergens"
                  onClick={(e) => handleLinkClick(e, '/terms', 'allergens')}
                  className="inline-block text-sm text-[#DFCDC0] hover:text-white transition-colors cursor-pointer"
                >
                  Allergen &amp; Storage Notice
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="border-t border-white/10 mt-10 sm:mt-12 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#CBB5A6]">
          <p>
            © {new Date().getFullYear()} Crumb &amp; Co. · All rights reserved · 100% Eggless Bakery
          </p>

          <nav aria-label="Footer legal links" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="/about"
              onClick={(e) => handleLinkClick(e, '/about')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              About Us
            </a>
            <a
              href="/contact"
              onClick={(e) => handleLinkClick(e, '/contact')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Contact Us
            </a>
            <a
              href="/terms"
              onClick={(e) => handleLinkClick(e, '/terms')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </a>
            <a
              href="/privacy"
              onClick={(e) => handleLinkClick(e, '/privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

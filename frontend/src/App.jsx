import {
  AlertCircle,
  ArrowRight,
  Cake,
  Gift,
  Heart,
  Leaf,
  Menu,
  QrCode,
  RefreshCw,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CakeCard, buildVariantKey } from './components/CakeCard.jsx';
import { CakeImage } from './components/CakeImage.jsx';
import { Footer } from './components/Footer.jsx';
import { MyOrdersSection } from './components/MyOrdersSection.jsx';
import { OrderDrawer } from './components/OrderDrawer.jsx';
import { Toast } from './components/Toast.jsx';
import { UpiQrModal } from './components/UpiQrModal.jsx';
import { HERO_CAKE_IMAGE, STORY_CAKE_IMAGE } from './data/previewCakes.js';
import { apiRequest } from './lib/api.js';
import { formatInr, isValidIndianPhone } from './lib/format.js';
import { AboutPage } from './pages/AboutPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { PrivacyPage } from './pages/PrivacyPage.jsx';
import { TermsPage } from './pages/TermsPage.jsx';

const VALID_ROUTES = new Set(['/', '/about', '/contact', '/terms', '/privacy']);

const PAGE_TITLES = {
  '/': 'Crumb & Co. — 100% Eggless Artisanal Cake Shop',
  '/about': 'About Us — Crumb & Co. Eggless Patisserie',
  '/contact': 'Contact Us — Crumb & Co. Eggless Patisserie',
  '/terms': 'Terms & Conditions — Crumb & Co.',
  '/privacy': 'Privacy Policy — Crumb & Co.',
};

function normalizeRoutePath(pathname) {
  const cleaned = (pathname || '/').replace(/\/+$/, '') || '/';
  return VALID_ROUTES.has(cleaned) ? cleaned : '/';
}

const CART_STORAGE_KEY = 'crumb_co_cart_v1';
const LAST_PHONE_STORAGE_KEY = 'crumb_co_last_phone_v1';
const MAX_ITEM_QTY = 20;
const MAX_TOTAL_BAG_QTY = 25;

function readStoredCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const sanitized = {};
    let runningTotal = 0;
    for (const [key, entry] of Object.entries(parsed)) {
      if (!entry || typeof entry !== 'object') continue;
      const cakeId = Number(entry.cakeId);
      const unitPriceInr = Number(entry.unitPriceInr);
      const rawQty = Number(entry.quantity);
      if (
        !Number.isInteger(cakeId) ||
        cakeId <= 0 ||
        !Number.isFinite(unitPriceInr) ||
        unitPriceInr <= 0 ||
        !Number.isInteger(rawQty) ||
        rawQty <= 0 ||
        typeof entry.name !== 'string' ||
        typeof entry.weightLabel !== 'string' ||
        typeof entry.styleLabel !== 'string'
      ) {
        continue;
      }
      const allowedQty = Math.min(rawQty, MAX_ITEM_QTY, MAX_TOTAL_BAG_QTY - runningTotal);
      if (allowedQty <= 0) break;
      runningTotal += allowedQty;
      sanitized[key] = {
        key,
        cakeId,
        name: entry.name,
        imageUrl: typeof entry.imageUrl === 'string' ? entry.imageUrl : '',
        weightLabel: entry.weightLabel,
        serves: typeof entry.serves === 'string' ? entry.serves : '',
        styleLabel: entry.styleLabel,
        unitPriceInr,
        quantity: allowedQty,
      };
    }
    return sanitized;
  } catch {
    return {};
  }
}

function readStoredPhone() {
  try {
    const raw = window.localStorage.getItem(LAST_PHONE_STORAGE_KEY) ?? '';
    return isValidIndianPhone(raw) ? raw : '';
  } catch {
    return '';
  }
}

const CATEGORIES = ['All', 'Chocolate', 'Fruit & Cream', 'Indian Fusion', 'Celebration & Bento'];

const OCCASIONS = [
  { label: 'Birthday', icon: Cake },
  { label: 'Anniversary', icon: Heart },
  { label: 'Wedding', icon: Sparkles },
  { label: 'Festive Gifting', icon: Gift },
  { label: 'Just Because', icon: Leaf },
];

const PROMISES = [
  {
    icon: Leaf,
    title: '100% Eggless Kitchen',
    detail: 'Pure vegetarian, baked fresh daily',
  },
  {
    icon: Truck,
    title: 'Same-Day Delivery',
    detail: 'Free pickup & free local drop',
  },
  {
    icon: QrCode,
    title: 'Instant UPI QR Pay',
    detail: 'GPay, PhonePe & Paytm · No login',
  },
  {
    icon: Gift,
    title: 'Ribbon Gift Boxing',
    detail: 'With complimentary message card',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Ordered the Royal Rasmalai Pistachio in 1 kg at 2 PM and it reached Indiranagar before dinner. Completely eggless and impossibly soft!',
    author: 'Ananya Sharma',
    location: 'Indiranagar, Bengaluru · Birthday Cake',
  },
  {
    quote:
      'No signup hassle at all—picked a 500 g Sugar-Free Belgian Truffle, scanned the UPI QR on GPay, and tracked the order straight by phone.',
    author: 'Rohan Mehta',
    location: 'Bandra West, Mumbai · Anniversary Order',
  },
  {
    quote:
      'The Pastel Bento + Cupcakes combo was such a hit for our weekend dinner. Arrived chilled in a gorgeous ribbon box right on time.',
    author: 'Sneha Iyer',
    location: 'Jubilee Hills, Hyderabad · Family Get-Together',
  },
];

function CakeGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7" aria-busy="true" aria-label="Loading cakes">
      {[0, 1, 2, 3, 4, 5].map((idx) => (
        <div
          key={idx}
          className="bg-surface border border-hairline rounded-2xl overflow-hidden animate-pulse"
        >
          <div className="aspect-[4/3] bg-surface-warm" />
          <div className="p-5 space-y-3">
            <div className="h-3 w-1/2 bg-surface-warm rounded" />
            <div className="h-5 w-3/4 bg-surface-warm rounded" />
            <div className="h-3 w-full bg-surface-warm rounded" />
            <div className="h-3 w-5/6 bg-surface-warm rounded" />
            <div className="pt-4 border-t border-hairline flex items-center justify-between">
              <div className="h-6 w-16 bg-surface-warm rounded" />
              <div className="h-9 w-28 bg-surface-warm rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [currentPath, setCurrentPath] = useState(() =>
    normalizeRoutePath(window.location.pathname)
  );
  const [cakes, setCakes] = useState([]);
  const [isLoadingCakes, setIsLoadingCakes] = useState(true);
  const [cakesError, setCakesError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedOccasion, setSelectedOccasion] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState(() => readStoredCart());
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // UPI QR Payment Modal + My Orders live handoff state
  const [paymentModalOrder, setPaymentModalOrder] = useState(null);
  const [lastOrderedPhone, setLastOrderedPhone] = useState(() => readStoredPhone());
  const [autoSearchPhone, setAutoSearchPhone] = useState('');
  const [autoSearchNonce, setAutoSearchNonce] = useState(0);
  const [highlightedOrderCode, setHighlightedOrderCode] = useState('');

  // Lightweight confirmation toast
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('');
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.title = PAGE_TITLES[currentPath] || PAGE_TITLES['/'];
    setIsMobileMenuOpen(false);
  }, [currentPath]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizeRoutePath(window.location.pathname));
      const hash = window.location.hash.replace(/^#/, '');
      if (hash) {
        window.requestAnimationFrame(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    window.addEventListener('popstate', handlePopState);

    const initialHash = window.location.hash.replace(/^#/, '');
    if (initialHash) {
      window.requestAnimationFrame(() => {
        document.getElementById(initialHash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota / private-mode errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      if (lastOrderedPhone) {
        window.localStorage.setItem(LAST_PHONE_STORAGE_KEY, lastOrderedPhone);
      }
    } catch {
      // Ignore storage errors
    }
  }, [lastOrderedPhone]);

  const loadCakes = useCallback(async () => {
    setIsLoadingCakes(true);
    setCakesError('');
    try {
      const data = await apiRequest('/api/cakes');
      setCakes(Array.isArray(data?.cakes) ? data.cakes : []);
    } catch (error) {
      setCakesError(
        error instanceof Error ? error.message : 'Unable to load the cake menu right now.'
      );
    } finally {
      setIsLoadingCakes(false);
    }
  }, []);

  useEffect(() => {
    loadCakes();
  }, [loadCakes]);

  // Reconcile stored cart items against authoritative live database catalog pricing & availability
  useEffect(() => {
    if (!cakes.length) return;
    const cakeById = new Map(cakes.map((c) => [c.id, c]));
    setCart((prev) => {
      let changed = false;
      const next = {};
      for (const [key, item] of Object.entries(prev)) {
        const liveCake = cakeById.get(item.cakeId);
        if (!liveCake) {
          changed = true;
          continue;
        }
        const liveWeight = liveCake.weights.find((w) => w.label === item.weightLabel);
        const liveStyle = liveCake.styles.find((s) => s.label === item.styleLabel);
        if (!liveWeight || !liveStyle) {
          changed = true;
          continue;
        }
        const livePrice = Number(liveWeight.priceInr) + Number(liveStyle.priceDeltaInr ?? 0);
        if (
          livePrice !== item.unitPriceInr ||
          liveCake.name !== item.name ||
          liveCake.imageUrl !== item.imageUrl
        ) {
          changed = true;
          next[key] = {
            ...item,
            name: liveCake.name,
            imageUrl: liveCake.imageUrl,
            serves: liveWeight.serves,
            unitPriceInr: livePrice,
          };
        } else {
          next[key] = item;
        }
      }
      return changed ? next : prev;
    });
  }, [cakes]);

  const filteredCakes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return cakes.filter((cake) => {
      const matchesCategory =
        selectedCategory === 'All' || cake.category === selectedCategory;
      const matchesOccasion =
        !selectedOccasion ||
        (Array.isArray(cake.occasions) && cake.occasions.includes(selectedOccasion));
      const matchesQuery =
        !query ||
        cake.name.toLowerCase().includes(query) ||
        cake.flavor.toLowerCase().includes(query) ||
        cake.category.toLowerCase().includes(query) ||
        cake.description.toLowerCase().includes(query) ||
        (Array.isArray(cake.styles) &&
          cake.styles.some((s) => s.label.toLowerCase().includes(query)));
      return matchesCategory && matchesOccasion && matchesQuery;
    });
  }, [cakes, selectedCategory, selectedOccasion, searchQuery]);

  const bagItems = useMemo(() => Object.values(cart), [cart]);

  const totalCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems]
  );

  const subtotalInr = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.unitPriceInr * item.quantity, 0),
    [bagItems]
  );

  const handleUpdateCart = (cake, weight, style, delta) => {
    const key = buildVariantKey(cake.id, weight.label, style.label);
    const unitPriceInr = Number(weight.priceInr) + Number(style.priceDeltaInr ?? 0);

    if (delta > 0) {
      const currentItemQty = cart[key]?.quantity ?? 0;
      if (currentItemQty >= MAX_ITEM_QTY) {
        showToast(`Maximum ${MAX_ITEM_QTY} per option — contact us for bulk orders`);
        return;
      }
      if (totalCount >= MAX_TOTAL_BAG_QTY) {
        showToast(`Guest bag limit is ${MAX_TOTAL_BAG_QTY} cakes — contact us for bulk orders`);
        return;
      }
    }

    setCart((prev) => {
      const existing = prev[key];
      const nextQty = (existing?.quantity ?? 0) + delta;

      if (nextQty <= 0) {
        const { [key]: _removed, ...rest } = prev;
        return rest;
      }

      return {
        ...prev,
        [key]: {
          key,
          cakeId: cake.id,
          name: cake.name,
          imageUrl: cake.imageUrl,
          weightLabel: weight.label,
          serves: weight.serves,
          styleLabel: style.label,
          unitPriceInr,
          quantity: Math.min(nextQty, MAX_ITEM_QTY),
        },
      };
    });

    if (delta > 0) {
      showToast(`Added ${cake.name} (${weight.label}) to bag`);
    }
  };

  const handleBagQuantityDelta = (key, delta) => {
    if (delta > 0) {
      const existing = cart[key];
      if (existing && existing.quantity >= MAX_ITEM_QTY) {
        showToast(`Maximum ${MAX_ITEM_QTY} per option — contact us for bulk orders`);
        return;
      }
      if (totalCount >= MAX_TOTAL_BAG_QTY) {
        showToast(`Guest bag limit is ${MAX_TOTAL_BAG_QTY} cakes — contact us for bulk orders`);
        return;
      }
    }

    setCart((prev) => {
      const existing = prev[key];
      if (!existing) return prev;

      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        const { [key]: _removed, ...rest } = prev;
        return rest;
      }

      return {
        ...prev,
        [key]: { ...existing, quantity: Math.min(nextQty, MAX_ITEM_QTY) },
      };
    });
  };

  const scrollTo = useCallback((id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const navigateTo = useCallback((rawPath, hash = '') => {
    const nextPath = normalizeRoutePath(rawPath);
    const nextUrl = hash ? `${nextPath}#${hash}` : nextPath;

    if (window.location.pathname !== nextPath || window.location.hash !== (hash ? `#${hash}` : '')) {
      window.history.pushState({}, '', nextUrl);
    }

    setCurrentPath(nextPath);

    if (hash) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const jumpToHomeSection = useCallback(
    (sectionId) => {
      if (currentPath !== '/') {
        navigateTo('/', sectionId);
        return;
      }
      scrollTo(sectionId);
    },
    [currentPath, navigateTo, scrollTo]
  );

  const handleOccasionClick = (occasion) => {
    setSelectedCategory('All');
    setSelectedOccasion((prev) => (prev === occasion ? null : occasion));
    jumpToHomeSection('menu');
  };

  const handleOrderPlaced = (order) => {
    setIsBagOpen(false);
    setLastOrderedPhone(order.customerPhone);
    setPaymentModalOrder(order);
  };

  const jumpToMyOrdersForPhone = (phone, highlightCode = '') => {
    setAutoSearchPhone(phone);
    setAutoSearchNonce((n) => n + 1);
    setHighlightedOrderCode(highlightCode);
    jumpToHomeSection('my-orders');
  };

  const handlePaymentConfirmed = (confirmedOrder) => {
    setPaymentModalOrder(null);
    setLastOrderedPhone(confirmedOrder.customerPhone);
    showToast(`Payment confirmed · ${confirmedOrder.orderCode} is now processing`);
    jumpToMyOrdersForPhone(confirmedOrder.customerPhone, confirmedOrder.orderCode);
  };

  const handlePayLater = (pendingOrder) => {
    setPaymentModalOrder(null);
    setLastOrderedPhone(pendingOrder.customerPhone);
    showToast(`Saved ${pendingOrder.orderCode} · Pay anytime in My Orders`);
    jumpToMyOrdersForPhone(pendingOrder.customerPhone, pendingOrder.orderCode);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col overflow-x-clip">
      {/* Top Bar Contract: Single-line Brand — 4 Clean Nav Links — 1 Primary Action */}
      <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-md border-b border-hairline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 [@media(max-height:500px)]:h-13 flex items-center justify-between gap-3 sm:gap-5 lg:gap-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/');
            }}
            className="inline-flex items-center gap-2 sm:gap-2.5 font-display text-lg sm:text-xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0"
          >
            <svg
              viewBox="0 0 28 28"
              className="w-6 h-6 text-rose shrink-0"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M14 4c1.2 1.4 1.6 2.8 0 4.2-1.6-1.4-1.2-2.8 0-4.2Z"
                fill="currentColor"
              />
              <path
                d="M6.5 14.5c0-3 3.4-5.2 7.5-5.2s7.5 2.2 7.5 5.2v6.8a1.7 1.7 0 0 1-1.7 1.7H8.2a1.7 1.7 0 0 1-1.7-1.7v-6.8Z"
                stroke="#341F16"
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

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center md:gap-5 lg:gap-8 text-sm font-medium text-ink-muted"
          >
            <button
              type="button"
              onClick={() => jumpToHomeSection('menu')}
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cakes
            </button>
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/about');
              }}
              className={`hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentPath === '/about' ? 'text-ink font-semibold' : ''
              }`}
            >
              About Us
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/contact');
              }}
              className={`hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentPath === '/contact' ? 'text-ink font-semibold' : ''
              }`}
            >
              Contact
            </a>
            <button
              type="button"
              onClick={() => jumpToHomeSection('my-orders')}
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              My Orders
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsBagOpen(true);
              }}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-rose hover:bg-rose-hover rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Order</span>
              <span>Bag</span>
              <span className="font-mono tabular-nums text-xs opacity-95">({totalCount})</span>
            </button>

            <button
              type="button"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-primary-nav"
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              className="md:hidden w-9 h-9 rounded-full border border-hairline bg-surface hover:bg-surface-warm text-ink flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <nav
            id="mobile-primary-nav"
            aria-label="Mobile navigation"
            className="md:hidden border-t border-hairline bg-surface px-4 sm:px-6 py-3 sm:py-4 space-y-1 shadow-sm max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain"
          >
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                jumpToHomeSection('menu');
              }}
              className="block w-full text-left py-2.5 text-sm font-medium text-ink hover:text-rose transition-colors cursor-pointer"
            >
              Cakes Menu
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                jumpToHomeSection('my-orders');
              }}
              className="block w-full text-left py-2.5 text-sm font-medium text-ink hover:text-rose transition-colors cursor-pointer"
            >
              My Orders
            </button>
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                navigateTo('/about');
              }}
              className={`block py-2.5 text-sm font-medium transition-colors ${
                currentPath === '/about' ? 'text-rose font-semibold' : 'text-ink hover:text-rose'
              }`}
            >
              About Us
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                navigateTo('/contact');
              }}
              className={`block py-2.5 text-sm font-medium transition-colors ${
                currentPath === '/contact' ? 'text-rose font-semibold' : 'text-ink hover:text-rose'
              }`}
            >
              Contact Us
            </a>
            <div className="pt-2.5 mt-2 border-t border-hairline flex items-center gap-5 text-xs text-ink-muted">
              <a
                href="/terms"
                onClick={(e) => {
                  e.preventDefault();
                  setIsMobileMenuOpen(false);
                  navigateTo('/terms');
                }}
                className="hover:text-ink transition-colors"
              >
                Terms &amp; Conditions
              </a>
              <a
                href="/privacy"
                onClick={(e) => {
                  e.preventDefault();
                  setIsMobileMenuOpen(false);
                  navigateTo('/privacy');
                }}
                className="hover:text-ink transition-colors"
              >
                Privacy Policy
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="top" className="flex-1">
        {currentPath === '/about' ? (
          <AboutPage onNavigate={navigateTo} onJumpToSection={jumpToHomeSection} />
        ) : currentPath === '/contact' ? (
          <ContactPage
            defaultPhone={lastOrderedPhone}
            onNavigate={navigateTo}
            onJumpToSection={jumpToHomeSection}
            onNotify={showToast}
          />
        ) : currentPath === '/terms' ? (
          <TermsPage onNavigate={navigateTo} />
        ) : currentPath === '/privacy' ? (
          <PrivacyPage onNavigate={navigateTo} />
        ) : (
          <>
        {/* Luminous Sunlit Patisserie Split Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#FCF8F4] via-[#FDF3F1] to-[#F4E8E0] pb-14 sm:pb-16 lg:pb-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 lg:pt-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center py-2">
                <p className="text-xs font-semibold tracking-wider text-rose mb-3 sm:mb-4">
                  100% Eggless Patisserie · Same-day pickup &amp; delivery
                </p>
                <h1 className="text-3xl sm:text-5xl lg:text-[3.6rem] font-semibold leading-[1.08] tracking-tight text-ink mb-5 sm:mb-6">
                  Made with love, <span className="italic font-normal text-rose">just for you.</span>
                </h1>
                <p className="text-sm sm:text-lg text-ink-muted leading-relaxed max-w-xl mb-7 sm:mb-8">
                  Handcrafted eggless celebration cakes in 500 g, 1 kg, 1.5 kg, and bento sizes—made
                  fresh with Belgian chocolate, saffron rasmalai, and seasonal fruit. Order with
                  your mobile number and pay via UPI QR.
                </p>

                <div className="flex flex-wrap items-center gap-3 mb-8 sm:mb-10">
                  <button
                    type="button"
                    onClick={() => scrollTo('menu')}
                    className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 text-sm font-semibold text-white bg-rose hover:bg-rose-hover rounded-full shadow-sm transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
                  >
                    <span>Explore Menu</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollTo('my-orders')}
                    className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 text-sm font-semibold text-ink bg-surface hover:bg-surface-warm border border-hairline rounded-full transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cocoa"
                  >
                    <span>Track My Orders</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-ink-muted pt-5 sm:pt-6 border-t border-hairline/80">
                  <div className="flex items-center gap-1 text-amber-500" aria-label="4.9 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <Star key={star} className="w-4 h-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <span className="font-mono tabular-nums font-semibold text-ink">4.9 / 5</span>
                  <span aria-hidden="true">·</span>
                  <span>Loved across 10,000+ Indian celebrations</span>
                </div>
              </div>

              <div className="lg:col-span-6 relative flex items-stretch">
                <div className="relative w-full min-h-[260px] sm:min-h-[400px] lg:min-h-[470px] [@media(max-height:520px)]:min-h-[220px] rounded-3xl sm:rounded-[2rem] overflow-hidden shadow-md border border-white/80 bg-surface-warm">
                  <CakeImage
                    src={HERO_CAKE_IMAGE}
                    alt="Berry Vanilla Celebration eggless cake on a fluted porcelain stand"
                    className="w-full h-full object-cover"
                  />

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#341F16]/85 via-[#341F16]/35 to-transparent p-4 sm:p-6 pt-14 sm:pt-16 text-white flex flex-wrap items-end justify-between gap-2 sm:gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-white/85 mb-0.5">Featured Today · 500 g to 1.5 kg</p>
                      <p className="font-display text-lg sm:text-xl font-medium">
                        Berry Vanilla Celebration
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-sm sm:text-base font-medium text-white shrink-0">
                      From {formatInr(799)}
                    </span>
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="hidden lg:flex items-center justify-center absolute -bottom-5 -left-5 w-28 h-28 rounded-full bg-surface border border-hairline shadow-md"
                >
                  <svg viewBox="0 0 100 100" className="w-24 h-24 animate-seal-spin">
                    <defs>
                      <path
                        id="crumbSealPath"
                        d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                      />
                    </defs>
                    <text fill="#D9556F" fontSize="9.1" fontWeight="600" letterSpacing="2.1">
                      <textPath href="#crumbSealPath" startOffset="0%">
                        100% EGGLESS · SAME DAY DELIVERY ·
                      </textPath>
                    </text>
                  </svg>
                  <Heart className="w-5 h-5 text-rose fill-rose/20 absolute" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width Bridging 4-Pillar Promise Strip */}
        <section aria-label="Bakery promises" className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
          <div className="bg-hairline border border-hairline rounded-2xl shadow-xs overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px">
            {PROMISES.map(({ icon: Icon, title, detail }) => (
              <div key={title} className="bg-surface p-4 sm:p-5 flex items-center gap-3.5 sm:gap-4">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-blush/80 text-rose flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{title}</p>
                  <p className="text-xs text-ink-muted truncate">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Live Database-Backed Cake Catalog */}
        <section id="menu" className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-12 sm:pb-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-6">
            <div>
              <p className="text-xs font-semibold tracking-wider text-rose mb-2">
                {isLoadingCakes
                  ? 'Fresh from Our Kitchen'
                  : `Signature Collection · ${filteredCakes.length} Cake${filteredCakes.length === 1 ? '' : 's'} Available`}
              </p>
              <h2 className="text-2xl sm:text-4xl font-semibold text-ink">
                Choose Your Cake &amp; Variation
              </h2>
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search cakes by name, flavor, or Sugar-Free"
                placeholder="Search Rasmalai, Truffle, Sugar-Free..."
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-surface border border-hairline rounded-full text-ink placeholder:text-ink-muted/65 focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear cake search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 sm:mb-10">
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 sm:p-1 bg-surface-warm rounded-2xl sm:rounded-full max-w-full">
              {CATEGORIES.map((category) => {
                const isActive = selectedCategory === category && !selectedOccasion;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setSelectedCategory(category);
                      setSelectedOccasion(null);
                    }}
                    className={`px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-xl sm:rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-surface text-ink shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedOccasion && (
            <div className="flex items-center justify-between gap-4 mb-6 text-sm text-ink-muted border-b border-hairline pb-4">
              <p>
                Showing cakes curated for{' '}
                <span className="font-semibold text-ink">{selectedOccasion}</span>
              </p>
              <button
                type="button"
                onClick={() => setSelectedOccasion(null)}
                className="text-xs font-semibold text-rose hover:text-rose-hover cursor-pointer whitespace-nowrap"
              >
                Clear filter
              </button>
            </div>
          )}

          {isLoadingCakes ? (
            <CakeGridSkeleton />
          ) : cakesError ? (
            <div
              role="alert"
              className="bg-surface border border-hairline rounded-2xl p-8 text-center max-w-lg mx-auto"
            >
              <AlertCircle className="w-8 h-8 text-rose mx-auto mb-3" aria-hidden="true" />
              <p className="font-display text-lg font-semibold text-ink mb-1">
                Could not load the cake menu
              </p>
              <p className="text-sm text-ink-muted mb-5">{cakesError}</p>
              <button
                type="button"
                onClick={loadCakes}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-rose hover:bg-rose-hover rounded-full transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Try Again</span>
              </button>
            </div>
          ) : filteredCakes.length === 0 ? (
            <div className="bg-surface border border-hairline rounded-2xl p-8 text-center max-w-lg mx-auto">
              <p className="font-display text-lg font-semibold text-ink mb-1">
                No cakes match this filter
              </p>
              <p className="text-sm text-ink-muted mb-5">
                Reset filters to view all freshly baked eggless cakes.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedOccasion(null);
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-rose hover:bg-rose-hover rounded-full transition-colors cursor-pointer"
              >
                Show All Cakes
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
              {filteredCakes.map((cake) => (
                <CakeCard
                  key={cake.id}
                  cake={cake}
                  cart={cart}
                  totalBagCount={totalCount}
                  formatInr={formatInr}
                  onUpdateCart={handleUpdateCart}
                />
              ))}
            </div>
          )}
        </section>

        {/* Shop by Occasion Band */}
        <section id="occasions" className="max-w-6xl mx-auto px-4 sm:px-6 pb-8">
          <div className="bg-surface-warm/90 border border-hairline rounded-3xl px-4 py-8 sm:px-10 sm:py-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
              <div>
                <p className="text-xs font-semibold tracking-wider text-rose mb-1.5">
                  Shop by Occasion
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-ink">
                  Find your perfect celebration cake
                </h2>
              </div>
              <p className="text-xs text-ink-muted">Tap an occasion to filter the menu</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {OCCASIONS.map(({ label, icon: Icon }) => {
                const isSelected = selectedOccasion === label;
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleOccasionClick(label)}
                    className={`group flex flex-col items-center justify-center gap-2.5 sm:gap-3 p-3.5 sm:p-5 rounded-2xl border transition-all duration-150 cursor-pointer min-w-0 ${
                      isSelected
                        ? 'bg-rose text-white border-rose shadow-sm'
                        : 'bg-surface text-ink border-hairline hover:border-rose/40 hover:-translate-y-0.5'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-blush/80 text-rose'
                      }`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-center leading-tight">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Dedicated On-Page "My Orders" Mobile-Number Tracker */}
        <MyOrdersSection
          autoSearchPhone={autoSearchPhone}
          autoSearchNonce={autoSearchNonce}
          highlightedOrderCode={highlightedOrderCode}
          lastOrderedPhone={lastOrderedPhone}
          onOpenQrForOrder={(order) => setPaymentModalOrder(order)}
          onNavigate={navigateTo}
          onNotify={showToast}
        />

        {/* Warm Cocoa Editorial Story Split */}
        <section id="our-story" className="bg-surface-warm/60 border-y border-hairline">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-stretch">
              <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-hairline min-h-[260px] sm:min-h-[320px]">
                <CakeImage
                  src={STORY_CAKE_IMAGE}
                  alt="Crumb & Co. eggless Belgian Chocolate Truffle cake freshly frosted"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="lg:col-span-6 flex flex-col justify-center lg:pl-6">
                <p className="text-xs font-semibold tracking-wider text-rose mb-3">Our Kitchen</p>
                <h2 className="text-3xl sm:text-4xl font-semibold text-ink leading-tight mb-5">
                  Baked with <span className="italic font-normal text-cocoa">passion</span>,
                  crafted for your celebrations.
                </h2>
                <p className="text-base text-ink-muted leading-relaxed mb-8">
                  At Crumb &amp; Co., our kitchen is 100% eggless and bakes in small batches every
                  morning using real dairy cream, Belgian dark chocolate, Kashmiri saffron, and
                  fresh seasonal fruit. Pick your weight and finish, scan our UPI QR, and track your
                  cake anytime by mobile number.
                </p>

                <div className="space-y-4 mb-8">
                  <div className="flex items-start gap-3.5">
                    <span className="font-mono text-xs font-semibold text-rose pt-1">01</span>
                    <div>
                      <p className="text-sm font-semibold text-ink">Zero login or OTP friction</p>
                      <p className="text-xs text-ink-muted">
                        Order with your name, 10-digit Indian mobile number, and pickup or delivery note.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <span className="font-mono text-xs font-semibold text-rose pt-1">02</span>
                    <div>
                      <p className="text-sm font-semibold text-ink">Quick UPI QR confirmation</p>
                      <p className="text-xs text-ink-muted">
                        Scan with Google Pay, PhonePe, or Paytm and tap “I Have Paid” to confirm instantly.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <span className="font-mono text-xs font-semibold text-rose pt-1">03</span>
                    <div>
                      <p className="text-sm font-semibold text-ink">Track anytime by mobile number</p>
                      <p className="text-xs text-ink-muted">
                        Check whether your cake is being prepared or ready for pickup or doorstep drop.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => scrollTo('menu')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-cocoa hover:bg-cocoa-deep rounded-full transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Browse Celebration Cakes</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('/about')}
                    className="text-sm font-semibold text-cocoa hover:text-rose underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    Read Our Full Story
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Sweet Words Testimonials */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <div className="mb-8 sm:mb-10">
            <p className="text-xs font-semibold tracking-wider text-rose mb-2">
              What Our Customers Say
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-ink">
              Sweet words from happy celebrations
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.author}
                className="bg-surface border border-hairline rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-amber-500 mb-3" aria-label="5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <Star key={star} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-sm text-ink leading-relaxed">“{item.quote}”</p>
                </div>
                <footer className="pt-4 border-t border-hairline text-xs">
                  <p className="font-semibold text-ink">{item.author}</p>
                  <p className="text-ink-muted">{item.location}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
          </>
        )}
      </main>

      {/* Rich Dark Chocolate Multi-Column Footer */}
      <Footer
        currentPath={currentPath}
        onNavigate={navigateTo}
        onJumpToSection={jumpToHomeSection}
        onOpenBag={() => setIsBagOpen(true)}
      />

      {/* Slide-Over Guest Checkout Order Drawer */}
      <OrderDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        bagItems={bagItems}
        subtotalInr={subtotalInr}
        defaultPhone={lastOrderedPhone}
        onQuantityDelta={handleBagQuantityDelta}
        onClearBag={() => setCart({})}
        onBrowseMenu={() => {
          setIsBagOpen(false);
          jumpToHomeSection('menu');
        }}
        onOrderPlaced={handleOrderPlaced}
        onNavigate={navigateTo}
      />

      {/* Static UPI QR Payment Confirmation Modal */}
      <UpiQrModal
        order={paymentModalOrder}
        onClose={() => setPaymentModalOrder(null)}
        onPaymentConfirmed={handlePaymentConfirmed}
        onPayLater={handlePayLater}
        onNotify={showToast}
      />

      {/* Non-Blocking Confirmation Toast */}
      <Toast message={toastMessage} onDismiss={() => setToastMessage('')} />
    </div>
  );
}

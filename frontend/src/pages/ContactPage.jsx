import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  Send,
} from 'lucide-react';
import { useState } from 'react';
import {
  formatIndianPhoneDisplay,
  isValidIndianPhone,
  normalizeIndianPhoneInput,
} from '../lib/format.js';

const INQUIRY_TOPICS = [
  'Custom / Wedding Cake Inquiry',
  'Order Status & Delivery Help',
  'Bulk or Corporate Gifting',
  'Allergen or Ingredient Question',
  'Feedback & General Support',
];

export function ContactPage({ defaultPhone = '', onNavigate, onJumpToSection, onNotify }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState(() =>
    defaultPhone && isValidIndianPhone(defaultPhone) ? defaultPhone : ''
  );
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(INQUIRY_TOPICS[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [submittedRef, setSubmittedRef] = useState('');

  const validate = () => {
    const nextErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!isValidIndianPhone(phone)) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address, or leave this field blank.';
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Please share a few details (at least 10 characters) so we can help.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    const refNumber = `INQ-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(refNumber);
    onNotify?.(`Message received · Ref ${refNumber}`);
  };

  const handleReset = () => {
    setName('');
    setPhone('');
    setEmail('');
    setTopic(INQUIRY_TOPICS[0]);
    setMessage('');
    setErrors({});
    setSubmittedRef('');
  };

  return (
    <div className="bg-canvas">
      {/* Header Band */}
      <section className="bg-gradient-to-br from-[#FCF8F4] via-[#FDF3F1] to-[#F4E8E0] border-b border-hairline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 pb-10 sm:pb-14">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-rose transition-colors mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Storefront</span>
          </button>

          <p className="text-xs font-semibold tracking-wider text-rose mb-2">
            We’re Here Daily · 9:30 AM – 9:30 PM IST
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-ink mb-4">
            Contact Us
          </h1>
          <p className="text-base text-ink-muted max-w-2xl leading-relaxed">
            Planning a custom tiered cake, checking an active delivery, or have an allergen
            question? Reach our Indiranagar kitchen directly—no automated bots, just our pastry team.
          </p>
        </div>
      </section>

      {/* Main 2-Column Content */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Direct Studio Contact Cards */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-surface border border-hairline rounded-3xl p-5 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink mb-1">
                  Bakery &amp; Support Desk
                </h2>
                <p className="text-xs text-ink-muted">
                  Direct phone, email, and pickup counter information
                </p>
              </div>

              <dl className="space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-blush/80 text-rose flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-ink">Phone &amp; WhatsApp Orders</dt>
                    <dd className="font-mono tabular-nums text-sm text-ink mt-0.5">
                      +91 80 4123 5678
                    </dd>
                    <dd className="text-xs text-ink-muted mt-0.5">
                      Demo helpline · Same-day help &amp; pickup coordination
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-blush/80 text-rose flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold text-ink">Email Support</dt>
                    <dd className="text-sm text-ink mt-0.5 break-all">hello@crumbandco.in</dd>
                    <dd className="text-xs text-ink-muted mt-0.5 break-words">
                      Order &amp; refund queries: <span className="break-all">support@crumbandco.in</span>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-blush/80 text-rose flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-ink">Kitchen &amp; Pickup Counter</dt>
                    <dd className="text-sm text-ink-muted leading-relaxed mt-0.5">
                      No. 42, 100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-blush/80 text-rose flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-ink">Hours &amp; Custom Lead Times</dt>
                    <dd className="text-sm text-ink-muted mt-0.5">
                      Open Daily · 9:30 AM – 9:30 PM IST
                    </dd>
                    <dd className="text-xs text-ink-muted mt-1 leading-relaxed">
                      Same-day menu cakes: order by 7:00 PM IST. Multi-tier wedding or custom
                      fondant designs: please message 48 hours in advance.
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            {/* Fast Order Lookup Callout */}
            <div className="bg-surface-warm/80 border border-hairline rounded-2xl p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <Search className="w-5 h-5 text-rose shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-ink mb-1">
                    Already placed an order?
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed mb-3">
                    Check live status, reopen your UPI QR code, or view your order code instantly
                    using your 10-digit mobile number.
                  </p>
                  <button
                    type="button"
                    onClick={() => onJumpToSection('my-orders')}
                    className="text-xs font-semibold text-rose hover:text-rose-hover underline underline-offset-4 cursor-pointer"
                  >
                    Go to My Orders Tracker
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Inquiry Form */}
          <div className="lg:col-span-7 bg-surface border border-hairline rounded-3xl p-5 sm:p-8 shadow-xs">
            {submittedRef ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wider text-emerald-700 mb-1">
                    Inquiry Received · Ref{' '}
                    <span className="font-mono tabular-nums">{submittedRef}</span>
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-ink mb-2">
                    Thank you, {name.trim()}!
                  </h2>
                  <p className="text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
                    Your inquiry regarding <span className="font-medium text-ink">{topic}</span> has
                    been logged under reference{' '}
                    <span className="font-mono tabular-nums text-ink">{submittedRef}</span> for{' '}
                    <span className="font-mono tabular-nums text-ink">
                      +91 {formatIndianPhoneDisplay(phone)}
                    </span>
                    . For urgent same-day delivery updates, please call{' '}
                    <span className="font-mono tabular-nums text-ink">+91 80 4123 5678</span>.
                  </p>
                </div>

                <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-5 py-2.5 text-xs font-semibold text-ink bg-canvas hover:bg-surface-warm border border-hairline rounded-full transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpToSection('menu')}
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-rose hover:bg-rose-hover rounded-full transition-colors cursor-pointer"
                  >
                    Browse Cakes
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="flex items-start gap-3 pb-4 border-b border-hairline">
                  <MessageSquare className="w-5 h-5 text-rose shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-ink">
                      Send Us a Message
                    </h2>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Include your order code (e.g. CAKE-1001) or celebration date for faster help.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      maxLength={80}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="e.g. Priya Nair"
                      className={`w-full px-3.5 py-2.5 text-sm bg-canvas border rounded-xl text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose ${
                        errors.name ? 'border-red-500' : 'border-hairline'
                      }`}
                    />
                    {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Mobile Number
                    </label>
                    <div
                      className={`flex items-center bg-canvas border rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-rose/30 focus-within:border-rose ${
                        errors.phone ? 'border-red-500' : 'border-hairline'
                      }`}
                    >
                      <span className="px-3 py-2.5 text-sm font-mono font-medium text-ink-muted bg-surface-warm/70 border-r border-hairline shrink-0">
                        +91
                      </span>
                      <input
                        id="contact-phone"
                        type="tel"
                        inputMode="numeric"
                        value={formatIndianPhoneDisplay(phone)}
                        onChange={(e) => {
                          setPhone(normalizeIndianPhoneInput(e.target.value));
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        placeholder="98765 43210"
                        className="w-full min-w-0 px-3.5 py-2.5 text-sm font-mono tabular-nums bg-transparent text-ink placeholder:text-ink-muted/60 focus:outline-none"
                      />
                    </div>
                    {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Email Address <span className="font-normal text-ink-muted">(Optional)</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      maxLength={120}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="you@example.com"
                      className={`w-full px-3.5 py-2.5 text-sm bg-canvas border rounded-xl text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose ${
                        errors.email ? 'border-red-500' : 'border-hairline'
                      }`}
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded-xl text-ink focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose"
                    >
                      {INQUIRY_TOPICS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="contact-message" className="text-xs font-semibold text-ink">
                      Message
                    </label>
                    <span className="font-mono tabular-nums text-[11px] text-ink-muted">
                      {message.length}/500
                    </span>
                  </div>
                  <textarea
                    id="contact-message"
                    rows={4}
                    maxLength={500}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Tell us about your event date, preferred cake flavor & weight, order code (if applicable), or any dietary/allergen requirements..."
                    className={`w-full px-3.5 py-2.5 text-sm bg-canvas border rounded-xl text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose resize-none ${
                      errors.message ? 'border-red-500' : 'border-hairline'
                    }`}
                  />
                  {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-[11px] text-ink-muted leading-relaxed">
                    By sending a message, you agree to our{' '}
                    <button
                      type="button"
                      onClick={() => onNavigate('/privacy')}
                      className="text-ink underline underline-offset-2 hover:text-rose cursor-pointer"
                    >
                      Privacy Policy
                    </button>
                    .
                  </p>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold text-white bg-rose hover:bg-rose-hover rounded-full shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Send Message</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

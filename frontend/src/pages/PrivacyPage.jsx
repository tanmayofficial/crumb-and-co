import { ArrowLeft, Lock } from 'lucide-react';

const PRIVACY_SECTIONS = [
  { id: 'no-account', label: '1. Guest-First Ordering' },
  { id: 'collection', label: '2. Information We Collect' },
  { id: 'usage', label: '3. How We Use Information' },
  { id: 'payments', label: '4. UPI Payment Privacy' },
  { id: 'storage', label: '5. Browser Storage & Cookies' },
  { id: 'sharing', label: '6. Sharing & Retention' },
  { id: 'rights', label: '7. Your Rights & Grievance Desk' },
];

export function PrivacyPage({ onNavigate }) {
  const jumpToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
            DPDP Act, 2023 Aligned · Last updated December 2026
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-ink mb-4">
            Privacy Policy
          </h1>
          <p className="text-base text-ink-muted max-w-2xl leading-relaxed">
            How Crumb &amp; Co. handles the minimal details needed to bake, deliver, and track your
            celebration cakes—without accounts, passwords, or advertising trackers.
          </p>
        </div>
      </section>

      {/* Main 2-Column Editorial Layout */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Sticky Navigation */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="bg-surface border border-hairline rounded-2xl p-5 sm:p-6">
              <p className="text-xs font-semibold tracking-wider text-ink-muted mb-4">
                On This Page
              </p>
              <nav aria-label="Privacy policy sections" className="space-y-1.5">
                {PRIVACY_SECTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToSection(item.id)}
                    className="block w-full text-left text-sm text-ink-muted hover:text-rose py-1.5 transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="bg-surface-warm/80 border border-hairline rounded-2xl p-5 space-y-2.5 text-xs text-ink-muted leading-relaxed">
              <div className="flex items-center gap-2 text-ink font-semibold">
                <Lock className="w-4 h-4 text-rose shrink-0" aria-hidden="true" />
                <span>Minimal Data Promise</span>
              </div>
              <p>
                We never ask for passwords, never store card or UPI PIN details, and never sell your
                mobile number to marketers.
              </p>
              <p className="text-ink font-medium break-all">privacy@crumbandco.in</p>
            </div>
          </aside>

          {/* Right Policy Prose */}
          <article className="lg:col-span-8 bg-surface border border-hairline rounded-3xl p-5 sm:p-10 min-w-0 break-words divide-y divide-hairline">
            <section id="no-account" className="pb-8 scroll-mt-24">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-ink mb-3">
                1. Guest-First, Zero-Login Storefront
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                Crumb &amp; Co. is intentionally designed as a guest-first bakery storefront. You do
                not need to create an account, set a password, or connect social logins to browse
                cakes, place an order, or check your order status. We collect only the specific
                details required to fulfill your order in accordance with India’s{' '}
                <span className="font-medium text-ink">
                  Digital Personal Data Protection Act, 2023 (DPDP Act)
                </span>
                .
              </p>
            </section>

            <section id="collection" className="py-8 scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-ink mb-3">
                2. Information We Collect
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed mb-3">
                When you place an order or submit an inquiry on our storefront, we collect only the
                information you voluntarily enter:
              </p>
              <ul className="space-y-2.5 text-sm text-ink-muted leading-relaxed list-disc pl-5">
                <li>
                  <span className="font-semibold text-ink">Contact Identity:</span> Your full name
                  and 10-digit Indian mobile number (<span className="font-mono text-ink">+91</span>
                  ).
                </li>
                <li>
                  <span className="font-semibold text-ink">Fulfillment &amp; Piping Details:</span>{' '}
                  Whether you choose Pickup or Local Delivery, along with any delivery address,
                  landmark, preferred time, or cake message note you provide.
                </li>
                <li>
                  <span className="font-semibold text-ink">Order Summary:</span> Selected cake
                  items, weights, dietary styles, quantities, order code (e.g.{' '}
                  <span className="font-mono text-ink">CAKE-1001</span>), total INR amount, and
                  fulfillment status.
                </li>
                <li>
                  <span className="font-semibold text-ink">Support Inquiries:</span> Optional email
                  address, topic, and message details if you choose to contact our kitchen desk.
                </li>
              </ul>
            </section>

            <section id="usage" className="py-8 scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-ink mb-3">
                3. How We Use Your Information
              </h2>
              <ul className="space-y-2.5 text-sm text-ink-muted leading-relaxed list-disc pl-5">
                <li>
                  To bake, customize, ribbon-box, and coordinate pickup or same-day doorstep
                  delivery of your celebration cake.
                </li>
                <li>
                  To let you look up your own order status anytime in the{' '}
                  <span className="font-medium text-ink">My Orders</span> section using your
                  10-digit mobile number.
                </li>
                <li>
                  To verify UPI QR payment confirmations, issue GST-compliant receipts, or process
                  eligible refunds.
                </li>
                <li>
                  To respond to custom cake requests, allergen inquiries, or delivery support
                  messages. We do <span className="font-medium text-ink">not</span> send unsolicited
                  promotional SMS blasts.
                </li>
              </ul>
            </section>

            <section id="payments" className="py-8 scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-ink mb-3">
                4. UPI Payment Privacy
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                Crumb &amp; Co. accepts payments via a static merchant UPI QR code. When you scan
                the QR code, payment authorization takes place directly within your chosen NPCI UPI
                application (such as Google Pay, PhonePe, Paytm, or BHIM).{' '}
                <span className="font-medium text-ink">
                  We never collect, view, transmit, or store your UPI PIN, bank account credentials,
                  debit/credit card numbers, or CVV codes.
                </span>{' '}
                Our system records only your order payment status (Pending Payment or Paid).
              </p>
            </section>

            <section id="storage" className="py-8 scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-ink mb-3">
                5. Browser Local Storage &amp; Zero Ad Tracking
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed mb-3">
                We do not deploy third-party advertising cookies, behavioral retargeting pixels, or
                cross-site analytics trackers. For convenience on your own device, our storefront uses
                only two strictly functional browser <span className="font-mono text-ink">localStorage</span>{' '}
                entries:
              </p>
              <ul className="space-y-2 text-sm text-ink-muted leading-relaxed list-disc pl-5">
                <li>
                  <span className="font-mono text-xs text-ink break-all">crumb_co_cart_v1</span> —
                  remembers the cakes in your Order Bag if you refresh the page before checking out.
                </li>
                <li>
                  <span className="font-mono text-xs text-ink break-all">
                    crumb_co_last_phone_v1
                  </span>{' '}
                  — prefills your recently used 10-digit mobile number in the My Orders tracker so
                  you can check updates in one tap.
                </li>
              </ul>
              <p className="text-sm text-ink-muted leading-relaxed mt-3">
                You may clear both entries at any time through your browser’s site-data settings.
              </p>
            </section>

            <section id="sharing" className="py-8 scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-ink mb-3">
                6. Data Storage, Sharing &amp; Retention
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed mb-3">
                Order records are stored securely in our managed PostgreSQL database over encrypted
                HTTPS connections. We never sell, rent, or trade your personal details to third
                parties. Your name, mobile number, and delivery address are shared strictly on a
                need-to-know basis with our local delivery partner solely to complete doorstep
                handover, or when required by applicable Indian law.
              </p>
              <p className="text-sm text-ink-muted leading-relaxed">
                We retain order records for up to{' '}
                <span className="font-mono tabular-nums text-ink">3 years</span> for bakery
                accounting, food-safety traceability, and statutory tax compliance, after which
                personal identifiers are securely purged or anonymized.
              </p>
            </section>

            <section id="rights" className="pt-8 scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-ink mb-3">
                7. Your Rights &amp; Grievance Officer
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed mb-4">
                Under the Digital Personal Data Protection Act, 2023, you have the right to request
                access to the personal data linked to your mobile number, request correction of
                inaccurate details, or request erasure of non-statutory records once your order is
                completed.
              </p>

              <div className="bg-canvas border border-hairline rounded-2xl p-4 sm:p-5 text-sm space-y-1.5 break-words">
                <p className="text-xs font-semibold tracking-wider text-rose">
                  Grievance &amp; Privacy Officer
                </p>
                <p className="font-semibold text-ink">Customer Privacy Desk — Crumb &amp; Co.</p>
                <p className="text-ink-muted">
                  No. 42, 100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038
                </p>
                <p className="text-ink-muted">
                  Email:{' '}
                  <span className="text-ink font-medium break-all">privacy@crumbandco.in</span> ·
                  Phone: <span className="font-mono tabular-nums text-ink">+91 80 4123 5678</span>
                </p>
                <p className="text-xs text-ink-muted pt-1">
                  We acknowledge and respond to privacy requests within 7 business days.
                </p>
              </div>
            </section>
          </article>
        </div>
      </section>
    </div>
  );
}

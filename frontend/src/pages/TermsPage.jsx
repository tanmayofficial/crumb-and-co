import { ArrowLeft, ShieldCheck } from 'lucide-react';

const TERMS_SECTIONS = [
  { id: 'overview', label: '1. Storefront Overview' },
  { id: 'ordering', label: '2. Handcrafted Cakes & Weights' },
  { id: 'pricing', label: '3. Pricing & UPI Payments' },
  { id: 'delivery', label: '4. Pickup & Local Delivery' },
  { id: 'cancellations', label: '5. Cancellations & Refunds' },
  { id: 'allergens', label: '6. Food Safety & Allergens' },
  { id: 'law', label: '7. Governing Law & Liability' },
];

export function TermsPage({ onNavigate }) {
  const jumpToClause = (id) => {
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
            Legal &amp; Bakery Policies · Last updated December 2026
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-ink mb-4">
            Terms &amp; Conditions
          </h1>
          <p className="text-base text-ink-muted max-w-2xl leading-relaxed">
            Clear terms governing freshly baked eggless cake orders, UPI QR payments, local
            delivery, perishable cancellations, and allergen disclosures at Crumb &amp; Co.
          </p>
        </div>
      </section>

      {/* Main 2-Column Editorial Layout */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Sticky Table of Contents */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="bg-surface border border-hairline rounded-2xl p-5 sm:p-6">
              <p className="text-xs font-semibold tracking-wider text-ink-muted mb-4">
                On This Page
              </p>
              <nav aria-label="Terms and conditions sections" className="space-y-1.5">
                {TERMS_SECTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToClause(item.id)}
                    className="block w-full text-left text-sm text-ink-muted hover:text-rose py-1.5 transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="bg-surface-warm/80 border border-hairline rounded-2xl p-5 space-y-2.5 text-xs text-ink-muted leading-relaxed">
              <div className="flex items-center gap-2 text-ink font-semibold">
                <ShieldCheck className="w-4 h-4 text-rose shrink-0" aria-hidden="true" />
                <span>Food Safety &amp; Registration</span>
              </div>
              <p>
                Crumb &amp; Co. operates a 100% eggless, pure vegetarian studio in Indiranagar,
                Bengaluru.
              </p>
              <p className="font-mono tabular-nums text-[11px] text-ink">
                FSSAI Reg. No. 21226000000000 (Demo)
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-block pt-1 font-semibold text-rose hover:text-rose-hover underline underline-offset-4 cursor-pointer"
              >
                Questions? Contact our kitchen
              </button>
            </div>
          </aside>

          {/* Right Legal Prose */}
          <article className="lg:col-span-8 bg-surface border border-hairline rounded-3xl p-5 sm:p-10 min-w-0 break-words divide-y divide-hairline">
            <section id="overview" className="pb-8 scroll-mt-24">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-ink mb-3">
                1. Storefront Overview &amp; Acceptance
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed mb-3">
                These Terms &amp; Conditions govern your use of the Crumb &amp; Co. website and any
                cake order placed with Crumb &amp; Co. (No. 42, 100 Feet Road, HAL 2nd Stage,
                Indiranagar, Bengaluru, Karnataka 560038). By placing an order through our guest
                checkout or contacting our bakery desk, you agree to be bound by these terms and our{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/privacy')}
                  className="text-rose hover:text-rose-hover underline underline-offset-2 cursor-pointer"
                >
                  Privacy Policy
                </button>
                .
              </p>
              <p className="text-sm text-ink-muted leading-relaxed">
                This web storefront is operated as an artisanal bakery ordering platform with a
                static UPI QR payment experience. Please ensure all order details—especially your
                10-digit Indian mobile number, cake weight, and pickup or delivery instructions—are
                accurate before confirming checkout.
              </p>
            </section>

            <section id="ordering" className="py-8 scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-ink mb-3">
                2. Handcrafted Cakes, Weight Tolerance &amp; Customisation
              </h2>
              <ul className="space-y-2.5 text-sm text-ink-muted leading-relaxed list-disc pl-5">
                <li>
                  <span className="font-semibold text-ink">Artisanal Variation:</span> Every cake is
                  baked and hand-frosted in small daily batches. Minor variations in frosting hue,
                  piping style, chocolate drip patterns, or seasonal fruit garnishes are natural and
                  do not constitute a defect.
                </li>
                <li>
                  <span className="font-semibold text-ink">Weight Tolerance:</span> Because our
                  cakes are hand-layered and finished to order (300 g Bento, 500 g, 1 kg, and
                  1.5 kg), final finished weight may vary within an industry-standard{' '}
                  <span className="font-mono tabular-nums text-ink">±5% to 8%</span> artisan
                  tolerance.
                </li>
                <li>
                  <span className="font-semibold text-ink">Message Piping &amp; Dietary Styles:</span>{' '}
                  Complimentary celebration messages (up to 35 characters) may be included in your
                  order note. Our <span className="text-ink font-medium">Sugar-Free</span> style is
                  sweetened with food-grade maltitol/stevia alternatives rather than refined cane
                  sugar, though it is prepared in a bakery that handles regular sugar and dairy.
                </li>
                <li>
                  <span className="font-semibold text-ink">Custom &amp; Tiered Orders:</span>{' '}
                  Bespoke wedding, fondant, or multi-tier designs require at least{' '}
                  <span className="font-mono tabular-nums text-ink">48 hours</span> advance notice
                  via our Contact Us page or phone desk.
                </li>
              </ul>
            </section>

            <section id="pricing" className="py-8 scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-ink mb-3">
                3. Pricing (INR), Taxes &amp; UPI QR Payment Verification
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed mb-3">
                All prices listed on Crumb &amp; Co. are in Indian Rupees (₹ INR) and are inclusive
                of applicable Goods &amp; Services Tax (GST). Local standard delivery within our
                Indiranagar &amp; central Bengaluru service radius and studio pickup are currently
                complimentary unless a specialized out-of-zone dispatch is arranged separately.
              </p>
              <p className="text-sm text-ink-muted leading-relaxed">
                Orders placed via guest checkout display a merchant UPI QR code compatible with
                Google Pay, PhonePe, Paytm, and BHIM. Orders remain in{' '}
                <span className="font-medium text-ink">Pending Payment</span> status until confirmed
                via the payment prompt. Crumb &amp; Co. reserves the right to verify UPI settlement
                (UTR/credit confirmation) before beginning preparation or handing over an order, and
                to cancel unpaid orders after 60 minutes.
              </p>
            </section>

            <section id="delivery" className="py-8 scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-ink mb-3">
                4. Pickup, Same-Day Local Delivery &amp; Handover
              </h2>
              <ul className="space-y-2.5 text-sm text-ink-muted leading-relaxed list-disc pl-5">
                <li>
                  <span className="font-semibold text-ink">Operating Hours:</span> Kitchen and
                  pickup counter operate daily from{' '}
                  <span className="font-mono tabular-nums text-ink">9:30 AM – 9:30 PM IST</span>.
                  Same-day orders for menu cakes are accepted until{' '}
                  <span className="font-mono tabular-nums text-ink">7:00 PM IST</span>.
                </li>
                <li>
                  <span className="font-semibold text-ink">Delivery Windows:</span> Estimated
                  delivery times are best-effort windows and may shift slightly during heavy rain,
                  festival surges, or Bengaluru traffic restrictions.
                </li>
                <li>
                  <span className="font-semibold text-ink">Unreachable Recipient:</span> Our
                  delivery partner will attempt up to 2 phone calls to the provided{' '}
                  <span className="font-mono tabular-nums text-ink">+91</span> number and wait up to{' '}
                  <span className="font-mono tabular-nums text-ink">15 minutes</span> at the
                  delivery point. If undeliverable, the cake is returned to cold storage at our
                  Indiranagar studio for same-day self-pickup; re-delivery may incur a courier fee.
                </li>
                <li>
                  <span className="font-semibold text-ink">Handover &amp; Transport Liability:</span>{' '}
                  Please inspect your cake box at handover. Once handed over at our pickup counter
                  or doorstep, safe flat transport and immediate refrigeration become the
                  customer’s responsibility.
                </li>
              </ul>
            </section>

            <section id="cancellations" className="py-8 scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-ink mb-3">
                5. Perishable Food Cancellations, Modifications &amp; Refunds
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed mb-3">
                Because freshly baked cakes are custom-finished perishable food products, we follow
                fair and transparent cancellation rules:
              </p>
              <ul className="space-y-2.5 text-sm text-ink-muted leading-relaxed list-disc pl-5">
                <li>
                  <span className="font-semibold text-ink">30-Minute Modification Window:</span>{' '}
                  Standard menu orders may be modified or cancelled for a full refund within{' '}
                  <span className="font-mono tabular-nums text-ink">30 minutes</span> of placing the
                  order, provided our pastry team has not started baking or frosting your cake.
                </li>
                <li>
                  <span className="font-semibold text-ink">In-Preparation or Dispatched Orders:</span>{' '}
                  Once an order moves into active preparation or dispatch, cancellations are
                  non-refundable. Bespoke/tiered custom orders require at least{' '}
                  <span className="font-mono tabular-nums text-ink">24 hours</span> notice for
                  rescheduling or cancellation.
                </li>
                <li>
                  <span className="font-semibold text-ink">Transit Damage or Wrong Item:</span> If a
                  cake arrives damaged in transit or differs materially from your confirmed order,
                  please report it within{' '}
                  <span className="font-mono tabular-nums text-ink">2 hours</span> of handover with
                  clear photos of the box and cake to{' '}
                  <span className="text-ink font-medium">support@crumbandco.in</span> or{' '}
                  <span className="font-mono tabular-nums text-ink">+91 80 4123 5678</span>.
                </li>
                <li>
                  <span className="font-semibold text-ink">Refund Timelines:</span> Approved refunds
                  (or same-day replacements where preferred) are issued back to the originating UPI
                  ID / bank account within{' '}
                  <span className="font-mono tabular-nums text-ink">3–5 business days</span>.
                </li>
              </ul>
            </section>

            <section id="allergens" className="py-8 scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-ink mb-3">
                6. 100% Eggless Kitchen, Food Safety &amp; Allergen Notice
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed mb-3">
                Crumb &amp; Co. operates a strictly{' '}
                <span className="font-semibold text-ink">100% Eggless / Pure Vegetarian</span>{' '}
                bakery. No eggs or egg-derived products enter our kitchen.
              </p>
              <p className="text-sm text-ink-muted leading-relaxed mb-3">
                <span className="font-semibold text-ink">Allergen Disclosure:</span> Our kitchen
                actively processes{' '}
                <span className="text-ink font-medium">
                  dairy (milk, cream, butter, mascarpone, cream cheese), wheat/gluten, soy lecithin
                  (in couverture chocolate), and tree nuts (pistachios, hazelnuts, almonds, cashews)
                </span>
                . While we maintain strict FSSAI hygiene and sanitation protocols, trace
                cross-contact cannot be completely eliminated for individuals with severe
                anaphylactic allergies.
              </p>
              <p className="text-sm text-ink-muted leading-relaxed">
                <span className="font-semibold text-ink">Storage &amp; Shelf Life:</span> All
                fresh-cream and ganache cakes must be refrigerated at{' '}
                <span className="font-mono tabular-nums text-ink">2°C – 6°C</span> immediately upon
                receipt, brought to room temperature 15–20 minutes prior to slicing, and consumed
                within <span className="font-mono tabular-nums text-ink">24–48 hours</span> for peak
                freshness and food safety.
              </p>
            </section>

            <section id="law" className="pt-8 scroll-mt-24">
              <h2 className="font-display text-2xl font-semibold text-ink mb-3">
                7. Intellectual Property, Liability &amp; Governing Law
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed mb-3">
                All photography, recipes, text, brand marks, and storefront designs on Crumb &amp;
                Co. are the intellectual property of Crumb &amp; Co. and may not be reproduced
                commercially without written consent. To the maximum extent permitted by law, our
                aggregate liability for any claim relating to an order shall not exceed the total
                amount paid for that order.
              </p>
              <p className="text-sm text-ink-muted leading-relaxed">
                These Terms &amp; Conditions are governed by and construed in accordance with the
                laws of India. Any disputes arising out of or relating to orders placed with Crumb
                &amp; Co. shall be subject to the exclusive jurisdiction of the competent courts in{' '}
                <span className="font-medium text-ink">Bengaluru, Karnataka</span>.
              </p>
            </section>
          </article>
        </div>
      </section>
    </div>
  );
}

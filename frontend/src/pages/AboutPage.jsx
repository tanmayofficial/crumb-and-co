import { ArrowLeft, ArrowRight, Award, Clock, Leaf, MapPin, ShieldCheck, Thermometer } from 'lucide-react';
import { CakeImage } from '../components/CakeImage.jsx';
import { HERO_CAKE_IMAGE, STORY_CAKE_IMAGE } from '../data/previewCakes.js';

const KITCHEN_STANDARDS = [
  {
    icon: Leaf,
    title: '100% Pure Vegetarian & Eggless',
    detail:
      'Our entire studio operates strictly egg-free with dedicated ovens, mixers, and baking trays—safe for traditional Indian celebrations and vegetarian households.',
  },
  {
    icon: Thermometer,
    title: '4°C Cold-Chain Handling',
    detail:
      'Every sponge, cream cheese frosting, and whipped Chantilly finish is chilled prior to packing and dispatched in insulated boxes designed for warm Indian weather.',
  },
  {
    icon: ShieldCheck,
    title: 'FSSAI Food-Safety Hygiene',
    detail:
      'Small-batch daily preparation using real dairy cream, 70% Belgian couverture chocolate, Ratnagiri Alphonso puree, and Kashmiri saffron—zero premixes or synthetic preservatives.',
  },
  {
    icon: Award,
    title: 'Clear Allergen Transparency',
    detail:
      'We clearly disclose dairy, wheat/gluten, soy lecithin, and tree-nut ingredients (pistachios, hazelnuts, almonds) across our menu so families can order with confidence.',
  },
];

const CRAFT_PILLARS = [
  {
    step: '01',
    title: 'Baked Fresh Every Morning',
    body: 'Sponges are baked in morning batches starting at 6:00 AM IST—never frozen overnight—so each 500 g, 1 kg, 1.5 kg, or 300 g Bento cake arrives soft and aromatic.',
  },
  {
    step: '02',
    title: 'Indian Flavors, Patisserie Finish',
    body: 'From saffron-cardamom Royal Rasmalai Pistachio to Mahabaleshwar Strawberry Cream and Belgian Truffle, every recipe balances nostalgic Indian flavors with modern lightness.',
  },
  {
    step: '03',
    title: 'Guest-First Ordering, Zero Friction',
    body: 'Skip account sign-ups and OTP walls. Pick your weight and dietary variation, scan our UPI QR code, and check live kitchen progress anytime with your 10-digit mobile number.',
  },
];

export function AboutPage({ onNavigate, onJumpToSection }) {
  return (
    <div className="bg-canvas">
      {/* Editorial Hero Split */}
      <section className="bg-gradient-to-br from-[#FCF8F4] via-[#FDF3F1] to-[#F4E8E0] border-b border-hairline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 pb-12 sm:pb-16 lg:pb-20">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-rose transition-colors mb-6 sm:mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Storefront</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wider text-rose mb-3">
                About Crumb &amp; Co. · Est. Indiranagar, Bengaluru
              </p>
              <h1 className="text-3xl sm:text-5xl font-semibold leading-[1.1] tracking-tight text-ink mb-4 sm:mb-5 text-balance">
                Artisanal eggless cakes,{' '}
                <span className="italic font-normal text-rose">crafted for every table.</span>
              </h1>
              <p className="text-base text-ink-muted leading-relaxed mb-8">
                Crumb &amp; Co. started with one simple promise: an eggless celebration cake should
                never feel like a compromise. Every morning our pastry team whips real dairy cream,
                tempers Belgian dark chocolate, and steeps Kashmiri saffron to craft feather-light
                cakes that feel personal from the first slice to the last crumb.
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onJumpToSection('menu')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-rose hover:bg-rose-hover rounded-full transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Explore Cake Menu</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-ink bg-surface hover:bg-surface-warm border border-hairline rounded-full transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Contact Our Kitchen</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4 min-h-[220px] sm:min-h-[360px]">
              <div className="rounded-3xl overflow-hidden border border-white/80 shadow-sm bg-surface-warm">
                <CakeImage
                  src={STORY_CAKE_IMAGE}
                  alt="Crumb & Co. eggless Belgian Chocolate Truffle cake"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-3xl overflow-hidden border border-white/80 shadow-sm bg-surface-warm">
                <CakeImage
                  src={HERO_CAKE_IMAGE}
                  alt="Berry Vanilla Celebration cake prepared in our eggless kitchen"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Kitchen Standards Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16 lg:py-20">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <p className="text-xs font-semibold tracking-wider text-rose mb-2">Our Standards</p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-ink mb-3">
            Food safety, pure ingredients, and honest craft
          </h2>
          <p className="text-sm text-ink-muted leading-relaxed">
            Every cake leaves our kitchen ribbon-boxed with clear storage guidance so your
            celebration centerpiece tastes as fresh at dinner as it did out of the oven.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {KITCHEN_STANDARDS.map(({ icon: Icon, title, detail }) => (
            <div
              key={title}
              className="bg-surface border border-hairline rounded-2xl p-5 sm:p-6 flex items-start gap-4"
            >
              <div className="w-11 h-11 rounded-full bg-blush/80 text-rose flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-ink mb-1.5">{title}</h3>
                <p className="text-sm text-ink-muted leading-relaxed">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How We Bake + Studio Details */}
      <section className="bg-surface-warm/60 border-y border-hairline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-semibold tracking-wider text-rose mb-2">
                Inside the Studio
              </p>
              <h2 className="text-3xl font-semibold text-ink">How every celebration cake is made</h2>
            </div>

            <div className="divide-y divide-hairline">
              {CRAFT_PILLARS.map((pillar) => (
                <div key={pillar.step} className="py-5 first:pt-2 last:pb-0 flex items-start gap-4">
                  <span className="font-mono text-xs font-semibold text-rose pt-1 shrink-0">
                    {pillar.step}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-ink mb-1">{pillar.title}</h3>
                    <p className="text-sm text-ink-muted leading-relaxed">{pillar.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-5 bg-surface border border-hairline rounded-3xl p-5 sm:p-8 space-y-6">
            <div>
              <p className="text-xs font-semibold tracking-wider text-rose mb-1">
                Bakery &amp; Licensing Details
              </p>
              <h3 className="font-display text-2xl font-semibold text-ink">Crumb &amp; Co. Kitchen</h3>
            </div>

            <dl className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-rose shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-ink">Pickup Studio</dt>
                  <dd className="text-ink-muted leading-relaxed">
                    No. 42, 100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-rose shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-ink">Kitchen &amp; Pickup Hours</dt>
                  <dd className="text-ink-muted">
                    Open Daily · <span className="font-mono tabular-nums text-ink">9:30 AM – 9:30 PM IST</span>
                  </dd>
                  <dd className="text-xs text-ink-muted mt-0.5">
                    Same-day orders accepted until 7:00 PM IST
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-rose shrink-0 mt-1" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-xs font-semibold text-ink">Food Safety Registration</dt>
                  <dd className="font-mono tabular-nums text-xs text-ink-muted mt-0.5 break-words">
                    FSSAI Reg. No. 21226000000000 (Demo Storefront)
                  </dd>
                </div>
              </div>
            </dl>

            <div className="pt-4 border-t border-hairline flex flex-wrap items-center gap-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => onNavigate('/terms')}
                className="text-rose hover:text-rose-hover underline underline-offset-4 cursor-pointer"
              >
                Terms &amp; Allergen Notice
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/privacy')}
                className="text-ink-muted hover:text-ink underline underline-offset-4 cursor-pointer"
              >
                Privacy Policy
              </button>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

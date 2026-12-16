import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Coins,
  CreditCard,
  Divide,
  GitMerge,
  Layers,
  LogIn,
  MessageSquare,
  Percent,
  PieChart,
  Receipt,
  Scale,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users2,
  Zap,
  ArrowDown
} from 'lucide-react';

interface HomePageProps {
  onGoToLogin: () => void;
  onGoToRegister: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onGoToLogin, onGoToRegister }) => {
  const [algoExampleMode, setAlgoExampleMode] = useState<'single' | 'multi'>('multi');

  const scrollToAlgo = () => {
    const el = document.getElementById('expense-diversification-algo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="pb-16 space-y-20 sm:space-y-24">
      {/* ─── 1. HERO SECTION ─────────────────────────────────────────────────── */}
      <section className="pt-8 sm:pt-14">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white border border-slate-800 shadow-2xl p-6 sm:p-10 lg:p-14">
          {/* Ambient Background Glows */}
          <div className="absolute -top-28 -right-28 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-28 -left-24 w-72 h-72 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Smart Group Expenses • Built for Friends &amp; Roommates</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.12]">
                Split every bill fairly.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                  Settle debts without confusion.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                <strong className="text-white">Hisaabdo</strong> keeps trips, flatmate bills, outings, and group budgets effortless.
                Add who paid and how to split — our deterministic engine handles multi-payer bills, protects exact paise,
                cancels mutual debts, and settles across all your groups with one UPI tap.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onGoToRegister}
                  className="px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/25 flex items-center gap-2 transition cursor-pointer"
                  id="hero-register-btn"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create Free Account</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onGoToLogin}
                  className="px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm flex items-center gap-2 transition cursor-pointer"
                  id="hero-login-btn"
                >
                  <LogIn className="w-4 h-4 text-emerald-300" />
                  <span>Log In</span>
                </button>

                <button
                  type="button"
                  onClick={scrollToAlgo}
                  className="px-4 py-3.5 rounded-2xl text-emerald-300 hover:text-emerald-200 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer"
                >
                  <span>How the Split Algorithm Works</span>
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 max-w-lg">
                <div>
                  <div className="text-lg sm:text-xl font-black text-emerald-400">100%</div>
                  <div className="text-[11px] text-slate-400">Exact paisa conservation</div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-black text-emerald-400">4 Modes</div>
                  <div className="text-[11px] text-slate-400">Equal, Exact, %, Shares</div>
                </div>
                <div>
                  <div className="text-lg sm:text-xl font-black text-emerald-400">1-Tap UPI</div>
                  <div className="text-[11px] text-slate-400">Direct settle &amp; verify</div>
                </div>
              </div>
            </div>

            {/* Right Visual Card */}
            <div className="lg:col-span-5">
              <div className="bg-slate-950/80 backdrop-blur border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl overflow-hidden ring-1 ring-emerald-500/30">
                      <img src="/logo.jpg" alt="Hisaabdo" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-white">Goa Trip • Dinner Bill</div>
                      <div className="text-[11px] text-slate-400">Total ₹1,000 split among 4 friends</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
                    Auto-Diversified
                  </span>
                </div>

                {/* Mini Payers Row */}
                <div className="bg-slate-900/90 rounded-2xl p-3.5 border border-slate-800/80 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Who Paid at the Table
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-semibold">Rahul paid</span>
                    <span className="font-mono font-bold text-emerald-400">₹700</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-semibold">Priya paid</span>
                    <span className="font-mono font-bold text-emerald-400">₹300</span>
                  </div>
                </div>

                {/* Mini Output Arrows */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Hisaabdo Fair Direct Debts (₹250 share each)
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs">
                    <span className="text-slate-200">Aman &amp; Neha → <strong>Rahul</strong></span>
                    <span className="font-mono font-bold text-emerald-300">₹225 each</span>
                  </div>
                  <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-between text-xs">
                    <span className="text-slate-200">Aman &amp; Neha → <strong>Priya</strong></span>
                    <span className="font-mono font-bold text-teal-300">₹25 each</span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Rahul gets back his exact ₹450 surplus and Priya gets back her exact ₹50 surplus — zero guesswork.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 2. WHAT IS HISAABDO / KEY FEATURES ──────────────────────────────── */}
      <section className="space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800/60">
            <Layers className="w-3.5 h-3.5" />
            <span>Everything You Need</span>
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Built for real-world group money
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Whether it is a 2-person flat or a 20-person college trip, Hisaabdo keeps every rupee transparent and easy to verify.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Divide className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">4 Flexible Split Modes</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Divide any bill <strong>Equally (=)</strong>, by <strong>Exact Amounts (123)</strong>, by <strong>Percentages (%)</strong>, or by <strong>Custom Shares (II)</strong> — even if multiple people paid together.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Direct Debt Ledger (No Strange Redirects)</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Unlike apps that randomly ask you to pay someone you never shared a bill with, Hisaabdo preserves direct borrower-to-payer debts.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Total Summary &amp; 1-Tap UPI Settle</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Owe ₹800 in Trip A and get ₹100 in Flat B? Total Summary automatically nets them to a single <strong>₹700 UPI / Cash settlement</strong> across both groups.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">AI Receipt Scanner</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Snap or upload a bill photo — AI reads the description, total amount, date, and category so you can log group expenses in seconds.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Group Chat, Alerts &amp; Verification</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Discuss bills inside the group, send payment reminders, and protect balances with two-step receiver payment confirmation.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Users2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Simple Username Login &amp; Group Portals</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              No email clutter required — register with just a unique name and password, or share direct group invite links &amp; passcodes.
            </p>
          </div>
        </div>
      </section>

      {/* ─── 3. SIMPLE EXPLANATION: EXPENSE DIVERSIFICATION ALGORITHM ───────── */}
      <section
        id="expense-diversification-algo"
        className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-10 lg:p-12 space-y-10"
      >
        <div className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold border border-indigo-200 dark:border-indigo-800/60">
            <Calculator className="w-3.5 h-3.5" />
            <span>How Hisaabdo Splits &amp; Diversifies Expenses</span>
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Our Expense Diversification Algorithm — Explained Simply
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Ever wondered how Hisaabdo decides <em>exactly</em> how much each friend owes when bills have awkward decimals, multiple payers, or back-and-forth payments? Here are the <strong>3 simple rules</strong> working behind the scenes.
          </p>
        </div>

        {/* 3 Plain-English Algorithm Steps */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Step 1 */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center">
                1
              </span>
              <Coins className="w-5 h-5 text-emerald-500" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Zero-Loss Penny Math
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Computers sometimes lose tiny decimals (like <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[11px]">₹100 ÷ 3 = ₹33.33 × 3 = ₹99.99</code>).
              Hisaabdo converts every rupee into <strong>whole paise</strong> first, splits evenly, and gives the leftover 1 paisa to the last share so <strong>every split always equals 100% of the bill</strong>.
            </p>
            <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-700 dark:text-slate-200">
              ₹100 ÷ 3 = <span className="text-emerald-600 dark:text-emerald-400 font-bold">₹33.33 + ₹33.33 + ₹33.34 = ₹100.00</span>
            </div>
          </div>

          {/* Step 2 */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center">
                2
              </span>
              <PieChart className="w-5 h-5 text-indigo-500" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Proportional Multi-Payer Diversification
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              For each bill, Hisaabdo compares <strong>what you paid</strong> vs <strong>your share</strong>.
              If 2+ people overpaid, debtors don&apos;t randomly owe just one person — each debtor&apos;s balance is <strong>diversified fairly in exact proportion</strong> to how much extra each payer put in.
            </p>
            <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200">
              Paid <strong>90%</strong> of the extra? You get <strong>90%</strong> of every debtor&apos;s payment. Paid <strong>10%</strong>? You get <strong>10%</strong>.
            </div>
          </div>

          {/* Step 3 */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded-xl bg-teal-600 text-white font-black text-sm flex items-center justify-center">
                3
              </span>
              <GitMerge className="w-5 h-5 text-teal-500" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Direct Cancellation (Same Two People)
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              If Aman owes Rahul <strong>₹225</strong> from Dinner, and later Rahul owes Aman <strong>₹100</strong> from a Cab, Hisaabdo cancels the overlap so only <strong>one net balance</strong> remains: <strong>Aman owes Rahul ₹125</strong>. No debt is ever redirected to an unrelated person!
            </p>
            <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-700 dark:text-slate-200">
              ₹225 (A→R) − ₹100 (R→A) = <span className="text-teal-600 dark:text-teal-400 font-bold">₹125 (A→R)</span>
            </div>
          </div>
        </div>

        {/* Interactive Walkthrough Example */}
        <div className="rounded-3xl bg-gradient-to-br from-emerald-50/80 via-slate-50 to-indigo-50/70 dark:from-slate-800/70 dark:via-slate-800/50 dark:to-indigo-950/30 border border-slate-200 dark:border-slate-700 p-5 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>Interactive Example: ₹1,000 Dinner Split Among 4 Friends</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Equal share = <strong>₹250 each</strong> (Rahul, Priya, Aman, Neha). Toggle below to see how Hisaabdo diversifies the debt:
              </p>
            </div>

            <div className="inline-flex bg-white dark:bg-slate-900 p-1 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-bold shrink-0">
              <button
                type="button"
                onClick={() => setAlgoExampleMode('single')}
                className={`px-3.5 py-2 rounded-xl transition cursor-pointer ${
                  algoExampleMode === 'single'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                1 Person Paid
              </button>
              <button
                type="button"
                onClick={() => setAlgoExampleMode('multi')}
                className={`px-3.5 py-2 rounded-xl transition cursor-pointer ${
                  algoExampleMode === 'multi'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                2 People Paid (Diversified)
              </button>
            </div>
          </div>

          {algoExampleMode === 'single' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="text-[11px] font-bold uppercase text-slate-400">1. Who Paid</div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Rahul paid ₹1,000</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Priya, Aman &amp; Neha paid ₹0.</p>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="text-[11px] font-bold uppercase text-slate-400">2. Surplus vs Deficit</div>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">Rahul: +₹750 surplus (1000 − 250)</p>
                <p className="text-xs text-rose-600 dark:text-rose-400 font-bold">Priya, Aman, Neha: −₹250 each</p>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-emerald-300 dark:border-emerald-700 space-y-2">
                <div className="text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400">3. Final Direct Debts</div>
                <ul className="text-xs text-slate-700 dark:text-slate-200 space-y-1 font-semibold">
                  <li>• Priya owes Rahul: <span className="text-emerald-600 dark:text-emerald-400">₹250</span></li>
                  <li>• Aman owes Rahul: <span className="text-emerald-600 dark:text-emerald-400">₹250</span></li>
                  <li>• Neha owes Rahul: <span className="text-emerald-600 dark:text-emerald-400">₹250</span></li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="text-[11px] font-bold uppercase text-slate-400">1. Who Paid</div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Rahul paid ₹700 • Priya paid ₹300</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Aman &amp; Neha paid ₹0 (share ₹250 each).</p>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="text-[11px] font-bold uppercase text-slate-400">2. Surplus Ratio (90% : 10%)</div>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                  Rahul surplus: +₹450 (90% of ₹500 total surplus)
                </p>
                <p className="text-xs text-teal-600 dark:text-teal-400 font-bold">
                  Priya surplus: +₹50 (10% of ₹500 total surplus)
                </p>
                <p className="text-xs text-rose-600 dark:text-rose-400 font-bold">
                  Aman &amp; Neha: −₹250 each
                </p>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-emerald-300 dark:border-emerald-700 space-y-2">
                <div className="text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400">3. Diversified Result</div>
                <ul className="text-xs text-slate-700 dark:text-slate-200 space-y-1 font-semibold">
                  <li>• Aman → Rahul <strong>₹225</strong> (90%) + Priya <strong>₹25</strong> (10%)</li>
                  <li>• Neha → Rahul <strong>₹225</strong> (90%) + Priya <strong>₹25</strong> (10%)</li>
                </ul>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                  Rahul receives ₹450, Priya receives ₹50. Every paisa balances!
                </p>
              </div>
            </div>
          )}

          {/* Cross-group Total Summary callout */}
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700">
            <Percent className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>Cross-Group Netting Bonus:</strong> If you owe a friend <strong>₹800</strong> in <em>Goa Trip</em> and they owe you <strong>₹100</strong> in <em>Roommates</em>, our <strong>Total Summary</strong> automatically combines both into one single <strong>₹700</strong> settlement — clearing both groups together when confirmed!
            </p>
          </div>
        </div>
      </section>

      {/* ─── 4. QUICK START STEPS & FINAL CTA ────────────────────────────────── */}
      <section className="space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Start splitting in 30 seconds
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No credit cards, no email spam, no complicated onboarding.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: 'Step 1',
              title: 'Create a Username & PIN',
              desc: 'Pick a unique name and password to keep your balances protected across devices.',
              icon: <UserPlus className="w-5 h-5" />
            },
            {
              step: 'Step 2',
              title: 'Create or Join a Group',
              desc: 'Start a group for your trip, apartment, or team — or join instantly with an invite code.',
              icon: <Users2 className="w-5 h-5" />
            },
            {
              step: 'Step 3',
              title: 'Log Bills & Settle via UPI',
              desc: 'Add expenses in seconds, check live balances, and clear everything with 1-tap UPI verification.',
              icon: <Zap className="w-5 h-5" />
            }
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {item.step}
                </span>
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  {item.icon}
                </div>
              </div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom CTA Card */}
        <div className="rounded-3xl bg-emerald-600 dark:bg-emerald-700 text-white p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-emerald-600/20">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-xl sm:text-2xl font-black tracking-tight flex items-center justify-center md:justify-start gap-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-200" />
              <span>Ready to simplify your group finances?</span>
            </h3>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              Jump right into your dashboard — create a new account or sign back into your existing Hisaabdo profile.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onGoToRegister}
              className="px-6 py-3 rounded-2xl bg-white text-emerald-700 hover:bg-emerald-50 font-extrabold text-sm shadow-md transition cursor-pointer flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Register Free</span>
            </button>
            <button
              type="button"
              onClick={onGoToLogin}
              className="px-5 py-3 rounded-2xl bg-emerald-800/60 hover:bg-emerald-800 border border-emerald-400/30 text-white font-bold text-sm transition cursor-pointer flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Log In</span>
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2 font-semibold">
          <img src="/logo.jpg" alt="Hisaabdo" className="w-5 h-5 rounded-md object-cover" />
          <span>Hisaabdo — Transparent Group Expense &amp; Direct Debt Platform</span>
        </div>
        <span>Made for effortless splits &amp; clean settlements</span>
      </footer>
    </div>
  );
};

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { site } from "../../data/site.js";
import { EXPO } from "../../lib/motion.js";
import Button from "../ui/Button.jsx";
import Container from "../ui/Container.jsx";
import Magnetic from "../ui/Magnetic.jsx";
import Reveal from "../ui/Reveal.jsx";
import SectionHeader, { Accent } from "../ui/SectionHeader.jsx";

const usd0 = (v) =>
  v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

const TERMS = [15, 20, 25, 30];

/** Refined dark slider with a live value read-out. */
function Slider({ id, label, value, display, min, max, step, onChange }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label
          htmlFor={id}
          className="text-[11px] font-medium tracking-[0.24em] text-mist uppercase"
        >
          {label}
        </label>
        <span className="font-display text-lg text-gold-bright tabular-nums">
          {display}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3.5 w-full cursor-pointer accent-gold"
      />
    </div>
  );
}

function Row({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between border-b border-white/10 py-3.5 last:border-0">
      <span className="text-[12px] font-medium tracking-[0.18em] text-mist/80 uppercase">
        {label}
      </span>
      <span
        className={`tabular-nums ${
          strong
            ? "font-display text-lg text-ivory"
            : "text-[15px] font-light text-ivory/90"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export default function FinanceCalculator() {
  const [price, setPrice] = useState(5_000_000);
  const [depositPct, setDepositPct] = useState(25);
  const [rate, setRate] = useState(4.5);
  const [years, setYears] = useState(25);

  const deposit = (price * depositPct) / 100;
  const loan = price - deposit;
  const r = rate / 100 / 12;
  const n = years * 12;
  const monthly =
    r === 0 ? loan / n : (loan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalRepay = monthly * n;
  const totalInterest = totalRepay - loan;
  const principalShare = totalRepay > 0 ? (loan / totalRepay) * 100 : 0;

  return (
    <section
      id="finance"
      className="relative scroll-mt-20 overflow-hidden bg-ink py-28 lg:py-40"
    >
      <div className="absolute inset-0 bg-noise opacity-[0.04]" aria-hidden="true" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -bottom-24 font-display text-[26rem] leading-none text-ivory/[0.025] select-none"
      >
        $
      </span>

      <Container className="relative">
        <SectionHeader
          index="05"
          tone="dark"
          eyebrow="Private Finance"
          title={
            <>
              Model your <Accent tone="dark">acquisition.</Accent>
            </>
          }
          description="A discreet starting point. Shape the numbers below, then let our in-house finance desk structure the facility around them — from private banks to bespoke lenders."
        />

        <div className="mt-16 grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Controls */}
          <Reveal className="relative border border-white/12 bg-white/[0.04] p-8 backdrop-blur-md sm:p-10">
            <span aria-hidden="true" className="absolute top-0 left-0 h-px w-full hairline-gold" />
            <div className="space-y-9">
              <Slider
                id="fin-price"
                label="Property price"
                value={price}
                display={usd0(price)}
                min={500_000}
                max={30_000_000}
                step={100_000}
                onChange={setPrice}
              />
              <Slider
                id="fin-deposit"
                label="Deposit"
                value={depositPct}
                display={`${depositPct}% · ${usd0(deposit)}`}
                min={10}
                max={60}
                step={5}
                onChange={setDepositPct}
              />
              <Slider
                id="fin-rate"
                label="Interest rate"
                value={rate}
                display={`${rate.toFixed(1)}%`}
                min={1}
                max={9}
                step={0.1}
                onChange={setRate}
              />

              <div>
                <p className="text-[11px] font-medium tracking-[0.24em] text-mist uppercase">
                  Term
                </p>
                <div className="mt-4 grid grid-cols-4 gap-2.5">
                  {TERMS.map((t) => {
                    const active = years === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setYears(t)}
                        aria-pressed={active}
                        className={`cursor-pointer border py-3 text-[13px] font-medium tracking-[0.1em] tabular-nums transition-colors duration-300 ${
                          active
                            ? "border-gold bg-gold text-ink-deep"
                            : "border-white/20 text-ivory hover:border-white/45 hover:bg-white/[0.08]"
                        }`}
                      >
                        {t} yrs
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Reveal>

          {/* Result */}
          <Reveal delay={0.12} className="flex flex-col">
            <div className="border border-white/12 bg-gradient-to-br from-ink-soft to-ink-deep p-8 sm:p-10">
              <p className="text-[11px] font-medium tracking-[0.3em] text-mist/80 uppercase">
                Estimated monthly repayment
              </p>
              <p className="mt-3 font-display text-5xl text-gold-bright tabular-nums lg:text-6xl">
                {usd0(monthly)}
              </p>
              <p className="mt-3 text-[14px] font-light text-mist">
                Over {years} years at {rate.toFixed(1)}% on a {usd0(loan)} facility.
              </p>

              {/* Principal vs interest split */}
              <div className="mt-8">
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full bg-gold"
                    animate={{ width: `${principalShare}%` }}
                    transition={{ duration: 0.5, ease: EXPO }}
                  />
                  <div className="h-full flex-1 bg-gold-deep/55" />
                </div>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-[11px] font-medium tracking-[0.16em] text-mist/80 uppercase">
                  <span className="flex items-center gap-2">
                    <span className="size-2.5 bg-gold" aria-hidden="true" />
                    Principal
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="size-2.5 bg-gold-deep/55" aria-hidden="true" />
                    Interest
                  </span>
                </div>
              </div>

              <div className="mt-8">
                <Row label="Property price" value={usd0(price)} />
                <Row label={`Deposit · ${depositPct}%`} value={usd0(deposit)} />
                <Row label="Loan amount" value={usd0(loan)} />
                <Row label="Total interest" value={usd0(totalInterest)} />
                <Row label="Total repayable" value={usd0(totalRepay)} strong />
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Magnetic strength={0.2}>
                <Button href="#valuation">
                  Arrange Financing
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </Magnetic>
              <Button href={site.phoneHref} variant="outline-light">
                Speak to the Finance Desk
              </Button>
            </div>
            <p className="mt-6 text-[12px] leading-relaxed font-light text-mist/60">
              Indicative illustration only and not a mortgage offer or financial
              advice. Figures assume a capital-and-interest repayment basis.
            </p>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

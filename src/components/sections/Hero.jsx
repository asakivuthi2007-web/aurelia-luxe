import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, Check, MoveHorizontal } from "lucide-react";
import { heroStats } from "../../data/site.js";
import { preferencePills, reelResidences, typedPhrases } from "../../data/hero.js";
import { EXPO } from "../../lib/motion.js";
import AnimatedNumber from "../ui/AnimatedNumber.jsx";
import MaskLines from "../ui/MaskText.jsx";

const N = reelResidences.length;
const pad = (n) => String(n).padStart(2, "0");
const thumb = (url) => url.replace(/w=\d+/, "w=320");

/**
 * Custom cycling typewriter — adapted from the brief's `useTypewriter`
 * pattern (setTimeout-driven, slice-by-slice). Types each phrase, holds,
 * deletes, then advances. Returns { text, done }. Honours reduced motion.
 */
function useCyclingTypewriter(
  phrases,
  { typeSpeed = 52, deleteSpeed = 26, hold = 1500, startDelay = 500 } = {}
) {
  const reduce = useReducedMotion();
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (reduce) {
      setText(phrases[0]);
      setDone(true);
      return;
    }
    let cancelled = false;
    let timer;
    let phraseIdx = 0;
    let charIdx = 0;
    let deleting = false;

    const tick = () => {
      if (cancelled) return;
      const current = phrases[phraseIdx];

      if (!deleting) {
        charIdx += 1;
        setText(current.slice(0, charIdx));
        if (charIdx === current.length) {
          setDone(true);
          deleting = true;
          timer = setTimeout(tick, hold);
          return;
        }
        setDone(false);
        timer = setTimeout(tick, typeSpeed);
      } else {
        charIdx -= 1;
        setText(current.slice(0, charIdx));
        if (charIdx === 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
          timer = setTimeout(tick, typeSpeed);
          return;
        }
        timer = setTimeout(tick, deleteSpeed);
      }
    };

    timer = setTimeout(tick, startDelay);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // phrases is a module-level constant — stable across renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  return { text, done };
}

export default function Hero({ onSearch, introDone }) {
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);

  // ── Reel state: which residence is showing ────────────────────────
  const [index, setIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== "undefined" && window.innerWidth >= 1024
  );
  const rafRef = useRef(0);
  const targetIdx = useRef(0);

  // ── Intent pills ──────────────────────────────────────────────────
  const [selected, setSelected] = useState([]);
  const typed = useCyclingTypewriter(typedPhrases);

  // Scroll parallax — lift + fade content as the section leaves
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const fgOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const fgY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);

  // Track the desktop / mobile breakpoint so scrub vs autoplay stays correct
  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // ── Desktop: scrub the reel with horizontal cursor position ────────
  // Lightweight, robust analogue of native video scrubbing: the cursor's
  // X position across the viewport maps to a residence "frame".
  useEffect(() => {
    if (!isDesktop) return;
    const onMove = (e) => {
      const frac = Math.min(1, Math.max(0, e.clientX / window.innerWidth));
      targetIdx.current = Math.min(N - 1, Math.floor(frac * N));
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = 0;
          setIndex((prev) =>
            prev === targetIdx.current ? prev : targetIdx.current
          );
        });
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, [isDesktop]);

  // ── Mobile: autoplay the reel (scrubbing is disabled on touch) ─────
  useEffect(() => {
    if (isDesktop || reduce) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setIndex((i) => (i + 1) % N);
    }, 3800);
    return () => clearInterval(id);
  }, [isDesktop, reduce]);

  const show = (delay, y = 26) => ({
    initial: { opacity: 0, y },
    animate: introDone ? { opacity: 1, y: 0 } : {},
    transition: { duration: 1, ease: EXPO, delay },
  });

  const toggle = (label) =>
    setSelected((s) =>
      s.includes(label) ? s.filter((x) => x !== label) : [...s, label]
    );

  const letsGo = () => {
    const first = preferencePills.find((p) => selected.includes(p.label));
    onSearch({ location: "All", type: first ? first.type : "All" });
  };

  const current = reelResidences[index];

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink-deep"
    >
      {/* ── Cinematic scrubbing reel ───────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={introDone ? { opacity: 1 } : {}}
        transition={{ duration: 1.4, ease: "easeOut" }}
        className="absolute inset-0"
        aria-hidden="true"
      >
        {reelResidences.map((r, i) => (
          <motion.img
            key={r.id}
            src={r.image}
            alt=""
            draggable={false}
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : "auto"}
            decoding="async"
            animate={{
              opacity: i === index ? 1 : 0,
              scale: reduce ? 1 : i === index ? 1.06 : 1,
            }}
            transition={{
              opacity: { duration: reduce ? 0 : 0.9, ease: "easeOut" },
              scale: { duration: reduce ? 0 : 7, ease: "easeOut" },
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ))}
        {/* Cinematic scrims for legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink-deep/85 via-ink-deep/45 to-ink-deep" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-deep/90 via-ink-deep/40 to-transparent" />
        <div className="absolute inset-0 bg-noise opacity-[0.05]" />
      </motion.div>

      {/* ── Content ─────────────────────────────────────────────────── */}
      <motion.div
        style={reduce ? {} : { opacity: fgOpacity, y: fgY }}
        className="relative z-10 mx-auto grid w-full max-w-[1320px] flex-1 grid-cols-1 items-center gap-x-12 gap-y-14 px-5 pt-32 pb-12 sm:px-8 lg:grid-cols-12 lg:px-12"
      >
        {/* Left column — message + intent */}
        <div className="lg:col-span-7">
          <motion.p
            {...show(0.15, 18)}
            className="flex items-center gap-3 text-[11px] font-medium tracking-[0.4em] text-gold-bright uppercase"
          >
            <span aria-hidden="true" className="size-1.5 rotate-45 bg-gold" />
            Private Real Estate · Est. 1998
          </motion.p>

          <h1 className="mt-7 font-display text-[2.7rem] leading-[1.05] tracking-[-0.01em] text-ivory sm:text-[3.8rem] lg:text-[5rem] xl:text-[5.4rem]">
            <MaskLines start={introDone} delay={0.25} lines={["Find your"]} />
            <span className="mt-1.5 block min-h-[1.12em] font-accent text-[1.06em] text-gold-bright italic">
              {typed.text}
              <span
                className="ml-[3px] inline-block h-[0.82em] w-[3px] translate-y-[0.06em] bg-gold-bright align-baseline animate-blink"
                aria-hidden="true"
              />
            </span>
          </h1>

          <motion.p
            {...show(0.6, 22)}
            className="mt-7 max-w-xl text-lg leading-relaxed font-light text-mist"
          >
            For twenty-eight years, Aurelia has quietly placed the world's most
            discerning clients into its most coveted addresses.
          </motion.p>

          {/* Intent pills */}
          <motion.div {...show(0.78, 22)} className="mt-10 max-w-xl">
            <p className="font-display text-xl text-ivory sm:text-2xl">
              What are you seeking?
            </p>
            <p className="mt-1.5 text-[13px] font-light tracking-wide text-mist/80">
              Select all that apply — we'll curate your private shortlist.
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {preferencePills.map((pill) => {
                const active = selected.includes(pill.label);
                return (
                  <motion.button
                    key={pill.label}
                    type="button"
                    onClick={() => toggle(pill.label)}
                    aria-pressed={active}
                    whileTap={{ scale: 0.96 }}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-5 py-2.5 text-[12px] font-medium tracking-[0.12em] uppercase transition-colors duration-300 ${
                      active
                        ? "border-gold bg-gold text-ink-deep shadow-[0_14px_34px_-14px_rgba(197,165,114,0.65)]"
                        : "border-white/20 bg-white/[0.06] text-ivory backdrop-blur-sm hover:border-white/45 hover:bg-white/[0.12]"
                    }`}
                  >
                    <AnimatePresence initial={false}>
                      {active && (
                        <motion.span
                          key="check"
                          initial={{ width: 0, opacity: 0, scale: 0 }}
                          animate={{ width: "auto", opacity: 1, scale: 1 }}
                          exit={{ width: 0, opacity: 0, scale: 0 }}
                          transition={{ type: "spring", stiffness: 300, damping: 20 }}
                          className="flex items-center overflow-hidden"
                        >
                          <Check className="size-3.5" aria-hidden="true" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {pill.label}
                  </motion.button>
                );
              })}
            </div>

            {/* Contingent feedback banner */}
            <div className="mt-5">
              <AnimatePresence mode="wait">
                {selected.length === 0 ? (
                  <motion.p
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5 }}
                    exit={{ opacity: 0 }}
                    className="text-xs text-mist italic"
                  >
                    Select a preference to begin your private curation.
                  </motion.p>
                ) : (
                  <motion.div
                    key="active"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 26 }}
                    className="overflow-hidden"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.05] px-5 py-4 backdrop-blur-md">
                      <p className="text-[13px] leading-relaxed font-light text-ivory">
                        Curating residences for:{" "}
                        <span className="font-medium text-gold-bright">
                          {selected.join(", ")}
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={letsGo}
                        className="group/go flex shrink-0 cursor-pointer items-center gap-2 text-[11px] font-medium tracking-[0.28em] text-gold-bright uppercase transition-colors duration-300 hover:text-ivory"
                      >
                        Let's Go
                        <ArrowRight
                          className="size-4 transition-transform duration-300 group-hover/go:translate-x-1"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Right column — reel info + filmstrip control */}
        <motion.div
          {...show(0.95, 24)}
          className="w-full lg:col-span-5 lg:self-end lg:pb-2"
        >
          <div className="ml-auto w-full max-w-sm border border-white/12 bg-ink-deep/35 p-6 backdrop-blur-md sm:p-7">
            <div className="flex items-center justify-between text-[10px] font-medium tracking-[0.3em] text-mist/70 uppercase">
              <span>Featured residences</span>
              <span className="tabular-nums text-gold-bright">
                {pad(index + 1)} / {pad(N)}
              </span>
            </div>

            <div className="mt-5 min-h-[96px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5, ease: EXPO }}
                >
                  <h3 className="font-display text-2xl leading-tight text-ivory">
                    {current.name}
                  </h3>
                  <p className="mt-2 text-[11px] font-medium tracking-[0.24em] text-mist uppercase">
                    {current.area} · {current.city}
                  </p>
                  <p className="mt-2.5 font-display text-xl text-gold-bright tabular-nums">
                    {current.price}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Progress */}
            <div className="mt-5 h-px w-full bg-white/15">
              <motion.div
                className="h-px bg-gold"
                animate={{ width: `${((index + 1) / N) * 100}%` }}
                transition={{ duration: 0.5, ease: EXPO }}
              />
            </div>

            {/* Filmstrip — also makes the reel keyboard / touch controllable */}
            <div className="mt-5 flex gap-2">
              {reelResidences.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`View ${r.name}, ${r.city}`}
                  aria-current={i === index}
                  className={`relative h-11 flex-1 cursor-pointer overflow-hidden rounded-sm border transition-all duration-300 ${
                    i === index
                      ? "border-gold opacity-100"
                      : "border-white/15 opacity-55 hover:opacity-90"
                  }`}
                >
                  <img
                    src={thumb(r.image)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>

            <p className="mt-5 hidden items-center gap-2 text-[10px] font-medium tracking-[0.24em] text-mist/60 uppercase lg:flex">
              <MoveHorizontal className="size-3.5 text-gold/70" aria-hidden="true" />
              Move your cursor to explore
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* ── Stats bar ───────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={introDone ? { opacity: 1 } : {}}
        transition={{ duration: 1.2, ease: EXPO, delay: 1.15 }}
        className="relative z-10 border-t border-white/10 bg-ink-deep/40 backdrop-blur-sm"
      >
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-2 px-5 sm:px-8 lg:grid-cols-4 lg:px-12">
          {heroStats.map((s, i) => (
            <div
              key={s.label}
              className={`py-8 lg:py-10 ${i !== 0 ? "border-l border-white/10 pl-6 lg:pl-10" : ""} ${
                i === 2 ? "max-lg:border-l-0 max-lg:border-t max-lg:border-white/10 max-lg:pl-0" : ""
              } ${i === 3 ? "max-lg:border-t max-lg:border-white/10" : ""}`}
            >
              <p className="font-display text-[2rem] text-ivory lg:text-[2.6rem]">
                <AnimatedNumber
                  value={s.value}
                  prefix={s.prefix}
                  suffix={s.suffix}
                  decimals={s.decimals}
                />
              </p>
              <p className="mt-2 text-[10px] font-medium tracking-[0.28em] text-mist/80 uppercase">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

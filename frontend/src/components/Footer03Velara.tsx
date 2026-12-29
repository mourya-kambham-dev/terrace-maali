// @ts-nocheck
"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "react-router-dom";
import { BrandLogoMark } from "./BrandMark";

// ============================================================================
// SHUFFLE TEXT COMPONENT (inlined)
// ============================================================================
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";

function ShuffleText({
  text,
  className = "",
  duration = 1200,
}: {
  text: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [displayed, setDisplayed] = useState<string>(text);

  useEffect(() => {
    if (!inView) return;
    let rafId: number;
    const startTime = { value: 0 };

    const animate = (timestamp: number) => {
      if (!startTime.value) startTime.value = timestamp;
      const elapsed = timestamp - startTime.value;
      const progress = Math.min(elapsed / duration, 1);

      setDisplayed(
        text
          .split("")
          .map((char: string, i: number) => {
            if (char === " ") return " ";
            if (progress > i / text.length) return char;
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join("")
      );

      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        setDisplayed(text);
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [inView, text, duration]);

  return <span ref={ref} className={className}>{displayed}</span>;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export default function Footer03Velara({ className }: { className?: string }) {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const options: Intl.DateTimeFormatOptions = {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      };
      setTime(new Date().toLocaleTimeString(undefined, options));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const navLinks = [
    { label: "Planner", to: "/planner" },
    { label: "Examples", to: "/examples" },
    { label: "My Garden", to: "/garden" },
    { label: "Basics", to: "/basics" },
    { label: "Care", to: "/care" },
  ];

  const guideLinks = [
    { label: "Setup Checklist", to: "/checklist" },
    { label: "Saved Plans", to: "/saved" },
    { label: "Privacy Policy", to: "/privacy" },
    { label: "Terms of Service", to: "/terms" },
  ];

  return (
      <footer
        className={"no-print bg-[#0A1615] text-hero-text font-body overflow-hidden select-none border-t border-hero-border " + (className || "")}
      >

        {/* --- SECTION 1: TOP FOOTER GRID --- */}
        <div className="px-6 md:px-10 pt-20 pb-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">

            {/* COLUMN 1: Logo & Email */}
            <div className="flex flex-col justify-between">
              <div className="flex items-center gap-3">
                <BrandLogoMark size="sm" />
                <span className="font-display text-[18px] font-bold text-hero-text">
                  teraMaali
                </span>
              </div>
              <div className="mt-12 md:mt-0">
                <p className="text-[11px] text-hero-muted tracking-[0.1em] uppercase mb-2">Email us</p>
                <a
                  href="mailto:terracemaali@gmail.com"
                  className="text-[15px] text-hero-text hover:text-hero-numeral transition-colors duration-300"
                >
                  terracemaali@gmail.com
                </a>
              </div>
            </div>

            {/* COLUMN 2: NAVIGATION */}
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-1.5 h-1.5 bg-hero-numeral" />
                <span className="text-[11px] text-hero-muted tracking-[0.1em] uppercase">Plan &amp; Grow</span>
              </div>
              <div className="flex flex-col gap-1">
                {navLinks.map((link, i) => (
                  <motion.div key={i} whileHover={{ x: 10 }}>
                    <Link
                      to={link.to}
                      className="inline-block font-display text-[28px] md:text-[34px] font-bold leading-[1.15] transition-colors text-hero-text hover:text-hero-numeral"
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* COLUMN 3: RESOURCES & LEGAL */}
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-1.5 h-1.5 bg-hero-numeral" />
                <span className="text-[11px] text-hero-muted tracking-[0.1em] uppercase">Guides &amp; Legal</span>
              </div>
              <div className="flex flex-col gap-1">
                {guideLinks.map((link, i) => (
                  <motion.div key={i} whileHover={{ x: 10 }}>
                    <Link
                      to={link.to}
                      className="inline-block font-display text-[28px] md:text-[34px] font-bold leading-[1.15] transition-colors text-hero-text hover:text-hero-numeral"
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* COLUMN 4: Spacer */}
            <div className="hidden md:block" />
          </div>
        </div>

        {/* --- SECTION 2: NEWSLETTER ROW --- */}
        <div className="px-6 md:px-10 pb-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12 items-end">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-hero-numeral" />
              <span className="text-[11px] text-hero-muted tracking-[0.1em] uppercase">Seasonal Notes</span>
            </div>
            <div>
              <p className="text-[11px] text-hero-muted tracking-[0.1em] uppercase">
                Sowing calendars &amp; care tips for home terraces
              </p>
            </div>
            <div className="md:col-span-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newsletterEmail.trim()) {
                    setSubscribed(true);
                    setNewsletterEmail("");
                  }
                }}
                className="flex items-center gap-4 border-b border-hero-border pb-2 group focus-within:border-hero-numeral transition-colors"
              >
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder={subscribed ? "Thanks — seasonal notes saved!" : "Your email address"}
                  className="flex-1 bg-transparent border-none outline-none text-[14px] py-2 placeholder-hero-muted/60 text-hero-text"
                />
                <button
                  type="submit"
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-label text-[13px] font-semibold transition-colors shrink-0 shadow-soft"
                >
                  {subscribed ? "Saved" : "Subscribe"}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* --- SECTION 3: BRAND WORDMARK --- */}
        <div className="px-6 md:px-10">
          <div className="border-t border-hero-border">
            {/* Location Bar */}
            <div className="w-full text-center px-4 py-4 border-b border-hero-border/60">
              <p className="text-[10px] md:text-[11px] text-hero-muted tracking-[0.14em] font-mono uppercase">
                {"Home Terrace & Balcony Gardening · "}
                <span className="text-hero-numeral">{time}</span>
              </p>
            </div>

            {/* Massive Brand Name */}
            <div className="py-8 md:py-12 px-2 sm:px-4 flex justify-center items-center overflow-hidden">
              <ShuffleText
                text="TERAMAALI"
                className="font-display font-extrabold text-hero-text/85 text-[clamp(36px,12.5vw,180px)] leading-[0.95] tracking-[-0.02em] whitespace-nowrap uppercase text-center"
                duration={1200}
              />
            </div>
          </div>
        </div>

        {/* --- SECTION 4: BOTTOM BAR --- */}
        <div className="mt-8 border-t border-dashed border-hero-border">
          <div className="px-6 md:px-10 py-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[11px] text-hero-muted tracking-[0.08em] uppercase">
              &copy;2026 TERAMAALI · All Rights Reserved
            </p>
            <div className="flex gap-8">
              <p className="text-[11px] text-hero-muted tracking-[0.08em] uppercase">
                We respect your{" "}
                <Link to="/privacy" className="text-hero-text underline decoration-hero-numeral">Privacy</Link>
              </p>
              <p className="text-[11px] text-hero-muted tracking-[0.08em] uppercase">
                Read our{" "}
                <Link to="/terms" className="text-hero-text underline decoration-hero-numeral decoration-1">Terms</Link>
              </p>
            </div>
          </div>
        </div>
      </footer>
  );
}
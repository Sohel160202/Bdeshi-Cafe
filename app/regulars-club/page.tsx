"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import styles from "./rewards.module.css";
import { normalizeRewardsMobile } from "../../lib/rewards-mobile";

const goal = 9;

function StampIcon({ gift = false }: { gift?: boolean }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {gift ? (
        <path d="M7 16h22v5H7zM9 21v9h18v-9M18 16v14m0-14c-8 0-10-6-6-7 3-1 5 4 6 7 1-3 3-8 6-7 4 1 2 7-6 7Z" />
      ) : (
        <>
          <path d="M8 16h16v6a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z" fill="currentColor" />
          <path d="M24 17h3a3.5 3.5 0 0 1 0 7h-3M6 32h23M14 12c-3-4 3-5 0-9m6 9c-3-4 3-5 0-9" />
        </>
      )}
    </svg>
  );
}

export default function RewardsPage() {
  const [phone, setPhone] = useState("");
  const [stamps, setStamps] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    const digits = normalizeRewardsMobile(phone);
    if (!digits) {
      setError("Enter a valid Bangladeshi mobile number, such as 01712345678.");
      return;
    }
    setBusy(true);
    try {
      const result = await supabase?.rpc("coffee_reward_progress", { mobile: digits });
      if (!result || result.error || !Number.isInteger(result.data) || result.data < 0 || result.data > goal) {
        setStamps(null);
        setError("We couldn’t load your stamps. Please try again.");
        return;
      }
      setStamps(result.data);
    } catch {
      setStamps(null);
      setError("We couldn’t load your stamps. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const remaining = goal - (stamps ?? 0);
  return (
    <main className={styles.page}>
      <div className={styles.sheet}>
        <header className={styles.header}>
          <Link href="/" className={styles.brand} aria-label="B-deshi Cafe home">
            <span style={{ display: "block", color: "var(--ink)" }}>
              B-<span lang="bn" style={{ fontFamily: '"Noto Sans Bengali", "Nirmala UI", "Bangla Sangam MN", sans-serif' }}>দেশী</span>
            </span>
            <span style={{ display: "block", color: "var(--ink)", fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: "0.66em", fontWeight: 600, lineHeight: 1.2 }}>
              Cafe
            </span>
          </Link>
          <h1>The Regulars Club</h1>
        </header>
        <form onSubmit={lookup} className={styles.form}>
          <label htmlFor="rewards-mobile">Mobile number</label>
          <div className={styles.lookup}>
            <input id="rewards-mobile" type="tel" autoComplete="tel" required maxLength={24}
              placeholder="01XXXXXXXXX" value={phone} disabled={busy}
              onChange={event => {
                setPhone(event.target.value);
                setStamps(null);
                setError("");
              }} />
            <button type="submit" disabled={busy}>{busy ? "Checking…" : "View my card"}</button>
          </div>
          {error && <p className={styles.error} role="alert">{error}</p>}
        </form>
        <section className={styles.card} aria-labelledby="coffee-rewards">
          <div className={styles.cardHeader}>
            <h2 id="coffee-rewards">Coffee Rewards</h2>
            <strong>{stamps === null ? "—" : `${stamps}/${goal}`}</strong>
          </div>
          <div className={styles.stamps} aria-hidden="true">
            {Array.from({ length: goal + 1 }, (_, index) => (
              <span key={index} className={index < (stamps ?? 0) || (index === goal && remaining === 0)
                ? styles.earned : index === goal ? styles.gift : undefined}>
                <StampIcon gift={index === goal} />
              </span>
            ))}
          </div>
          <p className={styles.status} role="status">
            {stamps === null ? "Complete 9 orders to earn a free hot coffee."
              : remaining === 0 ? "You’ve earned a free hot coffee!"
              : `${remaining} more ${remaining === 1 ? "visit" : "visits"} and earn a free hot coffee!`}
          </p>
          <progress className={styles.progress} value={stamps ?? 0} max={goal} aria-label="Coffee stamps earned" />
        </section>
        <Link className={styles.menu} href="/#menu">Explore Our Menu</Link>
        <p className={styles.footer}>Thank you for being a regular.</p>
      </div>
    </main>
  );
}

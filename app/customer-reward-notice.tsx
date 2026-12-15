"use client";

import { useEffect, useState } from "react";
import { normalizeRewardsMobile } from "../lib/rewards-mobile";
import { supabase } from "../lib/supabase";

export default function CustomerRewardNotice({ phone, canRedeem, sending, onRedeem }: {
  phone: string;
  canRedeem: boolean;
  sending: boolean;
  onRedeem: () => void;
}) {
  const mobile = normalizeRewardsMobile(phone);
  const [availableFor, setAvailableFor] = useState<string | null>(null);

  useEffect(() => {
    setAvailableFor(null);
    const client = supabase;
    if (!client || !mobile) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const { data, error } = await client.rpc("coffee_reward_progress", { mobile })
          .abortSignal(controller.signal);
        if (!controller.signal.aborted && !error && data === 9) setAvailableFor(mobile);
      } catch {
        // Rewards lookup should never interrupt order entry.
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [mobile]);

  return (
    <div aria-live="polite" style={{ gridColumn: "1 / -1" }}>
      {mobile && mobile === availableFor && (
        <div className="success" style={{ margin: 0 }}>
          <strong>Free hot coffee available</strong>
          <br />
          {canRedeem ? (
            <button className="refresh" type="button" disabled={sending} onClick={onRedeem}>
              {sending ? "Sending order…" : "Send & redeem"}
            </button>
          ) : (
            <span>Select a table and add an eligible hot coffee to redeem here.</span>
          )}
        </div>
      )}
    </div>
  );
}

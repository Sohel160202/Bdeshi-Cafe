"use client";

import { useEffect, useState } from "react";
import { normalizeRewardsMobile } from "../lib/rewards-mobile";
import { supabase } from "../lib/supabase";

export default function CustomerRewardNotice({ phone }: { phone: string }) {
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
        <p className="success" style={{ margin: 0 }}>
          <strong>Free coffee available</strong>
          <br />
          After sending the order, open Rewards to redeem it.
        </p>
      )}
    </div>
  );
}

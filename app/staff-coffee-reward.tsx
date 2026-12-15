"use client";

import { useId, useImperativeHandle, useRef, useState, type FormEvent, type Ref } from "react";
import { supabase } from "../lib/supabase";

type Coffee = { id: string; name: string; price: number };
type Reward = { stamps: number; redeemed: boolean; items: Coffee[] };

export type StaffCoffeeRewardHandle = { openForOrder: (number: number) => void };

export default function StaffCoffeeReward({ ref, hideTrigger = false }: {
  ref?: Ref<StaffCoffeeRewardHandle>;
  hideTrigger?: boolean;
}) {
  const titleId = useId();
  const inputId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [order, setOrder] = useState("");
  const [result, setResult] = useState<Reward | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function open(number?: number) {
    setOrder(number === undefined ? "" : String(number));
    setResult(null);
    setError("");
    setSuccess("");
    dialog.current?.showModal();
    if (number !== undefined) void request(undefined, number);
  }

  useImperativeHandle(ref, () => ({ openForOrder: open }));

  async function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    setSuccess("");
    await request();
  }

  async function request(coffee?: Coffee, number = Number(order)) {
    if (!supabase || busy || !Number.isSafeInteger(number) || number < 1) return;
    if (coffee && !window.confirm(`Apply a free ${coffee.name} to order #${number} and use 9 stamps?`)) return;
    setBusy(true);
    setError("");
    try {
      const { data, error } = await supabase.rpc("staff_coffee_reward", {
        target_number: number,
        target_item: coffee?.id ?? null,
      });
      if (error) {
        if (coffee) setResult(null);
        setError(error.code === "P0001" || error.code === "42501" ? error.message : "Could not check the reward. Try again.");
        return;
      }
      setResult(data as Reward);
      if (coffee) setSuccess(`One ${coffee.name} is now free on order #${number}. 9 stamps used.`);
    } catch {
      setResult(null);
      setError("Could not reach the rewards service. Look up the order again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {!hideTrigger && <button className="link-button" type="button" onClick={() => open()}>Rewards</button>}
      <dialog
        ref={dialog}
        className="staff-reward-dialog panel"
        aria-labelledby={titleId}
        onCancel={event => { if (busy) event.preventDefault(); }}
      >
        <div className="section-head">
          <h2 id={titleId}>Redeem a free hot coffee</h2>
          <button className="refresh" type="button" onClick={() => dialog.current?.close()} disabled={busy}>Close</button>
        </div>
        <form className="staff-reward-form" onSubmit={check}>
          <label htmlFor={inputId}>Active order number</label>
          <div>
            <input id={inputId} type="number" inputMode="numeric" min={1} step={1} required value={order}
              disabled={busy} onChange={event => {
                setOrder(event.target.value);
                setResult(null);
                setError("");
                setSuccess("");
              }} />
            <button className="submit" disabled={busy}>{busy ? "Checking…" : "Check reward"}</button>
          </div>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
        {success && <p className="success" role="status">{success}</p>}
        {result && !success && (
          <div aria-live="polite">
            <p>{result.redeemed ? "A reward was already redeemed on this order." : `${result.stamps}/9 stamps available`}</p>
            {!result.redeemed && result.stamps === 9 && (
              result.items.length ? (
                <ul className="staff-reward-items">
                  {result.items.map(coffee => (
                    <li key={coffee.id}>
                      <span>{coffee.name} · ৳{coffee.price}</span>
                      <button className="refresh" type="button" disabled={busy} onClick={() => request(coffee)}>Redeem one</button>
                    </li>
                  ))}
                </ul>
              ) : <p>Add an eligible hot coffee to the active order, then check again.</p>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}

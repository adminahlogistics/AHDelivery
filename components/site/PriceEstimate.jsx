"use client";

import Link from "next/link";
import { useState } from "react";
import { FaMinus, FaPlus } from "react-icons/fa";
import Arrow from "@/components/site/Arrow";
import { DELIVERY_FEE_NGN, MAX_DELIVERIES } from "@/config/pricing";

const payers = [
  { value: "sender", label: "I’ll pay now" },
  { value: "recipient", label: "Recipient pays on delivery" },
];

export default function PriceEstimate() {
  const [count, setCount] = useState(1);
  const [payer, setPayer] = useState("sender");
  const total = count * DELIVERY_FEE_NGN;

  return (
    <div className="site-estimate" data-reveal="rise">
      <div className="site-field" role="group" aria-labelledby="estimate-count">
        <span id="estimate-count">Deliveries</span>
        <div className="site-stepper">
          <button
            aria-label="Remove a drop-off"
            disabled={count === 1}
            onClick={() => setCount((current) => current - 1)}
            type="button"
          >
            <FaMinus aria-hidden="true" />
          </button>
          <output aria-live="polite">{count}</output>
          <button
            aria-label="Add a drop-off"
            disabled={count === MAX_DELIVERIES}
            onClick={() => setCount((current) => current + 1)}
            type="button"
          >
            <FaPlus aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="site-field" role="group" aria-labelledby="estimate-payer">
        <span id="estimate-payer">Payment choice</span>
        <div className="site-segments">
          {payers.map(({ value, label }) => (
            <button
              aria-pressed={payer === value}
              key={value}
              onClick={() => setPayer(value)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="site-estimate-total">
        <div aria-live="polite">
          <strong key={total}>₦{total.toLocaleString("en-NG")}</strong>
          <span>
            {count} × ₦{DELIVERY_FEE_NGN.toLocaleString("en-NG")} ·{" "}
            <b>{payer === "sender" ? "Due now" : "Due on delivery"}</b>
          </span>
        </div>
        <Link className="site-button is-primary" href="/#booking">
          Book a delivery <Arrow />
        </Link>
      </div>
      <p>For now, delivery requests are accepted within Lagos.</p>
    </div>
  );
}

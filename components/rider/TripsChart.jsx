"use client";

import { useState } from "react";
import { getTripTicks, groupTrips } from "@/lib/tripHistory";

const UNIT = { today: "every 3 hours", week: "per day", month: "per day" };
// Up to eight short labels fit on a phone; longer ranges skip some.
const ALL_LABELS_LIMIT = 8;
const MAX_LABELS = 7;

const formatTrips = (count) => `${count} ${count === 1 ? "trip" : "trips"}`;
const formatNaira = (amount) => `₦${amount.toLocaleString("en-NG")}`;

export default function TripsChart({ from, period, transactions }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const buckets = groupTrips(transactions, { period, from });
  const total = buckets.reduce((sum, { trips }) => sum + trips, 0);
  const highest = Math.max(...buckets.map(({ trips }) => trips));
  const peakIndex = buckets.findIndex(({ trips }) => trips === highest);
  const ticks = getTripTicks(highest);
  const top = ticks.at(-1);
  const labelEvery =
    buckets.length <= ALL_LABELS_LIMIT ? 1 : Math.ceil(buckets.length / MAX_LABELS);
  const active = buckets[activeIndex];
  const position = (index) => ((index + 0.5) / buckets.length) * 100;

  const moveWithKeys = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActiveIndex((current) =>
      Math.min(buckets.length - 1, Math.max(0, (current ?? peakIndex) + step))
    );
  };

  return (
    <figure className="rider-trips-chart">
      <figcaption>
        <h3>Trips completed</h3>
        <span>Your finished trips, {UNIT[period] || "per month"}</span>
      </figcaption>
      {total === 0 ? (
        <p className="rider-trips-empty">
          No finished trips in this period yet. They will show here once you
          complete one.
        </p>
      ) : (
        <>
          <div
            aria-label={`Trips completed ${UNIT[period] || "per month"}: ${formatTrips(total)} in total, most in ${buckets[peakIndex].title} with ${highest}. Use the left and right arrow keys to read each bar.`}
            className="rider-trips-plot"
            onBlur={() => setActiveIndex(null)}
            onFocus={() => setActiveIndex((current) => current ?? peakIndex)}
            onKeyDown={moveWithKeys}
            onPointerLeave={() => setActiveIndex(null)}
            role="group"
            tabIndex={0}
          >
            {ticks.map((tick) => (
              <span
                aria-hidden="true"
                className="rider-trips-grid"
                key={tick}
                style={{ bottom: `${(tick / top) * 100}%` }}
              >
                <i>{tick}</i>
              </span>
            ))}
            <div className="rider-trips-bars">
              {buckets.map((bucket, index) => (
                <span
                  className={index === activeIndex ? "is-active" : undefined}
                  key={bucket.key}
                  onPointerDown={() => setActiveIndex(index)}
                  onPointerEnter={() => setActiveIndex(index)}
                >
                  <i style={{ height: `${(bucket.trips / top) * 100}%` }}>
                    {index === peakIndex && !active && <b>{bucket.trips}</b>}
                  </i>
                </span>
              ))}
            </div>
            {active && (
              <div
                className="rider-trips-tooltip"
                role="status"
                style={{
                  left: `clamp(70px, ${position(activeIndex)}%, calc(100% - 70px))`,
                  bottom: `calc(${(active.trips / top) * 100}% + 8px)`,
                }}
              >
                <strong>{formatTrips(active.trips)}</strong>
                <span>{active.title}</span>
                <span>Earned {formatNaira(active.earned)}</span>
              </div>
            )}
          </div>
          <div aria-hidden="true" className="rider-trips-labels">
            {buckets.map((bucket, index) =>
              index % labelEvery === 0 ? (
                <span key={bucket.key} style={{ left: `${position(index)}%` }}>
                  {bucket.label}
                </span>
              ) : null
            )}
          </div>
          <details className="rider-trips-table">
            <summary>View as a table</summary>
            <div>
              <table>
                <thead>
                  <tr>
                    <th scope="col">When</th>
                    <th scope="col">Trips</th>
                    <th scope="col">Earned</th>
                  </tr>
                </thead>
                <tbody>
                  {buckets.map((bucket) => (
                    <tr key={bucket.key}>
                      <th scope="row">{bucket.title}</th>
                      <td>{bucket.trips}</td>
                      <td>{formatNaira(bucket.earned)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </figure>
  );
}

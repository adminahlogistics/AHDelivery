"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import Arrow from "@/components/site/Arrow";

const audiences = [
  {
    id: "customer",
    tab: "For customers",
    title: "Make sending feel simple.",
    description:
      "Create your AH account, arrange a pickup, and let us take your parcel from here to there.",
    points: [
      ["Doorstep pickup", "From home, work, or your store"],
      ["Send or receive", "Choose either when you book"],
      ["Up to 20 deliveries", "All in a single order"],
      ["Delivery history", "Kept in your customer account"],
    ],
    action: { label: "Get your delivery moving", href: "/register" },
    image: "/images/parcels.webp",
    alt: "Two cardboard parcels ready to send",
  },
  {
    id: "rider",
    tab: "For riders",
    title: "Turn your route into opportunity.",
    description:
      "Join the team bringing parcels safely home, one delivery at a time.",
    points: [
      ["Deliveries assigned to you", "Accept them from your phone"],
      ["Go online when ready", "Switch your availability yourself"],
      ["Earnings in one place", "See your payments and performance"],
      ["Support when you need it", "Report an incident from your dashboard"],
    ],
    action: { label: "Ride with AH", href: "/rider-signup" },
    image: "/images/rider.webp",
    alt: "A delivery rider on a motorbike moving through city traffic at night",
  },
];

export default function AudienceTabs() {
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef([]);

  const moveSelection = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (selected + step + audiences.length) % audiences.length;
    setSelected(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <>
      <div
        aria-label="Customers and riders"
        className="site-tabs"
        data-reveal="rise"
        onKeyDown={moveSelection}
        role="tablist"
      >
        {audiences.map(({ id, tab }, index) => (
          <button
            aria-controls={`audience-${id}`}
            aria-selected={index === selected}
            id={`audience-tab-${id}`}
            key={id}
            onClick={() => setSelected(index)}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            role="tab"
            tabIndex={index === selected ? 0 : -1}
            type="button"
          >
            {tab}
          </button>
        ))}
      </div>

      {audiences.map((audience, index) => (
        <div
          aria-labelledby={`audience-tab-${audience.id}`}
          className="site-audience"
          hidden={index !== selected}
          id={`audience-${audience.id}`}
          key={audience.id}
          role="tabpanel"
        >
          <div>
            <h3>{audience.title}</h3>
            <p>{audience.description}</p>
            <ul className="site-points">
              {audience.points.map(([title, text]) => (
                <li key={title}>
                  <b>{title}</b>
                  {text}
                </li>
              ))}
            </ul>
            <Link className="site-button is-primary" href={audience.action.href}>
              {audience.action.label} <Arrow />
            </Link>
          </div>
          <div className="site-audience-photo">
            <Image
              alt={audience.alt}
              fill
              sizes="(min-width: 960px) 600px, 100vw"
              src={audience.image}
            />
          </div>
        </div>
      ))}
    </>
  );
}

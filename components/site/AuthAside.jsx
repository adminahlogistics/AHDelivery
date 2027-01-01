import {
  FaBoxOpen,
  FaClipboardList,
  FaMotorcycle,
  FaToggleOn,
  FaWallet,
} from "react-icons/fa";
import HelpCard from "@/components/site/HelpCard";
import { DELIVERY_FEE_NGN, MAX_DELIVERIES } from "@/config/pricing";

const content = {
  customer: {
    title: "Make sending feel simple.",
    text: "Arrange a pickup, and let us take your parcel from here to there.",
    points: [
      {
        icon: FaBoxOpen,
        title: `₦${DELIVERY_FEE_NGN.toLocaleString("en-NG")} per delivery`,
        text: "You see the total before you pay.",
      },
      {
        icon: FaClipboardList,
        title: `Up to ${MAX_DELIVERIES} deliveries in one order`,
        text: "One pickup, with a recipient for each drop-off.",
      },
      {
        icon: FaWallet,
        title: "Pay now or on delivery",
        text: "Each delivery can have its own payment choice.",
      },
    ],
  },
  rider: {
    title: "Turn your route into opportunity.",
    text: "Join the team bringing parcels safely home, one delivery at a time.",
    points: [
      {
        icon: FaMotorcycle,
        title: "Deliveries assigned to you",
        text: "Accept and complete them from your rider dashboard.",
      },
      {
        icon: FaToggleOn,
        title: "Go online when you’re ready",
        text: "Switch your availability on or off yourself.",
      },
      {
        icon: FaWallet,
        title: "See your earnings",
        text: "Check your payments and performance at any time.",
      },
    ],
  },
};

export default function AuthAside({ audience = "customer" }) {
  const { title, text, points } = content[audience];

  return (
    <aside className="auth-aside">
      <h2>{title}</h2>
      <p>{text}</p>
      <ul>
        {points.map(({ icon: Icon, title: pointTitle, text: pointText }) => (
          <li key={pointTitle}>
            <Icon aria-hidden="true" />
            <span>
              <b>{pointTitle}</b>
              {pointText}
            </span>
          </li>
        ))}
      </ul>
      <HelpCard text="Our team is happy to help." />
    </aside>
  );
}

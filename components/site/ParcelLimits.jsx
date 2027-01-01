import {
  FaBalanceScale,
  FaBan,
  FaRulerCombined,
  FaTag,
} from "react-icons/fa";

const limits = [
  { icon: FaRulerCombined, value: "60 × 40 × 30 cm", label: "Largest size" },
  { icon: FaBalanceScale, value: "15 kg", label: "Heaviest weight" },
  { icon: FaTag, value: "₦45,000", label: "Highest item value" },
  { icon: FaBan, value: "Not carried", label: "Restricted or dangerous items" },
];

export default function ParcelLimits() {
  return (
    <div className="site-limits" data-reveal="rise">
      <h3>Motorbike parcel requirements</h3>
      <ul>
        {limits.map(({ icon: Icon, value, label }) => (
          <li key={label}>
            <Icon aria-hidden="true" />
            <span>
              <b>{value}</b>
              {label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

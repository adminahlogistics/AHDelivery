import { FaBoxOpen, FaMapMarkerAlt } from "react-icons/fa";

const HUB = { x: 318, y: 292 };
const places = [
  { name: "Ikorodu", x: 498, y: 92, tone: "coral" },
  { name: "Ikeja", x: 236, y: 128 },
  { name: "Oshodi", x: 118, y: 232, tone: "coral" },
  { name: "Surulere", x: 130, y: 372 },
  { name: "Yaba", x: 452, y: 236 },
  { name: "V. Island", x: 262, y: 498 },
  { name: "Lekki", x: 430, y: 470, tone: "amber" },
  { name: "Ajah", x: 556, y: 408 },
];

const routes = places.map((place, index) => {
  const bend = index % 2 ? 34 : -34;
  const midX = (place.x + HUB.x) / 2 + bend;
  const midY = (place.y + HUB.y) / 2 - bend;
  return {
    ...place,
    path: `M${HUB.x} ${HUB.y} Q${midX} ${midY} ${place.x} ${place.y}`,
    duration: 3 + (index % 3) * 0.8,
    begin: index * 0.4,
  };
});

export default function HeroNetwork() {
  return (
    <div className="site-network" data-reveal="network">
      <svg
        aria-label="Map of AH Delivery routes reaching areas across Lagos"
        role="img"
        viewBox="0 0 640 590"
      >
        {routes.map(({ name, path, tone }) => (
          <g key={name}>
            <path className="site-route" d={path} />
            {tone && (
              <path
                className={`site-route-live is-${tone}`}
                d={path}
                pathLength="1"
              />
            )}
          </g>
        ))}
        {routes.map(({ name, path, tone, duration, begin }) => (
          <circle
            className={`site-route-dot${tone ? ` is-${tone}` : ""}`}
            key={name}
            r={tone ? 5.5 : 3.5}
          >
            <animateMotion
              begin={`-${begin}s`}
              dur={`${duration}s`}
              path={path}
              repeatCount="indefinite"
            />
          </circle>
        ))}
        {routes.map(({ name, x, y }) => {
          const onRight = x > HUB.x;
          return (
            <g className="site-place" key={name}>
              <circle cx={x} cy={y} r="7" />
              <text
                textAnchor={onRight ? "start" : "end"}
                x={x + (onRight ? 15 : -15)}
                y={y + 5}
              >
                {name}
              </text>
            </g>
          );
        })}
        <g className="site-hub">
          <circle className="site-hub-ring" cx={HUB.x} cy={HUB.y} r="22" />
          <circle
            className="site-hub-ring is-late"
            cx={HUB.x}
            cy={HUB.y}
            r="22"
          />
          <circle className="site-hub-core" cx={HUB.x} cy={HUB.y} r="35" />
          <text textAnchor="middle" x={HUB.x} y={HUB.y + 8}>
            AH
          </text>
        </g>
      </svg>

      <div className="site-chip is-first">
        <i>
          <FaMapMarkerAlt aria-hidden="true" />
        </i>
        <span>
          <b>Door to door</b>
          Right where it belongs
        </span>
      </div>
      <div className="site-chip is-second">
        <i>
          <FaBoxOpen aria-hidden="true" />
        </i>
        <span>
          <b>Ready when you are</b>
          We’ll take it from here
        </span>
      </div>
    </div>
  );
}

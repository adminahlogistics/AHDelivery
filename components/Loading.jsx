import { FaMotorcycle, FaShippingFast } from "react-icons/fa";

export default function Loading() {
  return (
    <main className="rider-loader" role="status" aria-live="polite">
      <div className="rider-loader-card">
        <div className="rider-loader-brand">
          <span>
            <FaShippingFast aria-hidden="true" />
          </span>
          <strong>AH DELIVERY</strong>
        </div>
        <div className="rider-loader-route" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <h1>We&apos;re getting things moving</h1>
        <p>Your riders are on the way.</p>
        <span className="rider-loader-sr-only">Loading page</span>
      </div>

      <div className="rider-loader-road" aria-hidden="true">
        <span className="rider-loader-bike rider-loader-bike-lead">
          <FaMotorcycle />
        </span>
        <span className="rider-loader-bike rider-loader-bike-middle">
          <FaMotorcycle />
        </span>
        <span className="rider-loader-bike rider-loader-bike-last">
          <FaMotorcycle />
        </span>
      </div>
    </main>
  );
}

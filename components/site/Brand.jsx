import Link from "next/link";
import { FaShippingFast } from "react-icons/fa";

export default function Brand() {
  return (
    <Link className="site-brand" href="/" aria-label="AH Delivery home">
      <span className="site-brand-mark">
        <FaShippingFast aria-hidden="true" />
      </span>
      <span>AH Delivery</span>
    </Link>
  );
}

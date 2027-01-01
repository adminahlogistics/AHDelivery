import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import Brand from "@/components/site/Brand";
import { whatsAppLink } from "@/config/contact";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="site-footer-top">
          <div>
            <Brand />
            <p>Moving what matters, with a little more care.</p>
          </div>
          <div>
            <h2>Explore</h2>
            <Link href="/">Home</Link>
            <Link href="/about">About AH Delivery</Link>
            <Link href="/#services">Services</Link>
            <Link href="/#faq">FAQs</Link>
          </div>
          <div>
            <h2>Join AH</h2>
            <Link href="/#booking">Book a delivery</Link>
            <Link href="/rider-signup">Ride with AH</Link>
            <Link href="/admin">Back office</Link>
          </div>
          <div>
            <h2>Contact</h2>
            <a href={whatsAppLink()} rel="noopener noreferrer" target="_blank">
              <FaWhatsapp aria-hidden="true" /> Chat with us on WhatsApp
            </a>
          </div>
        </div>
        <p className="site-footer-bottom">
          © AH Delivery. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

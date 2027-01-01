import Image from "next/image";
import Link from "next/link";
import { FaBoxOpen, FaMapMarkerAlt, FaShippingFast } from "react-icons/fa";
import Footer from "@/components/Footer";
import LandingHeader from "@/components/LandingHeader";
import Arrow from "@/components/site/Arrow";
import Headline from "@/components/site/Headline";
import HelpCard from "@/components/site/HelpCard";
import ParcelLimits from "@/components/site/ParcelLimits";
import SiteMotion from "@/components/site/SiteMotion";

const values = [
  {
    icon: FaShippingFast,
    title: "Dependable delivery",
    description:
      "We help people and businesses move parcels from pickup to drop-off with care.",
  },
  {
    icon: FaMapMarkerAlt,
    title: "Convenient pickup",
    description:
      "Arrange a collection from a home, office, or another suitable address.",
  },
  {
    icon: FaBoxOpen,
    title: "Thoughtful handling",
    description:
      "Clear parcel details and contact information help our team handle each request.",
  },
];

export default function AboutPage() {
  return (
    <div className="site">
      <SiteMotion />
      <LandingHeader />
      <main>
        <section className="site-page-hero">
          <div className="site-container">
            <div>
              <p className="site-eyebrow">About AH Delivery</p>
              <Headline
                as="h1"
                highlight="feel simple."
                text="Making everyday parcel delivery"
            />
              <p className="site-lead" data-reveal="rise">
                AH Parcel Delivery helps individuals and businesses arrange parcel
                pickups and deliveries, with a focus on clear details and helpful
                service.
              </p>
              <Link className="site-button is-primary site-after" href="/#booking">
                Arrange a delivery <Arrow />
              </Link>
            </div>
            <div className="site-photo">
              <Image
                alt="Courier handing over a parcel"
                fill
                priority
                sizes="(min-width: 960px) 640px, 100vw"
                src="/images/handover.webp"
              />
              <p>Moving what matters, with a little more care.</p>
            </div>
          </div>
        </section>
        <section className="site-band">
          <div className="site-container">
            <ul className="site-steps">
              {values.map(({ icon: Icon, title, description }, index) => (
                <li
                  data-reveal="pop"
                  key={title}
                  style={{ "--delay": `${index * 110}ms` }}
                >
                  <div>
                    <span className="site-step-icon">
                      <Icon aria-hidden="true" />
                    </span>
                  </div>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="site-about-more">
              <ParcelLimits />
              <HelpCard />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

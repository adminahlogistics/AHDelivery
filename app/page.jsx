import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import {
  FaBoxOpen,
  FaCheck,
  FaGlobeAfrica,
  FaHeadset,
  FaMapMarkerAlt,
  FaShieldAlt,
  FaShippingFast,
  FaStore,
} from "react-icons/fa";
import BookDeliveryDialog from "@/components/BookDeliveryDialog";
import Footer from "@/components/Footer";
import LandingHeader from "@/components/LandingHeader";
import Arrow from "@/components/site/Arrow";
import AudienceTabs from "@/components/site/AudienceTabs";
import Headline from "@/components/site/Headline";
import HelpCard from "@/components/site/HelpCard";
import HeroNetwork from "@/components/site/HeroNetwork";
import OrderLookup from "@/components/site/OrderLookup";
import ParcelLimits from "@/components/site/ParcelLimits";
import PriceEstimate from "@/components/site/PriceEstimate";
import SiteMotion from "@/components/site/SiteMotion";
import { DELIVERY_FEE_NGN, MAX_DELIVERIES } from "@/config/pricing";

const fee = `₦${DELIVERY_FEE_NGN.toLocaleString("en-NG")}`;

const facts = [
  { value: fee, label: "For each delivery" },
  { value: `Up to ${MAX_DELIVERIES}`, label: "Deliveries in one order" },
  { value: "Pay now", label: "Or let the recipient pay on delivery" },
  { value: "Lagos", label: "Where we collect and deliver" },
];

const bookingSteps = [
  {
    title: "Your details and pickup",
    description:
      "Add your contact details and where the rider should collect the parcel.",
  },
  {
    title: "Who are we delivering to?",
    description:
      "Add the recipient, their address, the parcel type and who will pay.",
  },
  {
    title: "Review your order",
    description:
      "Check everything and see the total. Then pay, or leave it to the recipient.",
  },
];

const services = [
  {
    icon: FaBoxOpen,
    title: "Parcel delivery",
    description:
      "From important documents to thoughtful gifts, we get your parcels where they need to be.",
  },
  {
    icon: FaShippingFast,
    title: "Express courier",
    description:
      "When timing matters, book a faster collection and delivery with our courier team.",
    featured: true,
  },
  {
    icon: FaStore,
    title: "Business delivery",
    description:
      "Dependable fulfilment for growing businesses, online shops, and busy teams.",
  },
  {
    icon: FaGlobeAfrica,
    title: "Long-distance shipping",
    description:
      "Send beyond your neighbourhood with a team that keeps every handoff in view.",
  },
  {
    icon: FaMapMarkerAlt,
    title: "Doorstep pickup",
    description:
      "Skip the extra trip. Arrange a convenient pickup from home, work, or your store.",
  },
  {
    icon: FaShieldAlt,
    title: "Careful handling",
    description:
      "Thoughtful handling and clear updates help every delivery feel a little easier.",
  },
];

const benefits = [
  {
    icon: FaShippingFast,
    title: "Made for real life",
    description:
      "Flexible delivery options that fit the way people and businesses actually move.",
  },
  {
    icon: FaMapMarkerAlt,
    title: "Know what’s happening",
    description:
      "Helpful updates make it easier to follow a delivery from pickup to drop-off.",
  },
  {
    icon: FaHeadset,
    title: "People who can help",
    description:
      "Our team is here to make the delivery process feel straightforward and personal.",
  },
];

const faqs = [
  {
    question: "How do I arrange a delivery?",
    answer:
      "Use the Book a delivery form to share your pickup, recipient, and parcel details. Our team will take it from there.",
  },
  {
    question: "How much does a delivery cost?",
    answer: `Each delivery is ${fee}. You see the total before you pay, and the payment provider may add a small processing fee to online payments.`,
  },
  {
    question: "Can the recipient pay?",
    answer:
      "Yes. Each delivery can have its own payment choice: you pay now, or the recipient pays on delivery.",
  },
  {
    question: "Can I send a parcel from my home or office?",
    answer:
      "Yes. Ask our team about arranging a pickup from your preferred location.",
  },
  {
    question: "How can I check on my delivery?",
    answer:
      "Our team can provide updates and help you follow your parcel while it is on its way.",
  },
  {
    question: "Do you work with businesses?",
    answer:
      "We support businesses with delivery needs, from individual orders to ongoing dispatch. Contact us to discuss what works for your team.",
  },
];

export default async function Home() {
  const cookieStore = await cookies();
  const isSignedIn = Boolean(
    cookieStore.get("ah_access_token")?.value &&
      cookieStore.get("ah_user_profile")?.value
  );

  return (
    <div className="site">
      <SiteMotion />
      <LandingHeader />
      <main>
        <section className="site-hero">
          <div className="site-container">
            <div>
              <p className="site-eyebrow">Delivery that moves with you</p>
              <Headline
                as="h1"
                highlight="We’ll take it from here."
                text="Send it our way."
              />
              <p className="site-lead" data-reveal="rise">
                From a parcel across town to regular business deliveries, book a
                pickup and let our team handle the handoff.
              </p>
              <div className="site-actions" data-reveal="rise" id="booking">
                <BookDeliveryDialog />
                {!isSignedIn && (
                  <Link
                    className="site-button is-outline site-account-button"
                    href="/register"
                  >
                    <span>
                      Create an account
                      <small>to see all your deliveries</small>
                    </span>
                  </Link>
                )}
              </div>
              <div className="site-track" data-reveal="rise" id="track">
                <h2>
                  <FaMapMarkerAlt aria-hidden="true" /> Check on my delivery
                </h2>
                <OrderLookup />
              </div>
              <p className="site-assurance" data-reveal="rise">
                <FaCheck aria-hidden="true" /> Care from pickup to delivery
              </p>
            </div>
            <HeroNetwork />
          </div>
          <dl className="site-container site-facts">
            {facts.map(({ value, label }) => (
              <div key={label}>
                <dt>{value}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="site-band is-paper" id="services">
          <div className="site-container">
            <div className="site-heading is-split">
              <div>
                <p className="site-eyebrow">What we do</p>
                <Headline highlight="get there." text="A better way to" />
              </div>
              <p data-reveal="rise">
                Good service starts with the right delivery. Find the one that
                fits yours.
              </p>
            </div>
            <div className="site-services">
              {services.map(
                ({ icon: Icon, title, description, featured }, index) => (
                  <Link
                    className={featured ? "is-featured" : undefined}
                    data-reveal="pop"
                    href="/#booking"
                    key={title}
                    style={{ "--delay": `${(index % 3) * 80}ms` }}
                  >
                    <span className="site-service-icon">
                      <Icon aria-hidden="true" />
                    </span>
                    <Arrow />
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </Link>
                )
              )}
            </div>
          </div>
        </section>

        <section className="site-price" id="price">
          <div className="site-container">
            <div>
              <p className="site-eyebrow">Book a delivery</p>
              <Headline text="Who will pay the delivery fee?" />
              <p className="site-copy" data-reveal="rise">
                Add one recipient for each drop-off. Each delivery can have its
                own payment choice.
              </p>
              <ParcelLimits />
            </div>
            <PriceEstimate />
          </div>
          <ol className="site-container site-booking-steps">
            {bookingSteps.map(({ title, description }, index) => (
              <li data-reveal="rise" key={title}>
                <span aria-hidden="true">{index + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="site-band is-dark" id="join-ah">
          <div className="site-container">
            <div className="site-heading is-split">
              <div>
                <p className="site-eyebrow">Your next move</p>
                <Headline
                  highlight="Or ride with the team."
                  text="Send a parcel."
                />
              </div>
              <p data-reveal="rise">
                Whether you’re sending something important or ready to earn on
                the road, there’s a place for you at AH.
              </p>
            </div>
            <AudienceTabs />
          </div>
        </section>

        <section className="site-band">
          <div className="site-container">
            <div className="site-heading is-split">
              <div>
                <p className="site-eyebrow">A closer look</p>
                <Headline highlight="has a story." text="Every parcel" />
              </div>
              <p data-reveal="rise">
                A little care goes a long way. Here’s a glimpse of the people
                and moments behind every delivery.
              </p>
            </div>
            <div className="site-gallery">
              <div className="site-photo" data-reveal="photo">
                <Image
                  alt="Courier handing over a parcel"
                  fill
                  sizes="(min-width: 960px) 760px, 100vw"
                  src="/images/handover.webp"
                />
                <p>Care from pickup to delivery</p>
              </div>
              <div className="site-photo" data-reveal="photo">
                <Image
                  alt="Packages ready for delivery"
                  fill
                  sizes="(min-width: 960px) 480px, 100vw"
                  src="/images/business.webp"
                />
                <p>Business delivery</p>
              </div>
              <div className="site-photo" data-reveal="photo">
                <Image
                  alt="A delivery rider on a motorbike in city traffic"
                  fill
                  sizes="(min-width: 960px) 420px, 100vw"
                  src="/images/rider.webp"
                />
                <p>Express courier</p>
              </div>
            </div>
          </div>
        </section>

        <section className="site-band is-peach" id="about">
          <div className="site-container">
            <div className="site-heading is-split">
              <div>
                <p className="site-eyebrow">The AH difference</p>
                <Headline
                  highlight="and everything around it."
                  text="Here for the handoff,"
                />
              </div>
              <p data-reveal="rise">
                Great delivery is about more than getting from A to B. It’s
                about trust, clear communication, and knowing someone’s taking
                care of it.
              </p>
            </div>
            <ol className="site-steps">
              {benefits.map(({ icon: Icon, title, description }, index) => (
                <li
                  data-reveal="pop"
                  key={title}
                  style={{ "--delay": `${index * 110}ms` }}
                >
                  <div>
                    <span className="site-step-number">0{index + 1}</span>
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
            </ol>
            <a className="site-button is-ink site-after" href="#join-ah">
              Find your place at AH <Arrow />
            </a>
          </div>
        </section>

        <section className="site-band" id="faq">
          <div className="site-container site-columns">
            <div>
              <p className="site-eyebrow">Good to know</p>
              <Headline
                highlight="wondering."
                text="A few things you might be"
              />
              <p className="site-copy" data-reveal="rise">
                Can’t find what you’re looking for? Our team is happy to help.
              </p>
              <HelpCard />
            </div>
            <div className="site-faq" data-reveal="rise">
              {faqs.map(({ question, answer }, index) => (
                <details key={question} open={index === 0}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="site-contact" id="contact">
          <div className="site-container">
            <div>
              <p className="site-eyebrow">Your next delivery starts here</p>
              <Headline text="Let’s get it moving." />
              <p>Tell us what you need delivered. We’ll help with the rest.</p>
              <Link className="site-button is-ink" href="/#booking">
                Arrange a pickup <Arrow />
              </Link>
            </div>
            <div className="site-contact-lookup">
              <h3>Check on my delivery</h3>
              <OrderLookup />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

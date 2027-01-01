import { FaWhatsapp } from "react-icons/fa";
import { whatsAppLink } from "@/config/contact";

export default function HelpCard({
  title = "Chat with us on WhatsApp",
  text = "Our team is here to make the delivery process feel straightforward and personal.",
  message = "Hi AH Logistics! I'm from the website and I need assistance with ",
}) {
  return (
    <a
      className="site-help"
      href={whatsAppLink(message)}
      rel="noopener noreferrer"
      target="_blank"
    >
      <FaWhatsapp aria-hidden="true" />
      <span>
        <b>{title}</b>
        {text}
      </span>
    </a>
  );
}

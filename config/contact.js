export const WHATSAPP_NUMBER = "2348074602167";

export function whatsAppLink(message = "") {
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${WHATSAPP_NUMBER}${query}`;
}

// Site settings the owner fills in by hand (no build step: plain values).
export const BOOKING = {
  // WhatsApp Business number for the "Book the real tour" button (src/ui/bookButton.js): international format, digits only, no "+" (for example '34600123456').
  // Only a business number, never a private one. Empty = there is no such button anywhere in the game.
  whatsapp: '',
  // who drives the real tour: the name of the company and its tax number, for the line under the button (the game only shows the tour and passes the guest on).
  // Empty = no line; the owner gives them together with the number
  company: '', nif: '',
  // the message the player's WhatsApp opens with, by language; "Crazy Tuk" in it tells the company where the guest comes from
  text: {
    uk: 'Хочу справжній тур після гри Crazy Tuk',
    en: 'I want the real tour after playing Crazy Tuk',
    es: 'Quiero el tour real después de jugar a Crazy Tuk',
    de: 'Ich habe Crazy Tuk gespielt und möchte die echte Tour machen',
  },
};
// the link for the button, or null while the number is not set
export function bookingLink(lang = 'en') {
  const n = String(BOOKING.whatsapp || '').replace(/\D/g, '');
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(BOOKING.text[lang] || BOOKING.text.en)}`;
}

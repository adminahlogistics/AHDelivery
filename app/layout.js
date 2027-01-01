import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import "./site.css";

const body = Inter({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-inter",
});

const display = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-space-grotesk",
});

export const metadata = {
  title: "AH Parcel Delivery",
  description: "Parcel delivery platform",
};

export default function RootLayout({ children }) {
  return (
    <html
      className={`${body.variable} ${display.variable}`}
      data-scroll-behavior="smooth"
      lang="en"
    >
      <body>{children}</body>
    </html>
  );
}

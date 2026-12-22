import { Public_Sans, Source_Serif_4 } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { StoreProvider } from "@/lib/store";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata = {
  title: {
    default: "NassPass — Visitor Access Management",
    template: "%s · NassPass",
  },
  description:
    "Visitor registration, verification and access control for the National Assembly Complex, Abuja.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en-NG"
      className={`${publicSans.variable} ${sourceSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-canvas text-ink">
        <StoreProvider>
          <ToastProvider>{children}</ToastProvider>
        </StoreProvider>
        <Analytics />
      </body>
    </html>
  );
}

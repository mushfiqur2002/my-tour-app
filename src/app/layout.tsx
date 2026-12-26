import type { Metadata } from "next";
import { Urbanist } from "next/font/google";
import "../globals.css";
import Footer from "../components/Footer";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-urbanist",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tour App",
  description: "Bookings, agencies, drivers, and hotels",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={urbanist.variable}>
      <body className="min-h-screen flex flex-col bg-[#f9faf7] text-gray-900" cz-shortcut-listen="true">
        <div className="flex-1 pt-20">{children}</div>
        <Footer />
      </body>
    </html >
  );
}

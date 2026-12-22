import type { Metadata } from "next";
import { Alfa_Slab_One, Atkinson_Hyperlegible_Next, Cutive_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Machine } from "@/components/brand/Machine";

// Thin typewriter letters, like the logo's "R o i c".
const cutiveMono = Cutive_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

// Heavy slab letters, like the logo's "B t".
const alfaSlab = Alfa_Slab_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-heavy",
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Robotics Club IIT Jodhpur",
  description:
    "Official website of the Robotics Club, IIT Jodhpur. Exploring the frontiers of autonomous and intelligent systems for a better world",
  keywords: [
    "IIT Jodhpur",
    "IITJ",
    "Robotics Club",
    "Robotics Society",
    "ROS",
    "Computer Vision",
    "Autonomous Systems",
    "India",
    "College Club",
  ],
  openGraph: {
    title: "Robotics Club IIT Jodhpur",
    description:
      "Official website of the Robotics Club, IIT Jodhpur. Exploring the frontiers of autonomous and intelligent systems for a better world",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${atkinson.variable} ${cutiveMono.variable} ${alfaSlab.variable}`}>
      <body className="relative min-h-screen antialiased">
        <Machine />
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}

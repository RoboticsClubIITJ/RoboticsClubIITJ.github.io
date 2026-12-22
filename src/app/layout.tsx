import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { CircuitVideo } from "@/components/brand/CircuitVideo";
import { LiveCircuit } from "@/components/brand/LiveCircuit";
import { MotionPreference } from "@/components/brand/MotionPreference";
import { Footer } from "@/components/Footer";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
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
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} antialiased min-h-screen bg-background text-foreground relative`}>
        <CircuitVideo />
        <LiveCircuit />

        {/* Content wrapper */}
        <div className="relative min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1"><MotionPreference>{children}</MotionPreference></main>
          <Footer />
        </div>
      </body>
    </html>
  );
}

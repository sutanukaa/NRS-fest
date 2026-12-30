import type { Metadata } from "next";
import { Unbounded, Plus_Jakarta_Sans, Caveat } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/ui/motion-provider";
import { CustomCursor } from "@/components/ui/custom-cursor";

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ECSTASY '26 — NRSMCH Kolkata",
  description:
    "ECSTASY 2K26 — Echoes of Euphoria, Nil Ratan Sircar Medical College & Hospital, Kolkata.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${unbounded.variable} ${plusJakarta.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-void text-chrome selection:bg-lime selection:text-void">
        <MotionProvider>
          <CustomCursor />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}

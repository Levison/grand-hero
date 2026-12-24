import type { Metadata, Viewport } from "next";
import { Source_Serif_4 } from "next/font/google";
import { publicPath } from "@/lib/public-path";
import "./globals.css";

/** Phonetic glosses only. The game's bitmap fonts have no schwa. */
const body = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Nessie",
  description:
    "A hero screen in the manner of Heroes of Might and Magic III, for a seaman and a father of three.",
};

export const viewport: Viewport = {
  themeColor: "#14110d",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} h-full`}>
      <head>
        <link rel="stylesheet" href={publicPath("/fonts/homm/faces.css")} />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}

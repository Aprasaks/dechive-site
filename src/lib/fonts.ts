import { Gelasio } from "next/font/google";

// Georgia comes with macOS, iOS and Windows. Gelasio has the same letter widths
// and is only downloaded where Georgia is missing (mostly Android).
export const editorial = Gelasio({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
  preload: false,
});

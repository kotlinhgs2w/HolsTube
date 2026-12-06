import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { SplashScreen } from "@/components/splash/SplashScreen";

export const metadata: Metadata = {
  title: "HolsTube — Watch what moves you",
  description: "A new home for videos, creators and communities.",
  applicationName: "HolsTube",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/branding/holstube-mark.svg", apple: "/branding/holstube-mark.svg" }
};
export const viewport: Viewport = { themeColor: "#08060F", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body><Providers><SplashScreen />{children}</Providers></body></html>;
}

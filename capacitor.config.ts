import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig = {
  appId: "com.holstube.app",
  appName: "HolsTube",
  webDir: "capacitor-web",
  server: {
    // Set HOLSTUBE_SERVER_URL for a hosted Next.js deployment. Next.js server
    // features cannot run from a static Capacitor asset directory.
    ...(process.env.HOLSTUBE_SERVER_URL ? { url: process.env.HOLSTUBE_SERVER_URL, cleartext: false } : {})
  }
};
export default config;

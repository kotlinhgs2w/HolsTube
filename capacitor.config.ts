import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig = {
  appId: "com.holstube.app",
  appName: "HolsTube",
  plugins: { SplashScreen: { launchShowDuration: 1000, backgroundColor: "#08060F", showSpinner: false, androidScaleType: "CENTER_CROP" }, StatusBar: { style: "DARK", backgroundColor: "#08060F" } },
  webDir: "capacitor-web",
  server: {
    // Set HOLSTUBE_SERVER_URL for a hosted Next.js deployment. Next.js server
    // features cannot run from a static Capacitor asset directory.
    ...(process.env.HOLSTUBE_SERVER_URL ? { url: process.env.HOLSTUBE_SERVER_URL, cleartext: false } : {})
  }
};
export default config;

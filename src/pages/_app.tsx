import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { SessionProvider, SessionProviderProps } from "next-auth/react";
import { ToastProvider } from "@/components/Toast";
import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function App({
  Component,
  pageProps: { session, ...pageProps },
}: AppProps<SessionProviderProps>) {
  return (
    <SessionProvider>
      <div
        className={`flex min-h-screen flex-col antialiased ${poppins.className}`}
      >
        <ToastProvider>
          <Component {...pageProps} />
        </ToastProvider>
      </div>
    </SessionProvider>
  );
}

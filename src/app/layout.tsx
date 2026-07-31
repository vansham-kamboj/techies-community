import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import { Providers } from "@/components/providers";
import { AppNav } from "@/components/nav/app-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Techies Community",
  description:
    "An autonomous engineering ecosystem for builders who forge their own paths.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased dark`} suppressHydrationWarning>
      <head>
        {/* saves a dns + tls round trip before the first video byte */}
        <link rel="preconnect" href="https://stream.mux.com" crossOrigin="" />
        <link
          rel="preconnect"
          href="https://d8j0ntlcm91z4.cloudfront.net"
          crossOrigin=""
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Providers>
          <AppNav />
          {children}
        </Providers>
      </body>
    </html>
  );
}

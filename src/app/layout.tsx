import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import Navigation from "@/components/Navigation";
import CategoryMenu from "@/components/CategoryMenu";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MV Ecommerce - Multi-Vendor Marketplace",
  description: "A comprehensive multi-vendor ecommerce platform with seller management and admin controls",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <div className="min-h-screen bg-gray-50">
            <Navigation />
            <CategoryMenu />
            <main>{children}</main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next"
import { Geist } from "next/font/google"
import "./globals.css"
import { Nav } from "@/components/layout/Nav"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" })

export const metadata: Metadata = {
  title: "Career Command Center",
  description: "Ryan's personal job search platform",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full bg-neutral-950 text-neutral-100 flex flex-col">
        <Nav />
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">{children}</main>
      </body>
    </html>
  )
}

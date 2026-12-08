import type { Metadata } from "next"
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import "./globals.css"

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-sans",
})

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
})

export const metadata: Metadata = {
  title: "Ledger",
  description: "Sample invoice ledger for a finance operator.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${mono.variable} bg-background text-foreground antialiased`}>
        <TooltipProvider>
          <SidebarProvider>
            <AppSidebar />
            <div className="flex min-h-svh min-w-0 flex-1 flex-col">
              <div className="flex items-center border-b border-border px-3 py-2 md:hidden">
                <SidebarTrigger />
                <span className="px-2 text-sm font-medium">Ledger</span>
              </div>
              <p className="border-b border-border px-6 py-1.5 text-xs text-muted-foreground">Sample data. Nothing here is a live record.</p>
              {children}
            </div>
          </SidebarProvider>
        </TooltipProvider>
      </body>
    </html>
  )
}

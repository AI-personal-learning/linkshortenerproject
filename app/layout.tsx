import type { Metadata } from 'next'
import { ClerkProvider, Show, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import { Link2 } from 'lucide-react'
import { Geist, Geist_Mono } from 'next/font/google'
import { Suspense } from 'react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ThemeProvider } from '@/components/theme-provider'
import { ThemeToggle } from '@/components/theme-toggle'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Link Shortener – Short links, real insight',
  description:
    'Create short, memorable links in seconds and manage them all from one simple dashboard.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <header className="flex h-16 items-center justify-between px-6">
              <div className="flex items-center gap-2 font-semibold">
                <Link2 />
                Link Shortener
              </div>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <Suspense>
                  <Show when="signed-out">
                    <SignInButton mode="modal">
                      <Button variant="ghost">Sign in</Button>
                    </SignInButton>
                    <SignUpButton mode="modal">
                      <Button>Sign up</Button>
                    </SignUpButton>
                  </Show>
                  <Show when="signed-in">
                    <UserButton />
                  </Show>
                </Suspense>
              </div>
            </header>
            <Separator />
            {children}
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  )
}

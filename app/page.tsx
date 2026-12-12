import { Show, SignUpButton } from '@clerk/nextjs'
import { BarChart3, ShieldCheck, Zap, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

const features: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: Zap,
    title: 'Instant short links',
    description:
      'Paste a long URL and get a short, shareable link in one click. No setup, no fuss.',
  },
  {
    icon: BarChart3,
    title: 'Everything in one place',
    description:
      'Keep all of your links organised in a single dashboard, ready to copy, edit, or remove.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by default',
    description:
      'Your links belong to your account. Secure sign-in means only you can manage them.',
  },
]

const steps = [
  { title: 'Sign up', description: 'Create a free account in seconds.' },
  { title: 'Paste your URL', description: 'Drop in any long link you want to share.' },
  { title: 'Share it', description: 'Copy your new short link and send it anywhere.' },
]

function GetStartedButton({
  size,
  showSignedInActions,
}: {
  size?: 'default' | 'lg'
  showSignedInActions?: boolean
}) {
  return (
    <Suspense>
      {showSignedInActions && (
        <Show when="signed-in">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button size={size} nativeButton={false} render={<Link href="/dashboard" />}>
              Go to dashboard
            </Button>
            <Button
              variant="outline"
              size={size}
              nativeButton={false}
              render={<Link href="/#how-it-works" />}
            >
              See how it works
            </Button>
          </div>
        </Show>
      )}
      <Show when="signed-out">
        <SignUpButton mode="modal">
          <Button size={size}>Get started for free</Button>
        </SignUpButton>
      </Show>
    </Suspense>
  )
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <main className="flex flex-1 flex-col">
        <section className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6 px-6 py-24 text-center">
          <Badge variant="secondary">Free to use</Badge>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
            Short links, made simple
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Turn long, unwieldy URLs into short links that are easy to share,
            and manage them all from one clean dashboard.
          </p>
          <GetStartedButton size="lg" showSignedInActions />
        </section>

        <Separator />

        <section className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-20">
          <div className="flex flex-col items-center gap-2 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">
              Everything you need
            </h2>
            <p className="text-muted-foreground">
              A focused toolkit for creating and managing links.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <Card key={title}>
                <CardHeader>
                  <Icon />
                  <CardTitle>{title}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        <Separator />

        <section id="how-it-works" className="mx-auto flex w-full max-w-5xl scroll-mt-4 flex-col gap-10 px-6 py-20">
          <h2 className="text-center text-3xl font-semibold tracking-tight">
            How it works
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map(({ title, description }, index) => (
              <Card key={title}>
                <CardHeader>
                  <Badge variant="outline">Step {index + 1}</Badge>
                  <CardTitle>{title}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        <Separator />

        <section className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-6 py-20 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Ready to shorten your first link?
          </h2>
          <p className="text-muted-foreground">
            Join now and start sharing cleaner links today.
          </p>
          <GetStartedButton />
        </section>
      </main>

      <Separator />
      <footer className="px-6 py-6 text-center text-sm text-muted-foreground">
        Link Shortener
      </footer>
    </div>
  )
}

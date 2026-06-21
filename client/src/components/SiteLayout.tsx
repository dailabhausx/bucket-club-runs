import { Wordmark } from "@/components/Wordmark";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ASSETS, NAV_LINKS } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { Menu } from "lucide-react";
import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";

function NavItem({ href, label, onClick }: { href: string; label: string; onClick?: () => void }) {
  const [location] = useLocation();
  const active = location === href;
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "font-display text-sm uppercase tracking-widest transition-colors",
        active ? "text-gold" : "text-foreground/70 hover:text-foreground",
      )}
    >
      {label}
    </Link>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
      {/* Mo Buckets watermark */}
      <div
        aria-hidden
        className="pointer-events-none fixed bottom-0 right-0 z-0 opacity-[0.05] select-none"
        style={{
          width: "min(46vw, 620px)",
          backgroundImage: `url(${ASSETS.moBuckets})`,
          backgroundSize: "contain",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "bottom right",
          aspectRatio: "1 / 1",
          filter: "grayscale(1)",
        }}
      />
      <div aria-hidden className="grain pointer-events-none fixed inset-0 z-0 opacity-60" />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="container flex h-20 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <img src={ASSETS.monogram} alt="BC" className="h-9 w-9 object-contain" />
            <Wordmark size="md" />
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map(l => (
              <NavItem key={l.href} {...l} />
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <Link href="/schedule">
              <Button variant="outline" className="border-border bg-transparent hover:bg-accent font-display uppercase tracking-wider text-xs">
                Drop-In
              </Button>
            </Link>
            <Link href="/schedule">
              <Button className="bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider text-xs">
                Join the Club
              </Button>
            </Link>
          </div>

          {/* Mobile */}
          <div className="lg:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="bg-transparent border-border">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-background border-border w-72">
                <div className="flex flex-col gap-6 mt-10">
                  {NAV_LINKS.map(l => (
                    <NavItem key={l.href} {...l} onClick={() => setOpen(false)} />
                  ))}
                  <div className="flex flex-col gap-3 pt-4 border-t border-border">
                    <Link href="/schedule" onClick={() => setOpen(false)}>
                      <Button variant="outline" className="w-full bg-transparent border-border font-display uppercase tracking-wider text-xs">
                        Drop-In
                      </Button>
                    </Link>
                    <Link href="/schedule" onClick={() => setOpen(false)}>
                      <Button className="w-full bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider text-xs">
                        Join the Club
                      </Button>
                    </Link>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
        <div className="accent-rule h-px w-full opacity-60" />
      </header>

      {/* Main */}
      <main className="relative z-10 flex-1">{children}</main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/60 bg-background/90 backdrop-blur">
        <div className="container py-12 grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Wordmark size="md" className="mb-4" />
            <p className="text-sm text-muted-foreground max-w-xs">
              the game answers. King of the Hill open runs at The Alumni Center — Lexington, KY.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-display uppercase tracking-widest text-xs text-gold mb-1">Play</p>
            {NAV_LINKS.slice(0, 4).map(l => (
              <Link key={l.href} href={l.href} className="text-sm text-muted-foreground hover:text-foreground">
                {l.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-display uppercase tracking-widest text-xs text-gold mb-1">Club</p>
            {NAV_LINKS.slice(4).map(l => (
              <Link key={l.href} href={l.href} className="text-sm text-muted-foreground hover:text-foreground">
                {l.label}
              </Link>
            ))}
            <Link href="/verify" className="text-sm text-muted-foreground hover:text-foreground">
              Staff Verify
            </Link>
          </div>
        </div>
        <div className="border-t border-border/40">
          <div className="container py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>© {new Date().getFullYear()} Bucket Club Runs. All rights reserved.</span>
            <span className="font-display uppercase tracking-widest text-gold/80">the game answers</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

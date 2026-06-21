import { Eyebrow, SectionHeading } from "@/components/bcr-ui";
import { SiteLayout } from "@/components/SiteLayout";
import { Wordmark } from "@/components/Wordmark";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ASSETS } from "@/lib/brand";
import { trpc } from "@/lib/trpc";
import { PRICING, RUN } from "@shared/bcr";
import { ArrowRight, Crown, Flame, Swords, Ticket, Timer, Users } from "lucide-react";
import { Link } from "wouter";

const VALUE_CARDS = [
  {
    icon: Swords,
    accent: "var(--bcr-blue)",
    title: "King of the Hill",
    body: "Winners stay on. Losers rotate off. Two courts running at once. No subs, no excuses — the game answers.",
  },
  {
    icon: Crown,
    accent: "var(--bcr-gold)",
    title: "The Belt",
    body: "W-L tracked every night, per team and per player. Top of the board each month takes the Belt and the recognition.",
  },
  {
    icon: Flame,
    accent: "var(--bcr-orange)",
    title: "Adult Hoops, Elevated",
    body: "20+ only. A premium room, real competition, and a club that treats run night like an event — not a pickup game.",
  },
];

export default function Home() {
  const { data: runs } = trpc.runs.list.useQuery();
  const nextRun = runs?.[0];

  return (
    <SiteLayout>
      {/* HERO */}
      <section className="relative">
        <div className="absolute inset-0 z-0">
          <img src={ASSETS.heroCourt} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/55" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-transparent to-transparent" />
        </div>

        <div className="container relative z-10 py-24 md:py-36">
          <div className="max-w-2xl">
            <Eyebrow>Lexington, KY · The Alumni Center</Eyebrow>
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold uppercase leading-[0.92] tracking-tight">
              The Run That
              <br />
              <span className="gold-gradient-text">Means Something.</span>
            </h1>
            <p className="mt-6 text-lg text-foreground/80 max-w-xl">
              Bucket Club Runs is a King of the Hill open-run series for serious hoopers. Hold the court,
              climb the board, chase the Belt. <span className="text-gold">the game answers.</span>
            </p>

            <div className="mt-9 flex flex-col sm:flex-row gap-4">
              <Link href="/schedule">
                <Button size="lg" className="bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider w-full sm:w-auto">
                  Join as Member <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/schedule">
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-background/30 border-foreground/30 hover:bg-accent font-display uppercase tracking-wider w-full sm:w-auto"
                >
                  Drop-In Tonight
                </Button>
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><Timer className="h-4 w-4 text-gold" /> Tue + Fri Nights</span>
              <span className="flex items-center gap-2"><Users className="h-4 w-4 text-gold" /> {RUN.capacity}-Player Cap</span>
              <span className="flex items-center gap-2"><Ticket className="h-4 w-4 text-gold" /> ${PRICING.dropIn} Drop-In · ${PRICING.membershipMonthly}/mo</span>
            </div>
          </div>
        </div>

        {/* Next run strip */}
        {nextRun && (
          <div className="container relative z-10 pb-16">
            <Card className="border-border bg-card/70 backdrop-blur card-glow p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-1 rounded-full accent-rule" />
                <div>
                  <p className="font-display uppercase tracking-widest text-xs text-gold">Next Run</p>
                  <p className="font-display text-xl font-bold">
                    {nextRun.dayLabel} · {new Date(nextRun.runDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {nextRun.startTime}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="font-display text-2xl font-bold text-gold">{nextRun.spotsLeft}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Spots Left</p>
                </div>
                <Link href="/schedule">
                  <Button className="bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider">Reserve</Button>
                </Link>
              </div>
            </Card>
          </div>
        )}
      </section>

      {/* VALUE CARDS */}
      <section className="container py-20 md:py-28">
        <SectionHeading
          eyebrow="Why BCR"
          title={<>Not a Pickup Game.<br />A <span className="text-gold">Standard.</span></>}
          subtitle="Three things separate a Bucket Club Run from everything else in the city."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {VALUE_CARDS.map(c => (
            <Card
              key={c.title}
              className="hover-lift group relative overflow-hidden border-border bg-card/60 backdrop-blur p-7 card-glow"
            >
              <div
                className="absolute -top-px left-0 h-px w-full opacity-70"
                style={{ background: `linear-gradient(90deg, transparent, ${c.accent}, transparent)` }}
              />
              <div
                className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-border"
                style={{ background: `${c.accent}1a`, color: c.accent }}
              >
                <c.icon className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-bold uppercase tracking-tight mb-3">{c.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{c.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* FORMAT BANNER */}
      <section className="relative border-y border-border bg-card/40">
        <div className="container py-16 md:py-20 grid gap-10 md:grid-cols-2 items-center">
          <div>
            <Eyebrow>The Format</Eyebrow>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight">
              First to <span className="text-bcorange">21</span>. Hold the <span className="text-gold">throne</span>.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Six squads of five. Two courts. Win and you stay on — keep winning and you own the night.
              Lose and you rotate off and wait your turn. Every result feeds the team and individual boards.
            </p>
            <Link href="/format">
              <Button variant="outline" className="mt-6 bg-transparent border-border font-display uppercase tracking-wider text-xs">
                See Full Format <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { n: `${RUN.courts}`, l: "Courts Running" },
              { n: `${RUN.gameTo}`, l: "Points to Win" },
              { n: `${RUN.teamsPerNight}`, l: "Squads / Night" },
              { n: `${RUN.capacity}`, l: "Player Cap" },
            ].map(s => (
              <Card key={s.l} className="border-border bg-background/60 p-6 text-center">
                <p className="font-display text-4xl font-bold gold-gradient-text">{s.n}</p>
                <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">{s.l}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container py-24 text-center">
        <div className="mx-auto max-w-2xl">
          <Wordmark size="lg" className="mx-auto mb-8" />
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight">
            Lace up. Pull up. <span className="text-gold">Answer.</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Reserve your spot for the next run, or register a squad and start chasing the Belt.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/schedule">
              <Button size="lg" className="bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider w-full sm:w-auto">
                Reserve a Spot
              </Button>
            </Link>
            <Link href="/squads">
              <Button size="lg" variant="outline" className="bg-transparent border-border font-display uppercase tracking-wider w-full sm:w-auto">
                Register a Squad
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

import { Eyebrow, SectionHeading } from "@/components/bcr-ui";
import { SiteLayout } from "@/components/SiteLayout";
import { Card } from "@/components/ui/card";
import { RUN } from "@shared/bcr";
import { ArrowDown, Crown, Repeat, Swords, Target, Users } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const STEPS = [
  { icon: Users, title: "Six Squads, Two Courts", body: `Up to ${RUN.capacity} players — six teams of five. Two full courts run simultaneously, so there's always live basketball.` },
  { icon: Swords, title: "Games to 21", body: `Every game runs to ${RUN.gameTo} — first squad to ${RUN.gameTo} takes it. Fast, decisive, no marathon games.` },
  { icon: Crown, title: "Winners Stay On", body: "Win and you hold the court. Keep winning and you own the night — that's King of the Hill." },
  { icon: Repeat, title: "Losers Rotate Off", body: "Drop a game and you rotate off, then wait for your next run at the throne. Fresh legs roll in." },
  { icon: Target, title: "Tracked Both Ways", body: "Every result counts toward your squad's record AND your individual record — two separate boards." },
];

export default function Format() {
  return (
    <SiteLayout>
      <section className="container py-16 md:py-20">
        <SectionHeading
          eyebrow="The Format"
          title={<>King of <span className="text-gold">the Hill.</span></>}
          subtitle="The rules are simple. Holding the court is not. Here's exactly how a Bucket Club Run works."
        />

        {/* Flow */}
        <div className="mt-14 max-w-3xl mx-auto">
          {STEPS.map((s, i) => (
            <div key={s.title}>
              <Card className="hover-lift border-border bg-card/60 p-6 sm:p-7 flex items-start gap-5 card-glow">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-gold/10 text-gold">
                  <s.icon className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-display text-sm text-gold">0{i + 1}</span>
                    <h3 className="font-display text-xl font-bold uppercase tracking-tight">{s.title}</h3>
                  </div>
                  <p className="mt-2 text-muted-foreground text-sm leading-relaxed">{s.body}</p>
                </div>
              </Card>
              {i < STEPS.length - 1 && (
                <div className="flex justify-center py-2">
                  <ArrowDown className="h-5 w-5 text-muted-foreground/50" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Monthly reset */}
        <div className="mt-20 grid gap-8 md:grid-cols-2 items-center border border-border rounded-2xl bg-card/40 p-8 md:p-12 card-glow relative overflow-hidden">
          <div className="absolute -right-10 -top-10 opacity-10">
            <Crown className="h-48 w-48 text-gold" />
          </div>
          <div className="relative">
            <Eyebrow>The Monthly Reset</Eyebrow>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight">
              Win the Month.<br />Win the <span className="text-gold">Belt.</span>
            </h2>
          </div>
          <div className="relative space-y-4 text-muted-foreground">
            <p>
              On the first of every month the boards reset to zero. The squad that finished on top is crowned —
              its name goes on the board and it takes the <span className="text-gold">Belt</span>.
            </p>
            <p>
              The individual leader is recognized alongside them. Then everyone starts fresh and the chase begins again.
              No coasting on last month — <span className="text-gold">the game answers</span> every night.
            </p>
            <Link href="/leaderboard">
              <Button variant="outline" className="bg-transparent border-border font-display uppercase tracking-wider text-xs mt-2">
                View the Board
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

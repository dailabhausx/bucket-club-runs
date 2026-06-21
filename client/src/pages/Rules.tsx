import { SectionHeading } from "@/components/bcr-ui";
import { SiteLayout } from "@/components/SiteLayout";
import { Card } from "@/components/ui/card";

const RULES = [
  "the game answers. respect it. respect the room.",
  "20 and over. this is an adult run — leave the youth-league energy at the door.",
  "first to 21 takes the game. call your own fouls and live with the call.",
  "winners stay on. losers rotate off and wait for the next run.",
  "thirty players a night, six squads of five. when it's full, it's full.",
  "pay before you play. your pass stays red until staff verifies payment at the door.",
  "one scan per pass. no sharing codes, no re-runs — the door knows.",
  "no blood, no foul is not a rule here. play hard, play clean.",
  "talk your talk, but keep it on the court. off the court we're a club.",
  "the board doesn't lie. wins and losses are final once logged.",
  "first of the month, the slate wipes clean. last month's belt is last month's story.",
  "leave it better than you found it — the floor, the room, the run.",
];

export default function Rules() {
  return (
    <SiteLayout>
      <section className="container py-16 md:py-20">
        <SectionHeading
          eyebrow="House Rules"
          title={<>The <span className="text-gold">Code.</span></>}
          subtitle="A short list. We expect you to know it before you step on the floor."
        />

        <div className="mt-12 max-w-3xl mx-auto">
          <Card className="border-border bg-card/50 overflow-hidden">
            {RULES.map((rule, i) => (
              <div
                key={i}
                className="flex items-start gap-5 px-6 sm:px-8 py-5 border-b border-border/50 last:border-0 hover:bg-accent/30 transition-colors"
              >
                <span className="font-display text-2xl font-bold text-gold/70 tabular-nums w-10 shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="lowercase text-foreground/85 leading-relaxed pt-1">{rule}</p>
              </div>
            ))}
          </Card>
          <p className="mt-8 text-center font-display uppercase tracking-[0.3em] text-sm text-gold/80">
            the game answers
          </p>
        </div>
      </section>
    </SiteLayout>
  );
}

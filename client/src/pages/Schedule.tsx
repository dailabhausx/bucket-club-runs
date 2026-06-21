import { Eyebrow, SectionHeading } from "@/components/bcr-ui";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BookingDialog } from "@/components/BookingDialog";
import { trpc } from "@/lib/trpc";
import { RUN } from "@shared/bcr";
import { CalendarDays, Crown, Repeat, Trophy } from "lucide-react";
import { useState } from "react";

type RunRow = {
  id: number;
  dayLabel: string;
  runDate: Date;
  startTime: string;
  endTime: string;
  capacity: number;
  registered: number;
  spotsLeft: number;
};

const FORMAT_STRIP = [
  { icon: Trophy, label: "Winners Stay On", desc: "Hold the court, keep hooping." },
  { icon: Repeat, label: "Losers Rotate Off", desc: "Lose and you wait your turn." },
  { icon: Crown, label: "King of the Hill", desc: "Own the night, climb the board." },
];

export default function Schedule() {
  const { data: runs, isLoading } = trpc.runs.list.useQuery();
  const [selected, setSelected] = useState<RunRow | null>(null);

  return (
    <SiteLayout>
      <section className="container py-16 md:py-20">
        <SectionHeading
          eyebrow="Run Nights"
          title={<>Tuesday & Friday.<br /><span className="text-gold">Every Week.</span></>}
          subtitle="Reserve your spot before the 30-player cap fills. Pay at the door — staff verifies your QR on the way in."
        />

        {/* Format strip */}
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {FORMAT_STRIP.map(f => (
            <Card key={f.label} className="border-border bg-card/50 p-5 flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-gold/10 text-gold">
                <f.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display uppercase tracking-wider text-sm">{f.label}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* Run cards */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {isLoading &&
            [0, 1].map(i => <Card key={i} className="h-64 animate-pulse border-border bg-card/40" />)}

          {runs?.map(run => {
            const pct = Math.round((run.registered / run.capacity) * 100);
            const full = run.spotsLeft <= 0;
            return (
              <Card key={run.id} className="hover-lift overflow-hidden border-border bg-card/60 backdrop-blur card-glow">
                <div className="accent-rule h-1 w-full" />
                <div className="p-7">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-gold font-display">
                        <CalendarDays className="h-4 w-4" /> {run.dayLabel} Night
                      </p>
                      <h3 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight">
                        {new Date(run.runDate).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                      </h3>
                      <p className="mt-1 text-muted-foreground">
                        {run.startTime} – {run.endTime}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-4xl font-bold text-gold">{run.spotsLeft}</p>
                      <p className="text-xs uppercase tracking-widest text-muted-foreground">Spots Left</p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="flex justify-between text-xs text-muted-foreground mb-2">
                      <span>{run.registered} registered</span>
                      <span>{run.capacity} cap · {RUN.teamsPerNight} squads</span>
                    </div>
                    <Progress value={pct} className="h-2" />
                  </div>

                  <Button
                    disabled={full}
                    onClick={() => setSelected(run as unknown as RunRow)}
                    className="mt-7 w-full bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider disabled:opacity-50"
                  >
                    {full ? "Run Full" : "Reserve This Run"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        {!isLoading && (!runs || runs.length === 0) && (
          <Card className="mt-12 border-border bg-card/50 p-10 text-center">
            <p className="text-muted-foreground">No runs are scheduled right now. Check back soon.</p>
          </Card>
        )}

        <div className="mt-10">
          <Eyebrow>Pricing</Eyebrow>
          <p className="text-muted-foreground max-w-2xl">
            Drop in for a single night, or join as a monthly member and run every Tuesday and Friday.
            Membership is the move if you're showing up more than twice a month.
          </p>
        </div>
      </section>

      <BookingDialog run={selected} onClose={() => setSelected(null)} />
    </SiteLayout>
  );
}

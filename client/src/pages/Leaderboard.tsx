import { Eyebrow, SectionHeading } from "@/components/bcr-ui";
import { SiteLayout } from "@/components/SiteLayout";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Crown, Medal, Trophy } from "lucide-react";

function winPct(w: number, l: number) {
  return w + l === 0 ? 0 : Math.round((w / (w + l)) * 100);
}

const localMonthLabel = new Date().toLocaleString("en-US", { month: "long", year: "numeric" });

function BoardRow({ rank, name, sub, wins, losses, stripe }: { rank: number; name: string; sub?: string; wins: number; losses: number; stripe?: string }) {
  return (
    <div className="grid grid-cols-[3rem_1fr_4rem_4rem_4.5rem] sm:grid-cols-[4rem_1fr_6rem_6rem_6rem] items-center gap-2 px-4 sm:px-6 py-4 border-b border-border/50 last:border-0 hover:bg-accent/40 transition-colors">
      <span className="flex items-center">
        {rank === 1 ? (
          <Crown className="h-5 w-5 text-gold" />
        ) : (
          <span className={`font-display text-lg font-bold ${rank <= 3 ? "text-foreground" : "text-muted-foreground"}`}>{rank}</span>
        )}
      </span>
      <div className="flex items-center gap-3 min-w-0">
        {stripe && <span className="h-8 w-1.5 rounded-full shrink-0" style={{ background: stripe }} />}
        <div className="min-w-0">
          <p className="font-display uppercase tracking-tight truncate">{name}</p>
          {sub && <p className="text-xs text-muted-foreground truncate">{sub}</p>}
        </div>
      </div>
      <span className="text-center font-display text-lg">{wins}</span>
      <span className="text-center font-display text-lg text-muted-foreground">{losses}</span>
      <span className="text-center font-display text-lg text-gold">{winPct(wins, losses)}%</span>
    </div>
  );
}

function BoardHeader() {
  return (
    <div className="grid grid-cols-[3rem_1fr_4rem_4rem_4.5rem] sm:grid-cols-[4rem_1fr_6rem_6rem_6rem] items-center gap-2 px-4 sm:px-6 py-4 border-b border-border text-xs uppercase tracking-widest text-muted-foreground font-display">
      <span>Rank</span>
      <span>Name</span>
      <span className="text-center">W</span>
      <span className="text-center">L</span>
      <span className="text-center">Win %</span>
    </div>
  );
}

export default function Leaderboard() {
  const { data: scope } = trpc.leaderboard.scope.useQuery();
  const monthLabel = scope?.monthLabel ?? localMonthLabel;
  const { data: teams } = trpc.leaderboard.teams.useQuery();
  const { data: players } = trpc.leaderboard.individuals.useQuery();
  const { data: champions } = trpc.leaderboard.champions.useQuery();

  const rankedTeams = [...(teams ?? [])].sort((a, b) => winPct(b.wins, b.losses) - winPct(a.wins, a.losses) || b.wins - a.wins);
  const rankedPlayers = [...(players ?? [])].sort((a, b) => b.wins - a.wins || winPct(b.wins, b.losses) - winPct(a.wins, a.losses));

  return (
    <SiteLayout>
      <section className="container py-16 md:py-20">
        <SectionHeading
          eyebrow={`${monthLabel} · Live Board`}
          title={<>The Board <span className="text-gold">Never Lies.</span></>}
          subtitle="Records reset on the first of every month. Top team takes the Belt — top individual takes the recognition."
        />

        <Tabs defaultValue="teams" className="mt-10">
          <TabsList className="bg-card/60 border border-border">
            <TabsTrigger value="teams" className="font-display uppercase tracking-wider data-[state=active]:bg-gold data-[state=active]:text-black">
              <Trophy className="mr-1 h-4 w-4" /> Teams
            </TabsTrigger>
            <TabsTrigger value="players" className="font-display uppercase tracking-wider data-[state=active]:bg-gold data-[state=active]:text-black">
              <Medal className="mr-1 h-4 w-4" /> Individuals
            </TabsTrigger>
          </TabsList>

          <TabsContent value="teams" className="mt-6">
            <Card className="border-border bg-card/50 overflow-hidden">
              <BoardHeader />
              {rankedTeams.map((s, i) => (
                <BoardRow key={s.id} rank={i + 1} name={s.name} sub={`Capt. ${s.captainName}`} wins={s.wins} losses={s.losses} stripe={s.colorStripe} />
              ))}
              {rankedTeams.length === 0 && <div className="p-10 text-center text-muted-foreground">No teams on the board yet.</div>}
            </Card>
          </TabsContent>

          <TabsContent value="players" className="mt-6">
            <Card className="border-border bg-card/50 overflow-hidden">
              <BoardHeader />
              {rankedPlayers.map((p, i) => (
                <BoardRow key={p.id} rank={i + 1} name={p.name} wins={p.wins} losses={p.losses} />
              ))}
              {rankedPlayers.length === 0 && <div className="p-10 text-center text-muted-foreground">No players on the board yet.</div>}
            </Card>
          </TabsContent>
        </Tabs>

        {/* Hall of Champions */}
        <div className="mt-20">
          <Eyebrow>Hall of Champions</Eyebrow>
          <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight mb-6">Past Belt Holders</h3>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {champions?.map(c => (
              <Card key={c.id} className="hover-lift border-border bg-card/60 p-6 card-glow relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-20">
                  <Crown className="h-10 w-10 text-gold" />
                </div>
                <p className="font-display uppercase tracking-widest text-xs text-gold">{c.monthLabel}</p>
                <div className="mt-4 space-y-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">Belt — Top Squad</p>
                    <p className="font-display text-xl font-bold">{c.topSquadName ?? "—"} <span className="text-sm text-gold">{c.topSquadRecord}</span></p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">Top Individual</p>
                    <p className="font-display text-lg">{c.topPlayerName ?? "—"} <span className="text-sm text-gold">{c.topPlayerRecord}</span></p>
                  </div>
                </div>
              </Card>
            ))}
            {(!champions || champions.length === 0) && (
              <Card className="border-border bg-card/50 p-10 text-center md:col-span-2 lg:col-span-3">
                <p className="text-muted-foreground">No champions crowned yet. History starts this month.</p>
              </Card>
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

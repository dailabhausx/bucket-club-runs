import { SiteLayout } from "@/components/SiteLayout";
import { Wordmark } from "@/components/Wordmark";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminPassword } from "@/hooks/useAdminPassword";
import { trpc } from "@/lib/trpc";
import { Crown, DoorOpen, Loader2, Lock, Trophy, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function winPct(w: number, l: number) {
  return w + l === 0 ? 0 : Math.round((w / (w + l)) * 100);
}

/* ---------------------------- Door tab ---------------------------------- */
function DoorTab({ password }: { password: string }) {
  const { data: runs } = trpc.runs.list.useQuery();
  const [runId, setRunId] = useState<number | null>(null);

  useEffect(() => {
    if (runId === null && runs && runs.length > 0) setRunId(runs[0].id);
  }, [runs, runId]);

  const utils = trpc.useUtils();
  const door = trpc.admin.door.useQuery(
    { password, runId: runId ?? 0 },
    { enabled: runId !== null },
  );

  const setPayment = trpc.admin.setPayment.useMutation({
    onSuccess: () => utils.admin.door.invalidate(),
    onError: e => toast.error(e.message),
  });
  const setCheckedIn = trpc.admin.setCheckedIn.useMutation({
    onSuccess: () => utils.admin.door.invalidate(),
    onError: e => toast.error(e.message),
  });

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-5">
        {runs?.map(r => (
          <button
            key={r.id}
            onClick={() => setRunId(r.id)}
            className={`rounded-lg border px-4 py-2 font-display uppercase tracking-wider text-xs transition-colors ${
              runId === r.id ? "border-gold bg-gold/10 text-gold" : "border-border bg-background/40 text-muted-foreground"
            }`}
          >
            {r.dayLabel} · {new Date(r.runDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </button>
        ))}
      </div>

      {door.data && (
        <div className="grid grid-cols-3 gap-3 mb-5">
          <Card className="border-border bg-card/50 p-4 text-center">
            <p className="font-display text-3xl font-bold">{door.data.headcount}</p>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Registered</p>
          </Card>
          <Card className="border-border bg-card/50 p-4 text-center">
            <p className="font-display text-3xl font-bold text-gold">{door.data.paidCount}</p>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Paid</p>
          </Card>
          <Card className="border-border bg-card/50 p-4 text-center">
            <p className="font-display text-3xl font-bold text-green-400">{door.data.checkedInCount}</p>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Checked In</p>
          </Card>
        </div>
      )}

      <Card className="border-border bg-card/50 overflow-hidden">
        <div className="grid grid-cols-[1fr_5rem_6rem_7rem] sm:grid-cols-[1fr_7rem_7rem_8rem] items-center gap-2 px-4 sm:px-6 py-3 border-b border-border text-xs uppercase tracking-widest text-muted-foreground font-display">
          <span>Player</span>
          <span className="text-center">Pass</span>
          <span className="text-center">Payment</span>
          <span className="text-center">Door</span>
        </div>
        {door.isLoading && <div className="p-8 text-center"><Loader2 className="mx-auto h-5 w-5 animate-spin" /></div>}
        {door.data?.registrations.map(r => (
          <div key={r.id} className="grid grid-cols-[1fr_5rem_6rem_7rem] sm:grid-cols-[1fr_7rem_7rem_8rem] items-center gap-2 px-4 sm:px-6 py-3 border-b border-border/50 last:border-0">
            <div className="min-w-0">
              <p className="font-display uppercase tracking-tight truncate">{r.playerName}</p>
              <p className="text-xs text-muted-foreground truncate">{r.soloQueue ? "Solo queue" : "Has squad"}{r.playerEmail ? ` · ${r.playerEmail}` : ""}</p>
            </div>
            <span className="text-center text-xs uppercase text-muted-foreground">{r.passType === "member" ? "Member" : "Drop-In"}</span>
            <div className="flex justify-center">
              <button
                onClick={() => setPayment.mutate({ password, id: r.id, status: r.paymentStatus === "paid" ? "unpaid" : "paid" })}
                className={`rounded-md px-2 py-1 text-xs font-display uppercase tracking-wider ${
                  r.paymentStatus === "paid" ? "bg-gold/20 text-gold" : "bg-destructive/20 text-destructive"
                }`}
              >
                {r.paymentStatus === "paid" ? "Paid" : "Unpaid"}
              </button>
            </div>
            <div className="flex justify-center">
              <button
                onClick={() => setCheckedIn.mutate({ password, id: r.id, checkedIn: !r.checkedIn })}
                className={`rounded-md px-2 py-1 text-xs font-display uppercase tracking-wider ${
                  r.checkedIn ? "bg-green-500/20 text-green-400" : "bg-background/60 text-muted-foreground border border-border"
                }`}
              >
                {r.checkedIn ? "In" : "Mark In"}
              </button>
            </div>
          </div>
        ))}
        {door.data && door.data.registrations.length === 0 && (
          <div className="p-8 text-center text-muted-foreground">No registrations for this run yet.</div>
        )}
      </Card>
    </div>
  );
}

/* --------------------------- Records tab -------------------------------- */
function RecordRow({
  name,
  wins,
  losses,
  stripe,
  onSave,
  saving,
}: {
  name: string;
  wins: number;
  losses: number;
  stripe?: string;
  onSave: (w: number, l: number) => void;
  saving: boolean;
}) {
  const [w, setW] = useState(wins);
  const [l, setL] = useState(losses);
  useEffect(() => { setW(wins); setL(losses); }, [wins, losses]);

  return (
    <div className="grid grid-cols-[1fr_4rem_4rem_5rem] sm:grid-cols-[1fr_5rem_5rem_6rem] items-center gap-2 px-4 sm:px-6 py-3 border-b border-border/50 last:border-0">
      <div className="flex items-center gap-3 min-w-0">
        {stripe && <span className="h-7 w-1.5 rounded-full shrink-0" style={{ background: stripe }} />}
        <p className="font-display uppercase tracking-tight truncate">{name}</p>
      </div>
      <Input type="number" min={0} value={w} onChange={e => setW(Number(e.target.value))} className="h-9 bg-background/50 border-border text-center" />
      <Input type="number" min={0} value={l} onChange={e => setL(Number(e.target.value))} className="h-9 bg-background/50 border-border text-center" />
      <Button onClick={() => onSave(w, l)} disabled={saving} size="sm" variant="outline" className="bg-transparent border-border font-display uppercase tracking-wider text-xs">
        Save
      </Button>
    </div>
  );
}

function RecordsTab({ password }: { password: string }) {
  const { data: squads } = trpc.squads.list.useQuery();
  const { data: players } = trpc.players.list.useQuery();
  const utils = trpc.useUtils();

  const setSquad = trpc.admin.setSquadRecord.useMutation({
    onSuccess: () => { utils.squads.list.invalidate(); utils.leaderboard.teams.invalidate(); toast.success("Squad updated"); },
    onError: e => toast.error(e.message),
  });
  const setPlayer = trpc.admin.setPlayerRecord.useMutation({
    onSuccess: () => { utils.players.list.invalidate(); utils.leaderboard.individuals.invalidate(); toast.success("Player updated"); },
    onError: e => toast.error(e.message),
  });

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <h3 className="font-display uppercase tracking-wider text-sm text-gold mb-3">Squad Records</h3>
        <Card className="border-border bg-card/50 overflow-hidden">
          {squads?.map(s => (
            <RecordRow key={s.id} name={s.name} wins={s.wins} losses={s.losses} stripe={s.colorStripe} saving={setSquad.isPending}
              onSave={(w, l) => setSquad.mutate({ password, id: s.id, wins: w, losses: l })} />
          ))}
        </Card>
      </div>
      <div>
        <h3 className="font-display uppercase tracking-wider text-sm text-gold mb-3">Player Records</h3>
        <Card className="border-border bg-card/50 overflow-hidden">
          {players?.map(p => (
            <RecordRow key={p.id} name={p.name} wins={p.wins} losses={p.losses} saving={setPlayer.isPending}
              onSave={(w, l) => setPlayer.mutate({ password, id: p.id, wins: w, losses: l })} />
          ))}
        </Card>
      </div>
    </div>
  );
}

/* --------------------------- Open Gym tab ------------------------------- */
function OpenGymTab({ password }: { password: string }) {
  const list = trpc.admin.openGymList.useQuery({ password });
  const utils = trpc.useUtils();
  const setStatus = trpc.admin.setOpenGymStatus.useMutation({
    onSuccess: () => utils.admin.openGymList.invalidate(),
    onError: e => toast.error(e.message),
  });

  const STATUSES = ["requested", "confirmed", "completed", "cancelled"] as const;

  return (
    <Card className="border-border bg-card/50 overflow-hidden">
      <div className="grid grid-cols-[1fr_8rem_9rem] sm:grid-cols-[1fr_10rem_10rem] items-center gap-2 px-4 sm:px-6 py-3 border-b border-border text-xs uppercase tracking-widest text-muted-foreground font-display">
        <span>Booking</span>
        <span className="text-center">Payment</span>
        <span className="text-center">Status</span>
      </div>
      {list.isLoading && <div className="p-8 text-center"><Loader2 className="mx-auto h-5 w-5 animate-spin" /></div>}
      {list.data?.map(b => (
        <div key={b.id} className="grid grid-cols-[1fr_8rem_9rem] sm:grid-cols-[1fr_10rem_10rem] items-center gap-2 px-4 sm:px-6 py-3 border-b border-border/50 last:border-0">
          <div className="min-w-0">
            <p className="font-display uppercase tracking-tight truncate">{b.name}</p>
            <p className="text-xs text-muted-foreground truncate">
              {new Date(b.bookingDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {b.startTime} · {b.hours}hr
            </p>
          </div>
          <div className="flex justify-center">
            <button
              onClick={() => setStatus.mutate({ password, id: b.id, status: b.status as typeof STATUSES[number], paymentStatus: b.paymentStatus === "paid" ? "unpaid" : "paid" })}
              className={`rounded-md px-2 py-1 text-xs font-display uppercase tracking-wider ${b.paymentStatus === "paid" ? "bg-gold/20 text-gold" : "bg-destructive/20 text-destructive"}`}
            >
              {b.paymentStatus === "paid" ? "Paid" : "Unpaid"}
            </button>
          </div>
          <select
            value={b.status}
            onChange={e => setStatus.mutate({ password, id: b.id, status: e.target.value as typeof STATUSES[number] })}
            className="rounded-md border border-border bg-background/50 px-2 py-1.5 text-xs font-display uppercase tracking-wider"
          >
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      ))}
      {list.data && list.data.length === 0 && <div className="p-8 text-center text-muted-foreground">No open gym bookings yet.</div>}
    </Card>
  );
}

/* ----------------------------- Admin shell ------------------------------ */
export default function Admin() {
  const { password, setPassword } = useAdminPassword();
  const [pwInput, setPwInput] = useState("");
  const [authed, setAuthed] = useState(false);
  const utils = trpc.useUtils();

  const login = trpc.admin.login.useMutation({
    onSuccess: () => { setPassword(pwInput); setAuthed(true); },
    onError: () => toast.error("Wrong staff password"),
  });

  const crown = trpc.admin.crownMonth.useMutation({
    onSuccess: r => {
      toast.success(`Crowned ${r.monthLabel}. Records reset.`);
      utils.invalidate();
    },
    onError: e => toast.error(e.message),
  });

  useEffect(() => { if (password) setAuthed(true); }, [password]);

  if (!authed) {
    return (
      <SiteLayout>
        <section className="container py-24 max-w-md mx-auto">
          <Card className="border-border bg-card/60 p-8 card-glow">
            <div className="flex items-center gap-3 mb-6">
              <Lock className="h-5 w-5 text-gold" />
              <h1 className="font-display text-2xl font-bold uppercase tracking-tight">Admin Login</h1>
            </div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Staff Password</Label>
            <Input
              type="password"
              value={pwInput}
              onChange={e => setPwInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && login.mutate({ password: pwInput })}
              className="mt-1 bg-background/50 border-border"
              placeholder="••••••••"
            />
            <Button onClick={() => login.mutate({ password: pwInput })} disabled={login.isPending} className="mt-4 w-full bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider">
              {login.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enter Dashboard"}
            </Button>
          </Card>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="container py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">Command Center</h1>
          </div>
          <div className="flex items-center gap-3">
            <Wordmark size="sm" />
            <button
              onClick={() => { setPassword(""); setAuthed(false); setPwInput(""); }}
              className="text-xs text-muted-foreground hover:text-foreground underline"
            >
              Log out
            </button>
          </div>
        </div>

        <Tabs defaultValue="door">
          <TabsList className="bg-card/60 border border-border flex-wrap h-auto">
            <TabsTrigger value="door" className="font-display uppercase tracking-wider data-[state=active]:bg-gold data-[state=active]:text-black"><DoorOpen className="mr-1 h-4 w-4" /> Door</TabsTrigger>
            <TabsTrigger value="records" className="font-display uppercase tracking-wider data-[state=active]:bg-gold data-[state=active]:text-black"><Users className="mr-1 h-4 w-4" /> Records</TabsTrigger>
            <TabsTrigger value="opengym" className="font-display uppercase tracking-wider data-[state=active]:bg-gold data-[state=active]:text-black"><Trophy className="mr-1 h-4 w-4" /> Open Gym</TabsTrigger>
          </TabsList>

          <TabsContent value="door" className="mt-6"><DoorTab password={password} /></TabsContent>
          <TabsContent value="records" className="mt-6">
            <RecordsTab password={password} />
            <Card className="mt-8 border-gold/30 bg-gold/5 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Crown className="h-8 w-8 text-gold" />
                <div>
                  <p className="font-display uppercase tracking-wider">Crown the Month</p>
                  <p className="text-sm text-muted-foreground">Archive the current leaders to Hall of Champions and reset all records to 0-0.</p>
                </div>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button className="bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider shrink-0">Crown & Reset</Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-card border-border">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-display uppercase tracking-tight">Crown the Month?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This archives the current top squad and top player to the Hall of Champions, then resets every W-L record to 0-0. This cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="bg-transparent border-border">Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => crown.mutate({ password })} className="bg-gold text-black hover:bg-gold/90">
                      {crown.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Crown & Reset"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </Card>
          </TabsContent>
          <TabsContent value="opengym" className="mt-6"><OpenGymTab password={password} /></TabsContent>
        </Tabs>
      </section>
    </SiteLayout>
  );
}

import { Eyebrow, SectionHeading } from "@/components/bcr-ui";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Loader2, Plus, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

const STRIPE_COLORS = ["#2F6BFF", "#F2731C", "#C8A96E", "#8E44FF", "#1ABC9C", "#E84393", "#E74C3C", "#16A085"];

function winPct(w: number, l: number) {
  return w + l === 0 ? 0 : Math.round((w / (w + l)) * 100);
}

export default function Squads() {
  const { data: squads, isLoading } = trpc.squads.list.useQuery();
  const utils = trpc.useUtils();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [captain, setCaptain] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [color, setColor] = useState(STRIPE_COLORS[0]);

  const register = trpc.squads.register.useMutation({
    onSuccess: () => {
      toast.success("Squad registered. Time to chase the Belt.");
      utils.squads.list.invalidate();
      setOpen(false);
      setName("");
      setCaptain("");
      setEmail("");
      setPhone("");
      setColor(STRIPE_COLORS[0]);
    },
    onError: e => toast.error(e.message || "Could not register squad"),
  });

  const ranked = [...(squads ?? [])].sort(
    (a, b) => winPct(b.wins, b.losses) - winPct(a.wins, a.losses) || b.wins - a.wins,
  );

  const submit = () => {
    if (name.trim().length < 2 || captain.trim().length < 2) {
      toast.error("Squad name and captain are required");
      return;
    }
    register.mutate({ name: name.trim(), colorStripe: color, captainName: captain.trim(), captainEmail: email.trim(), captainPhone: phone.trim() });
  };

  return (
    <SiteLayout>
      <section className="container py-16 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <SectionHeading
            eyebrow="Squads"
            title={<>Roll Five Deep.<br /><span className="text-gold">Run It Back.</span></>}
            subtitle="Register a team of five, claim your colors, and let your captain lead the charge up the board."
          />
          <Button onClick={() => setOpen(true)} className="bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider shrink-0">
            <Plus className="mr-1 h-4 w-4" /> Register a Squad
          </Button>
        </div>

        {/* Solo queue callout */}
        <Card className="mt-10 border-border bg-card/50 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-bcblue/10 text-bcblue">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display uppercase tracking-wider text-sm">No Squad? Solo Queue.</p>
              <p className="text-sm text-muted-foreground">Reserve a spot and we'll place you on a team that night.</p>
            </div>
          </div>
          <Link href="/schedule">
            <Button variant="outline" className="bg-transparent border-border font-display uppercase tracking-wider text-xs">
              Solo Queue a Run
            </Button>
          </Link>
        </Card>

        {/* Rankings */}
        <div className="mt-12">
          <Eyebrow>Squad Rankings</Eyebrow>
          <Card className="border-border bg-card/50 overflow-hidden">
            <div className="grid grid-cols-[3rem_1fr_5rem_5rem_5rem] sm:grid-cols-[4rem_1fr_6rem_6rem_6rem] items-center gap-2 px-4 sm:px-6 py-4 border-b border-border text-xs uppercase tracking-widest text-muted-foreground font-display">
              <span>Rank</span>
              <span>Squad</span>
              <span className="text-center">W</span>
              <span className="text-center">L</span>
              <span className="text-center">Win %</span>
            </div>
            {isLoading && <div className="p-10 text-center text-muted-foreground"><Loader2 className="mx-auto h-5 w-5 animate-spin" /></div>}
            {ranked.map((s, i) => (
              <div
                key={s.id}
                className="grid grid-cols-[3rem_1fr_5rem_5rem_5rem] sm:grid-cols-[4rem_1fr_6rem_6rem_6rem] items-center gap-2 px-4 sm:px-6 py-4 border-b border-border/50 last:border-0 hover:bg-accent/40 transition-colors"
              >
                <span className={`font-display text-lg font-bold ${i === 0 ? "text-gold" : "text-muted-foreground"}`}>
                  {i + 1}
                </span>
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-8 w-1.5 rounded-full shrink-0" style={{ background: s.colorStripe }} />
                  <div className="min-w-0">
                    <p className="font-display uppercase tracking-tight truncate">{s.name}</p>
                    <p className="text-xs text-muted-foreground truncate">Capt. {s.captainName}</p>
                  </div>
                </div>
                <span className="text-center font-display text-lg">{s.wins}</span>
                <span className="text-center font-display text-lg text-muted-foreground">{s.losses}</span>
                <span className="text-center font-display text-lg text-gold">{winPct(s.wins, s.losses)}%</span>
              </div>
            ))}
            {!isLoading && ranked.length === 0 && (
              <div className="p-10 text-center text-muted-foreground">No squads yet — be the first to register.</div>
            )}
          </Card>
        </div>
      </section>

      {/* Register dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display uppercase tracking-tight text-2xl">Register a Squad</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Squad Name</Label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Night Shift" className="mt-1 bg-background/50 border-border" />
            </div>
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Captain</Label>
              <Input value={captain} onChange={e => setCaptain(e.target.value)} placeholder="Captain name" className="mt-1 bg-background/50 border-border" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Email</Label>
                <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="optional" className="mt-1 bg-background/50 border-border" />
              </div>
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Phone</Label>
                <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="optional" className="mt-1 bg-background/50 border-border" />
              </div>
            </div>
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Color Stripe</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {STRIPE_COLORS.map(c => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`h-9 w-9 rounded-md border-2 transition-transform ${color === c ? "scale-110 border-foreground" : "border-transparent"}`}
                    style={{ background: c }}
                    aria-label={c}
                  />
                ))}
              </div>
            </div>
            <Button onClick={submit} disabled={register.isPending} className="w-full bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider">
              {register.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Register Squad"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </SiteLayout>
  );
}

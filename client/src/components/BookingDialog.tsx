import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { PRICING, STRIPE_LINKS } from "@shared/bcr";
import { CheckCircle2, Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type RunRow = {
  id: number;
  dayLabel: string;
  runDate: Date;
  startTime: string;
};

type PassType = "drop_in" | "member";

export function BookingDialog({ run, onClose }: { run: RunRow | null; onClose: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [passType, setPassType] = useState<PassType>("drop_in");
  const [soloQueue, setSoloQueue] = useState(true);
  const [result, setResult] = useState<{ qrDataUrl: string; token: string } | null>(null);

  const utils = trpc.useUtils();
  const create = trpc.registrations.create.useMutation({
    onSuccess: data => {
      setResult({ qrDataUrl: data.qrDataUrl, token: data.token });
      utils.runs.list.invalidate();
    },
    onError: err => toast.error(err.message || "Could not complete registration"),
  });

  const reset = () => {
    setName("");
    setEmail("");
    setPhone("");
    setPassType("drop_in");
    setSoloQueue(true);
    setResult(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const submit = () => {
    if (!run) return;
    if (name.trim().length < 2) {
      toast.error("Please enter your full name");
      return;
    }
    create.mutate({
      runId: run.id,
      playerName: name.trim(),
      playerEmail: email.trim(),
      playerPhone: phone.trim(),
      passType,
      soloQueue,
      origin: window.location.origin,
    });
  };

  const downloadQr = () => {
    if (!result) return;
    const a = document.createElement("a");
    a.href = result.qrDataUrl;
    a.download = `bcr-pass-${result.token}.png`;
    a.click();
  };

  const amount = passType === "member" ? PRICING.membershipMonthly : PRICING.dropIn;
  const stripeLink = passType === "member" ? STRIPE_LINKS.membership : STRIPE_LINKS.dropIn;

  return (
    <Dialog open={!!run} onOpenChange={o => !o && handleClose()}>
      <DialogContent className="bg-card border-border max-w-md">
        {!result ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-display uppercase tracking-tight text-2xl">
                Reserve · {run?.dayLabel} Night
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 mt-2">
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setPassType("drop_in")}
                  className={`rounded-lg border p-4 text-left transition-colors ${
                    passType === "drop_in" ? "border-gold bg-gold/10" : "border-border bg-background/40"
                  }`}
                >
                  <p className="font-display uppercase text-sm">Drop-In</p>
                  <p className="font-display text-2xl font-bold gold-gradient-text">${PRICING.dropIn}</p>
                  <p className="text-xs text-muted-foreground">single night</p>
                </button>
                <button
                  onClick={() => setPassType("member")}
                  className={`rounded-lg border p-4 text-left transition-colors ${
                    passType === "member" ? "border-gold bg-gold/10" : "border-border bg-background/40"
                  }`}
                >
                  <p className="font-display uppercase text-sm">Member</p>
                  <p className="font-display text-2xl font-bold gold-gradient-text">${PRICING.membershipMonthly}</p>
                  <p className="text-xs text-muted-foreground">per month</p>
                </button>
              </div>

              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Full Name</Label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="mt-1 bg-background/50 border-border" />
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

              <label className="flex items-center gap-3 rounded-lg border border-border bg-background/40 p-3 cursor-pointer">
                <input type="checkbox" checked={soloQueue} onChange={e => setSoloQueue(e.target.checked)} className="h-4 w-4 accent-[var(--bcr-gold)]" />
                <span className="text-sm">Solo queue — place me on a team that night</span>
              </label>

              <Button
                onClick={submit}
                disabled={create.isPending}
                className="w-full bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider"
              >
                {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : `Lock In · $${amount}`}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Your QR pass stays <span className="text-destructive font-semibold">RED</span> until staff verifies payment at the door.
              </p>
            </div>
          </>
        ) : (
          <div className="text-center py-2">
            <DialogHeader>
              <DialogTitle className="font-display uppercase tracking-tight text-2xl flex items-center justify-center gap-2">
                <CheckCircle2 className="h-6 w-6 text-gold" /> You're In
              </DialogTitle>
            </DialogHeader>
            <p className="mt-2 text-sm text-muted-foreground">
              Show this QR at the door. Staff scans it, verifies payment, and waves you in.
            </p>
            <div className="mx-auto mt-5 w-56 rounded-xl bg-white p-3">
              <img src={result.qrDataUrl} alt="Your QR pass" className="w-full" />
            </div>
            <div className="mt-5 flex flex-col gap-3">
              <Button onClick={downloadQr} variant="outline" className="bg-transparent border-border font-display uppercase tracking-wider text-xs">
                <Download className="mr-1 h-4 w-4" /> Download Pass
              </Button>
              <a href={stripeLink} target="_blank" rel="noreferrer">
                <Button className="w-full bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider text-xs">
                  Pay Now (${amount})
                </Button>
              </a>
              <p className="text-xs text-muted-foreground">
                Prefer to pay at the door? That works too — just bring the pass.
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

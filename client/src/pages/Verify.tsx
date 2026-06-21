import { SiteLayout } from "@/components/SiteLayout";
import { Wordmark } from "@/components/Wordmark";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminPassword } from "@/hooks/useAdminPassword";
import { trpc } from "@/lib/trpc";
import type { VerifyResult } from "@shared/bcr";
import { CheckCircle2, Loader2, Lock, ScanLine, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function tokenFromInput(raw: string): string {
  const trimmed = raw.trim();
  // accept either a raw token or a full verify URL
  const match = trimmed.match(/[?&]token=([^&\s]+)/);
  if (match) return decodeURIComponent(match[1]);
  return trimmed;
}

export default function Verify() {
  const { password, setPassword } = useAdminPassword();
  const [pwInput, setPwInput] = useState("");
  const [authed, setAuthed] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [result, setResult] = useState<VerifyResult | null>(null);

  const login = trpc.admin.login.useMutation({
    onSuccess: () => {
      setPassword(pwInput);
      setAuthed(true);
    },
    onError: () => toast.error("Wrong staff password"),
  });

  const consume = trpc.verify.consume.useMutation({
    onSuccess: r => setResult(r),
    onError: e => toast.error(e.message || "Scan failed"),
  });

  // Auto-validate password from storage + read token from URL
  useEffect(() => {
    if (password) setAuthed(true);
  }, [password]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("token");
    if (t) setTokenInput(t);
  }, []);

  const runScan = () => {
    const token = tokenFromInput(tokenInput);
    if (!token) {
      toast.error("Enter or scan a pass token");
      return;
    }
    setResult(null);
    consume.mutate({ token, password });
  };

  if (!authed) {
    return (
      <SiteLayout>
        <section className="container py-24 max-w-md mx-auto">
          <Card className="border-border bg-card/60 p-8 card-glow">
            <div className="flex items-center gap-3 mb-6">
              <Lock className="h-5 w-5 text-gold" />
              <h1 className="font-display text-2xl font-bold uppercase tracking-tight">Staff Verify</h1>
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
            <Button
              onClick={() => login.mutate({ password: pwInput })}
              disabled={login.isPending}
              className="mt-4 w-full bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider"
            >
              {login.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Unlock Scanner"}
            </Button>
          </Card>
        </section>
      </SiteLayout>
    );
  }

  const valid = result?.status === "valid";

  return (
    <SiteLayout>
      <section className="container py-16 max-w-xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <ScanLine className="h-6 w-6 text-gold" />
            <h1 className="font-display text-3xl font-bold uppercase tracking-tight">Door Scanner</h1>
          </div>
          <Wordmark size="sm" />
        </div>

        <Card className="border-border bg-card/60 p-6 card-glow">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Scan or paste pass</Label>
          <p className="text-xs text-muted-foreground mt-1 mb-2">
            Point any phone camera at the player's QR — it opens this page with the token loaded. Or paste it below.
          </p>
          <div className="flex gap-2">
            <Input
              value={tokenInput}
              onChange={e => setTokenInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && runScan()}
              className="bg-background/50 border-border font-mono text-sm"
              placeholder="paste token or QR url"
            />
            <Button onClick={runScan} disabled={consume.isPending} className="bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider shrink-0">
              {consume.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify"}
            </Button>
          </div>
        </Card>

        {/* Result */}
        {result && (
          <Card
            className={`mt-6 border-2 p-8 text-center transition-colors ${
              valid ? "border-green-500/60 bg-green-500/10" : "border-destructive/60 bg-destructive/10"
            }`}
          >
            {valid ? (
              <CheckCircle2 className="mx-auto h-20 w-20 text-green-400" />
            ) : (
              <XCircle className="mx-auto h-20 w-20 text-destructive" />
            )}
            <p className={`mt-4 font-display text-4xl font-bold uppercase tracking-tight ${valid ? "text-green-400" : "text-destructive"}`}>
              {valid ? "Let Them In" : "Hold Up"}
            </p>
            <p className="mt-2 text-lg">{result.message}</p>
            {result.playerName && (
              <div className="mt-5 inline-flex flex-col gap-1 rounded-lg border border-border bg-background/40 px-6 py-4">
                <span className="font-display text-2xl font-bold">{result.playerName}</span>
                <span className="text-sm text-muted-foreground uppercase tracking-wider">
                  {result.passType === "member" ? "Member" : "Drop-In"}
                  {result.dayLabel ? ` · ${result.dayLabel} Night` : ""}
                </span>
              </div>
            )}
          </Card>
        )}

        <button
          onClick={() => {
            setPassword("");
            setAuthed(false);
            setPwInput("");
          }}
          className="mt-8 block mx-auto text-xs text-muted-foreground hover:text-foreground underline"
        >
          Lock scanner
        </button>
      </section>
    </SiteLayout>
  );
}

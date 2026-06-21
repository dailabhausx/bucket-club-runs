import { SectionHeading } from "@/components/bcr-ui";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { PRICING, STRIPE_LINKS } from "@shared/bcr";
import { CalendarClock, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function OpenGym() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [hours, setHours] = useState(1);
  const [notes, setNotes] = useState("");
  const [done, setDone] = useState(false);

  const book = trpc.openGym.book.useMutation({
    onSuccess: () => {
      setDone(true);
      toast.success("Booking requested — staff will confirm shortly.");
    },
    onError: e => toast.error(e.message || "Could not request booking"),
  });

  const submit = () => {
    if (name.trim().length < 2 || !date || !startTime) {
      toast.error("Name, date, and start time are required");
      return;
    }
    book.mutate({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      bookingDate: new Date(date).getTime(),
      startTime,
      hours,
      notes: notes.trim(),
    });
  };

  const total = hours * PRICING.openGymHourly;

  return (
    <SiteLayout>
      <section className="container py-16 md:py-20">
        <SectionHeading
          eyebrow="Open Gym"
          title={<>Your Court. <span className="text-gold">Your Hours.</span></>}
          subtitle="Rent the floor outside of run nights. Bring your own group, run your own session — premium court, members' rate."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          {/* Pricing card */}
          <div className="space-y-6">
            <Card className="border-border bg-card/60 p-8 card-glow relative overflow-hidden">
              <div className="accent-rule absolute top-0 left-0 h-1 w-full" />
              <p className="font-display uppercase tracking-widest text-xs text-gold">Court Rental</p>
              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-muted-foreground line-through text-2xl">${PRICING.openGymStandardRateLow}–${PRICING.openGymStandardRate}</span>
                <span className="font-display text-6xl font-bold gold-gradient-text">${PRICING.openGymHourly}</span>
                <span className="text-muted-foreground">/ hour</span>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Standard rate elsewhere runs ${PRICING.openGymStandardRateLow}–${PRICING.openGymStandardRate} an hour. Bucket Club keeps it at
                a flat ${PRICING.openGymHourly} — full-size hardwood, lights, and rims dialed in.
              </p>
              <div className="mt-6 space-y-3 text-sm">
                {["Available outside Tuesday / Friday run nights", "Full court, premium hardwood", "Bring your own group", "Staff-confirmed time slots"].map(t => (
                  <div key={t} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-gold shrink-0" />
                    <span className="text-muted-foreground">{t}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="border-border bg-card/40 p-6 flex items-center gap-4">
              <CalendarClock className="h-8 w-8 text-bcblue" />
              <p className="text-sm text-muted-foreground">
                Run nights take priority — open gym is bookable any time the courts aren't hosting a Bucket Club Run.
              </p>
            </Card>
          </div>

          {/* Booking form */}
          <Card className="border-border bg-card/60 p-8">
            {!done ? (
              <>
                <h3 className="font-display text-2xl font-bold uppercase tracking-tight mb-6">Request a Booking</h3>
                <div className="space-y-4">
                  <div>
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground">Name</Label>
                    <Input value={name} onChange={e => setName(e.target.value)} className="mt-1 bg-background/50 border-border" placeholder="Your name" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs uppercase tracking-wider text-muted-foreground">Email</Label>
                      <Input value={email} onChange={e => setEmail(e.target.value)} className="mt-1 bg-background/50 border-border" placeholder="optional" />
                    </div>
                    <div>
                      <Label className="text-xs uppercase tracking-wider text-muted-foreground">Phone</Label>
                      <Input value={phone} onChange={e => setPhone(e.target.value)} className="mt-1 bg-background/50 border-border" placeholder="optional" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs uppercase tracking-wider text-muted-foreground">Date</Label>
                      <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 bg-background/50 border-border" />
                    </div>
                    <div>
                      <Label className="text-xs uppercase tracking-wider text-muted-foreground">Start Time</Label>
                      <Input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="mt-1 bg-background/50 border-border" />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground">Hours</Label>
                    <div className="mt-2 flex items-center gap-2">
                      {[1, 2, 3, 4].map(h => (
                        <button
                          key={h}
                          onClick={() => setHours(h)}
                          className={`h-11 flex-1 rounded-lg border font-display text-lg transition-colors ${
                            hours === h ? "border-gold bg-gold/10 text-gold" : "border-border bg-background/40 text-muted-foreground"
                          }`}
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground">Notes</Label>
                    <Textarea value={notes} onChange={e => setNotes(e.target.value)} className="mt-1 bg-background/50 border-border" placeholder="Group size, anything we should know…" />
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-border bg-background/40 p-4">
                    <span className="flex items-center gap-2 text-sm text-muted-foreground"><Clock className="h-4 w-4" /> {hours} hr × ${PRICING.openGymHourly}</span>
                    <span className="font-display text-2xl font-bold gold-gradient-text">${total}</span>
                  </div>

                  <Button onClick={submit} disabled={book.isPending} className="w-full bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider">
                    {book.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Request Booking"}
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-10">
                <CheckCircle2 className="mx-auto h-12 w-12 text-gold" />
                <h3 className="mt-4 font-display text-2xl font-bold uppercase tracking-tight">Request In</h3>
                <p className="mt-2 text-sm text-muted-foreground max-w-sm mx-auto">
                  Staff will confirm your slot. You can pay your ${total} rental now or settle at the gym.
                </p>
                <a href={STRIPE_LINKS.openGym} target="_blank" rel="noreferrer" className="inline-block mt-6">
                  <Button className="bg-gold text-black hover:bg-gold/90 font-display uppercase tracking-wider">Pay ${total} Now</Button>
                </a>
                <button onClick={() => setDone(false)} className="block mx-auto mt-4 text-xs text-muted-foreground hover:text-foreground underline">
                  Book another slot
                </button>
              </div>
            )}
          </Card>
        </div>
      </section>
    </SiteLayout>
  );
}

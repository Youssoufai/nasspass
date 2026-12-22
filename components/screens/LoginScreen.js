"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, Lock, Mail, MapPin, RotateCcw, ShieldCheck, UserCog } from "lucide-react";
import { useLookups, useStore } from "@/lib/store";
import { ROLES } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { Logo, LogoMark } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Avatar } from "@/components/ui/Panel";
import { FullScreenLoader } from "@/components/layout/AppShell";
import { useToast } from "@/components/ui/Toast";

const DEMO_PASSWORD = "nasspass";

const DEMO_ACCOUNTS = [
  { id: "usr_aisha", icon: Building2 },
  { id: "usr_musa", icon: ShieldCheck },
  { id: "usr_tobi", icon: UserCog },
];

const WALKTHROUGH = [
  "Sign in as staff and register three visitors for today.",
  "Sign in as security at Main Gate (Gate A).",
  "Search a visitor by name, verify ID and approve entry.",
  "Print the generated pass. Later, record the exit.",
  "The visit appears in completed history and the audit log.",
];

export function LoginScreen() {
  const { ready, user, state, actions } = useStore();
  const { officeName, postName } = useLookups();
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && user) router.replace(ROLES[user.role].home);
  }, [ready, user, router]);

  if (!ready || user) return <FullScreenLoader />;

  const signIn = (userId) => {
    const res = actions.signIn(userId);
    if (!res.ok) return setError(res.error);
    router.push(ROLES[res.user.role].home);
  };

  const submit = (e) => {
    e.preventDefault();
    setError("");
    const u = state.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u || password !== DEMO_PASSWORD) return setError("Email or password is incorrect.");
    signIn(u.id);
  };

  const fill = (id) => {
    const u = state.users.find((x) => x.id === id);
    setEmail(u.email);
    setPassword(DEMO_PASSWORD);
    setError("");
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* Institutional panel */}
      <aside className="relative hidden overflow-hidden bg-navy-900 text-white lg:flex lg:flex-col">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "48px 48px" }}
          aria-hidden
        />
        <LogoMark size={520} tone="dark" className="pointer-events-none absolute -right-40 -bottom-28 opacity-[0.05]" />
        <div className="relative flex flex-1 flex-col px-14 py-12">
          <Logo tone="dark" size={36} />
          <div className="mt-auto max-w-md pb-6">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-500 uppercase">National Assembly Complex · Abuja</p>
            <h1 className="mt-4 font-serif text-[44px] leading-[1.08] font-semibold">Every visitor expected. Every entry accounted for.</h1>
            <p className="mt-5 text-[15px] leading-relaxed text-white/65">
              NassPass connects legislative offices and security posts. Staff register visitors in advance; officers verify, admit and issue passes at the gate, with every action recorded.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 text-sm">
            {[
              ["Register", "Authorised staff"],
              ["Verify & admit", "Security posts"],
              ["Audit", "Every action traced"],
            ].map(([a, b]) => (
              <div key={a} className="bg-navy-900 px-4 py-3.5">
                <p className="font-semibold">{a}</p>
                <p className="text-[13px] text-white/50">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Sign in */}
      <main className="flex flex-col bg-white">
        <div className="flex items-center justify-between border-b border-line px-6 py-4 lg:hidden">
          <Logo size={30} />
        </div>
        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
          <div className="w-full max-w-[420px]">
            <h2 className="font-serif text-[30px] font-semibold text-navy-900">Sign in</h2>
            <p className="mt-1 text-[15px] text-ink-muted">Use your official NassPass account.</p>

            <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
              <Field label="Official email" htmlFor="email">
                <Input id="email" type="email" icon={Mail} autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@nasspass.demo" />
              </Field>
              <Field label="Password" htmlFor="password">
                <Input id="password" type="password" icon={Lock} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
              </Field>
              {error && <p className="rounded-md border border-danger-700/20 bg-danger-50 px-3 py-2 text-[13px] text-danger-700" role="alert">{error}</p>}
              <Button type="submit" size="lg" className="w-full" iconRight={ArrowRight}>
                Sign in
              </Button>
            </form>

            <div className="mt-10">
              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-line" />
                <span className="text-[11px] font-semibold tracking-[0.14em] text-ink-subtle uppercase">Demonstration accounts</span>
                <span className="h-px flex-1 bg-line" />
              </div>
              <ul className="mt-4 space-y-2">
                {DEMO_ACCOUNTS.map(({ id, icon: Icon }) => {
                  const u = state.users.find((x) => x.id === id);
                  const scope = u.role === "staff" ? officeName(u.officeId) : u.role === "security" ? postName(u.postId) : "All offices and posts";
                  return (
                    <li key={id}>
                      <button
                        onClick={() => signIn(id)}
                        onFocus={() => fill(id)}
                        className={cn("group flex w-full items-center gap-3 rounded-lg border border-line px-3.5 py-3 text-left transition-colors hover:border-navy-700 hover:bg-navy-50/50")}
                      >
                        <Avatar name={u.name} size={38} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-ink">{u.name}</span>
                            <span className="rounded bg-navy-50 px-1.5 py-px text-[10px] font-semibold tracking-wide text-navy-700 uppercase">{ROLES[u.role].short}</span>
                          </span>
                          <span className="mt-0.5 flex items-center gap-1 truncate text-[13px] text-ink-muted">
                            {u.role === "security" ? <MapPin size={12} /> : <Icon size={12} />}
                            {scope}
                          </span>
                        </span>
                        <ArrowRight size={16} className="text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-navy-900" />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 text-center text-xs text-ink-subtle">
                Any demo account email works with password <span className="font-mono text-ink-muted">{DEMO_PASSWORD}</span>
              </p>
            </div>

            <details className="mt-8 rounded-lg border border-line bg-canvas/60 px-4 py-3 text-sm">
              <summary className="cursor-pointer font-semibold text-ink">Demonstration walkthrough</summary>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[13px] text-ink-muted">
                {WALKTHROUGH.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <button
                onClick={() => {
                  actions.resetDemo();
                  toast({ title: "Demo data reset", description: "Sample records restored to their starting state.", tone: "info" });
                }}
                className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy-700 hover:text-navy-900"
              >
                <RotateCcw size={13} /> Reset demo data
              </button>
            </details>
          </div>
        </div>
        <footer className="border-t border-line px-6 py-4 text-center text-xs text-ink-subtle">
          Restricted system. Access is monitored and recorded. Prototype with fictional data.
        </footer>
      </main>
    </div>
  );
}

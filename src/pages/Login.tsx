import { useState, type FormEvent } from "react";
import { Logo } from "@/components/Layout";
import { Button, Field, Input } from "@/components/ui";
import { useAuth } from "@/lib/auth";

export function Login() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setMessage("Password must be at least 8 characters.");
    setBusy(true);
    setMessage((await (mode === "signin" ? signIn : signUp)(email, password)) ?? null);
    setBusy(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#fbf7ff] via-[#f6f7fd] to-[#eef6ff] p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-xl shadow-violet-200/40 ring-1 ring-slate-200/70">
        <Logo />
        <h1 className="mt-6 text-2xl font-extrabold text-slate-900">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-1 text-sm text-slate-500">Track deals, contacts and revenue in one place.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="Email">
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
          </Field>
          <Field label="Password">
            <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </Field>
          {message && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{message}</p>}
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Sign up"}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">
          {mode === "signin" ? "New here?" : "Already have an account?"}{" "}
          <button
            className="font-semibold text-violet-700 hover:underline"
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setMessage(null);
            }}
          >
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}

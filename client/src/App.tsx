import { FormEvent, useMemo, useState } from "react";
import { Route, Switch, useLocation } from "wouter";
import "./index.css";

type View = "signin" | "signup" | "forgot";

const copy = {
  signin: {
    eyebrow: "AUTH-03 · IDENTITY",
    title: "Sign in to SBT",
    description: "Use your verified email and password to access buyer and seller workspaces.",
  },
  signup: {
    eyebrow: "AUTH-01 · VERIFICATION",
    title: "Create your SBT account",
    description: "One identity for buying, selling, organizations and future platform roles.",
  },
  forgot: {
    eyebrow: "AUTH-04 · RECOVERY",
    title: "Reset your password",
    description: "Enter your verified email and we’ll send a secure reset link.",
  },
} as const;

function SbtMark() {
  return (
    <div className="sbt-mark" aria-label="SBT — Sell Buy Trust">
      <img src="/assets/sbt-logo.png" alt="" />
      <span>SBT — Sell Buy Trust</span>
    </div>
  );
}

function StoryPanel() {
  return (
    <section className="story-panel" aria-label="SBT identity statement">
      <button className="story-logo" aria-label="SBT home" onClick={() => (window.location.href = "/app/home")}>
        <span className="logo-sbt">SBT</span>
        <span className="logo-rule" />
      </button>
      <div className="story-copy">
        <p className="eyebrow">SELL · BUY · TRUST</p>
        <h1>One identity.<br /><em>Many roles.</em></h1>
        <p className="story-description">SBT keeps buying and selling in one secure account while authorization determines exactly what you can access.</p>
        <div className="proof-points">
          <p><span>✓</span> Role-based access with organization and store scope</p>
          <p><span>✓</span> Verification-first seller ecosystem</p>
        </div>
      </div>
      <p className="story-caption">SELL · BUY · TRUST / IDENTITY LAYER</p>
    </section>
  );
}

function Field({ label, id, type = "text", placeholder, value, onChange, autoComplete }: { label: string; id: string; type?: string; placeholder: string; value: string; onChange: (value: string) => void; autoComplete?: string }) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <input id={id} type={type} placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} autoComplete={autoComplete} />
    </label>
  );
}

function AuthPanel() {
  const [location, setLocation] = useLocation();
  const [view, setView] = useState<View>(location === "/signup" ? "signup" : location === "/forgot-password" ? "forgot" : "signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mobile, setMobile] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [status, setStatus] = useState("");

  const content = copy[view];
  const isValidEmail = useMemo(() => /\S+@\S+\.\S+/.test(email), [email]);

  const changeView = (next: View) => {
    setView(next);
    setStatus("");
    setLocation(next === "signup" ? "/auth/create-account" : next === "forgot" ? "/auth/forgot-password" : "/app/home");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setStatus("");
    if (!isValidEmail) return setStatus("Enter a valid email address to continue.");
    if (view === "signin" && password.length < 8) return setStatus("Password must be at least 8 characters.");
    if (view === "signup" && (!name.trim() || !mobile.trim() || password.length < 8 || password !== confirm || !terms)) return setStatus("Add your details, accept the terms, and make both passwords match.");
    if (view === "forgot") return setStatus(`A secure reset link is ready for ${email}.`);
    if (view === "signup") return setStatus("Your account details are ready. Verify your email to continue.");
    setStatus("Signed in successfully. Your buyer and seller workspaces are ready.");
  };

  return (
    <section className="auth-panel">
      <div className="auth-panel-inner">
        <SbtMark />
        <div className="auth-card" key={view}>
          <p className="auth-eyebrow">{content.eyebrow}</p>
          <h2>{content.title}</h2>
          <p className="auth-description">{content.description}</p>
          <form onSubmit={submit} noValidate>
            {view === "signup" && <Field label="Full name" id="account-name" placeholder="Your name" value={name} onChange={setName} autoComplete="name" />}
            <Field label="Email address" id="account-email" type="email" placeholder="you@example.com" value={email} onChange={setEmail} autoComplete="email" />
            {view !== "forgot" && <Field label="Password" id="account-password" type="password" placeholder="At least 8 characters" value={password} onChange={setPassword} autoComplete={view === "signup" ? "new-password" : "current-password"} />}
            {view === "signup" && <Field label="Mobile number" id="account-mobile" placeholder="+91 98765 43210" value={mobile} onChange={setMobile} autoComplete="tel" />}
            {view === "signup" && <Field label="Confirm password" id="account-confirm" type="password" placeholder="Repeat your password" value={confirm} onChange={setConfirm} autoComplete="new-password" />}
            {view === "signup" && <label className="terms"><input type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} /> <span>I agree to the SBT account terms and identity verification flow.</span></label>}
            <button className="primary-button" type="submit">{view === "signin" ? "Sign in" : view === "signup" ? "Create account" : "Send reset link"}<span aria-hidden="true">→</span></button>
          </form>
          {status && <p className="status" role="status">{status}</p>}
          <div className="auth-links">
            {view === "signin" && <button onClick={() => changeView("forgot")}>Forgot password?</button>}
            {view !== "signin" && <button onClick={() => changeView("signin")}>Back to sign in</button>}
          </div>
          {view === "signin" && <p className="switch-copy">New to SBT? <button onClick={() => changeView("signup")}>Create account</button></p>}
        </div>
      </div>
      <div className="maker-badge"><span>✣</span> Made with Manus</div>
    </section>
  );
}

function Portal() {
  return <main className="portal"><StoryPanel /><AuthPanel /></main>;
}

export default function App() {
  return <Switch><Route path="/" component={Portal} /><Route path="/app/home" component={Portal} /><Route path="/signup" component={Portal} /><Route path="/auth/create-account" component={Portal} /><Route path="/forgot-password" component={Portal} /><Route path="/auth/forgot-password" component={Portal} /><Route component={Portal} /></Switch>;
}

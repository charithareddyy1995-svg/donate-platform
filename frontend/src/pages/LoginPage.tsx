import { useState } from "react";

import { loginAccount, registerAccount, resetPassword, sendOtpCode } from "../api/client";
import type { AuthUser } from "../types/listing";

interface LoginPageProps {
  onSuccess: (user: AuthUser) => void;
}

export function LoginPage({ onSuccess }: LoginPageProps) {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [authMethod, setAuthMethod] = useState<"password" | "otp">("password");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpInfo, setOtpInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSendOtp() {
    setError("");
    setOtpInfo("");
    try {
      const res = await sendOtpCode(identifier);
      setOtpInfo(`OTP sent! (Local test code: ${res.dev_otp})`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not send OTP");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      if (mode === "forgot") {
        const res = await resetPassword({ identifier, otp, new_password: password });
        setOtpInfo(res.message);
        setMode("login");
        setAuthMethod("password");
        setOtp("");
        return;
      }

      const user =
        mode === "login"
          ? await loginAccount({
              identifier,
              password: authMethod === "password" ? password : "",
              otp: authMethod === "otp" ? otp : "",
            })
          : await registerAccount({
              identifier,
              password,
              name,
              otp,
            });
      onSuccess(user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="action-box" style={{ maxWidth: 420, margin: "12px auto" }}>
      <h2 style={{ margin: 0, color: "#1e4d3b" }}>
        {mode === "login"
          ? "Sign in to Continue"
          : mode === "register"
            ? "Create Account"
            : "Reset Password"}
      </h2>
      <p className="meta" style={{ marginTop: 0 }}>
        Use your Email address or 10-digit Phone number
      </p>

      {mode === "login" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <button
            type="button"
            className={`btn ${authMethod === "password" ? "btn-primary" : ""}`}
            onClick={() => setAuthMethod("password")}
          >
            With Password
          </button>
          <button
            type="button"
            className={`btn ${authMethod === "otp" ? "btn-primary" : ""}`}
            onClick={() => setAuthMethod("otp")}
          >
            With OTP
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10 }}>
        {mode === "register" && (
          <input
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ padding: 10, borderRadius: 8, border: "1px solid #d5e3db" }}
          />
        )}

        <input
          required
          placeholder="Email or 10-digit Phone number"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #d5e3db" }}
        />

        {(mode === "register" || mode === "forgot" || authMethod === "password") && (
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              placeholder={mode === "forgot" ? "New password (min 6 chars)" : "Password (min 6 chars)"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 64px 10px 10px",
                borderRadius: 8,
                border: "1px solid #d5e3db",
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              style={{
                position: "absolute",
                right: 10,
                background: "none",
                border: "none",
                color: "#2e6f56",
                fontWeight: 700,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        )}

        {(mode === "register" || mode === "forgot" || authMethod === "otp") && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8 }}>
            <input
              required={mode === "forgot" || authMethod === "otp"}
              placeholder={mode === "register" ? "OTP (optional)" : "Enter 6-digit OTP"}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              style={{ padding: 10, borderRadius: 8, border: "1px solid #d5e3db" }}
            />
            <button type="button" className="btn btn-sage" onClick={handleSendOtp}>
              Send OTP
            </button>
          </div>
        )}

        {otpInfo && <p style={{ margin: 0, fontSize: 12, color: "#1e4d3b" }}>{otpInfo}</p>}
        {error && <p style={{ margin: 0, fontSize: 13, color: "#b91c1c" }}>{error}</p>}

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting
            ? "Please wait..."
            : mode === "login"
              ? "Login"
              : mode === "register"
                ? "Create Account"
                : "Update Password"}
        </button>
      </form>

      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <button
          type="button"
          className="link-btn"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
            setOtpInfo("");
          }}
        >
          {mode === "login" ? "New here? Create an account" : "Back to Login"}
        </button>

        {mode === "login" && (
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setMode("forgot");
              setError("");
              setOtpInfo("");
            }}
          >
            Forgot Password?
          </button>
        )}
      </div>
    </section>
  );
}

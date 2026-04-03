"use client";

import { useState, useEffect, useCallback } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Phone,
  Wallet,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { toast } from "sonner";
import Link from "next/link";
import { Suspense } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"input" | "otp">("input");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [otpType, setOtpType] = useState<"email" | "phone">("email");
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (resendTimer > 0) {
      const t = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendTimer]);

  const sendEmailOtp = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-email-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setStep("otp");
      setOtpType("email");
      setResendTimer(30);
      
      if (data.devOtp) {
        toast.loading("Waiting for email delivery...", { id: "dev-otp" });
        setTimeout(() => {
          toast.dismiss("dev-otp");
          toast("New Email from SmartSpend", {
            description: `Your login OTP is ${data.devOtp}`,
            duration: 10000,
            icon: "✉️",
            style: { border: "1px solid rgba(139, 92, 246, 0.5)", background: "rgba(20, 20, 25, 0.9)", backdropFilter: "blur(10px)" }
          });
        }, 1500);
      } else {
        toast.success("OTP sent to your email");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  }, [email]);

  const sendPhoneOtp = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-sms-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setStep("otp");
      setOtpType("phone");
      setResendTimer(30);
      
      if (data.devOtp) {
        toast.loading("Waiting for SMS delivery...", { id: "dev-otp" });
        setTimeout(() => {
          toast.dismiss("dev-otp");
          toast("New Message", {
            description: `Your SmartSpend OTP is ${data.devOtp}`,
            duration: 10000,
            icon: "💬",
            style: { border: "1px solid #10b981", background: "rgba(20, 25, 20, 0.9)", backdropFilter: "blur(10px)" }
          });
        }, 1200);
      } else {
        toast.success("OTP sent to your phone");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (otp.length !== 6) return;
    if (attempts >= 3) {
      toast.error("Maximum attempts exceeded. Please request a new OTP.");
      return;
    }

    setLoading(true);
    setAttempts((a) => a + 1);

    try {
      const endpoint =
        otpType === "email"
          ? "/api/auth/verify-email-otp"
          : "/api/auth/verify-sms-otp";
      const payload =
        otpType === "email" ? { email, otp } : { phone, otp };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!data.success) throw new Error(data.error);

      // Sign in with credentials
      const result = await signIn(
        otpType === "email" ? "email-otp" : "phone-otp",
        {
          redirect: false,
          ...(otpType === "email" ? { email } : { phone }),
          otp,
        }
      );

      if (result?.error) throw new Error(result.error);

      toast.success("Welcome to SmartSpend!");
      router.push(callbackUrl);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification failed");
      setOtp("");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    setOtp("");
    setAttempts(0);
    if (otpType === "email") {
      await sendEmailOtp();
    } else {
      await sendPhoneOtp();
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#07070A] px-4">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-violet-600/8 blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <Link href="/" className="mb-8 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/20">
            <Wallet className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            Smart<span className="text-violet-400">Spend</span>
          </span>
        </Link>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/[0.06] bg-[#0E0E14]/80 p-8 shadow-2xl backdrop-blur-xl"
        >
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-white">
              {mode === "login" ? "Welcome back" : "Create an account"}
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              {mode === "login"
                ? "Sign in to your SmartSpend account"
                : "Join SmartSpend to optimize your credit cards"}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {step === "input" ? (
              <motion.div
                key="input"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                {/* Google */}
                <Button
                  variant="outline"
                  className="mb-6 w-full h-12 border-white/10 bg-white/[0.03] text-zinc-200 hover:bg-white/[0.06] hover:text-white"
                  onClick={() => signIn("google", { callbackUrl })}
                >
                  <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                  Continue with Google
                </Button>

                <div className="relative mb-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/[0.06]" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-[#0E0E14] px-3 text-zinc-600">
                      Or continue with
                    </span>
                  </div>
                </div>

                <Tabs defaultValue="email" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 bg-white/[0.03] border border-white/[0.06]">
                    <TabsTrigger
                      value="email"
                      className="data-[state=active]:bg-violet-600 data-[state=active]:text-white text-zinc-400"
                    >
                      <Mail className="mr-1.5 h-4 w-4" /> Email
                    </TabsTrigger>
                    <TabsTrigger
                      value="phone"
                      className="data-[state=active]:bg-violet-600 data-[state=active]:text-white text-zinc-400"
                    >
                      <Phone className="mr-1.5 h-4 w-4" /> Phone
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="email" className="mt-4">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="email" className="text-zinc-400 text-sm">
                          Email address
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="mt-1.5 h-11 border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600 focus:border-violet-500 focus:ring-violet-500/20"
                        />
                      </div>
                      <Button
                        className="w-full h-11 bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0"
                        onClick={sendEmailOtp}
                        disabled={!email || loading}
                      >
                        {loading ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <ArrowRight className="mr-2 h-4 w-4" />
                        )}
                        Send OTP
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="phone" className="mt-4">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="phone" className="text-zinc-400 text-sm">
                          Phone number
                        </Label>
                        <div className="mt-1.5 flex gap-2">
                          <div className="flex h-11 w-16 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-sm text-zinc-400">
                            +91
                          </div>
                          <Input
                            id="phone"
                            type="tel"
                            placeholder="9876543210"
                            maxLength={10}
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                            className="h-11 flex-1 border-white/10 bg-white/[0.03] text-white placeholder:text-zinc-600 focus:border-violet-500"
                          />
                        </div>
                      </div>
                      <Button
                        className="w-full h-11 bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0"
                        onClick={sendPhoneOtp}
                        disabled={phone.length !== 10 || loading}
                      >
                        {loading ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <ArrowRight className="mr-2 h-4 w-4" />
                        )}
                        Send OTP
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>
              </motion.div>
            ) : (
              <motion.div
                key="otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="text-center"
              >
                <div className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-violet-500/10">
                  {otpType === "email" ? (
                    <Mail className="h-6 w-6 text-violet-400" />
                  ) : (
                    <Phone className="h-6 w-6 text-violet-400" />
                  )}
                </div>
                <p className="mb-1 text-sm text-zinc-400">OTP sent to</p>
                <p className="mb-6 text-sm font-medium text-white">
                  {otpType === "email" ? email : `+91 ${phone}`}
                </p>

                <div className="flex justify-center mb-6">
                  <InputOTP
                    maxLength={6}
                    value={otp}
                    onChange={setOtp}
                  >
                    <InputOTPGroup>
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <InputOTPSlot
                          key={i}
                          index={i}
                          className="border-white/10 bg-white/[0.03] text-white text-lg h-12 w-11"
                        />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </div>

                <p className="mb-4 text-xs text-zinc-600">
                  {attempts > 0 && `Attempt ${attempts}/3 · `}
                  Expires in 5 minutes
                </p>

                <Button
                  className="w-full h-11 bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0"
                  onClick={verifyOtp}
                  disabled={otp.length !== 6 || loading || attempts >= 3}
                >
                  {loading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    mode === "login" ? "Verify & Sign In" : "Verify & Sign Up"
                  )}
                </Button>

                <div className="mt-4 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setStep("input");
                      setOtp("");
                      setAttempts(0);
                    }}
                    className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={resendOtp}
                    disabled={resendTimer > 0}
                    className="text-xs text-violet-400 hover:text-violet-300 transition-colors disabled:text-zinc-600"
                  >
                    {resendTimer > 0
                      ? `Resend in ${resendTimer}s`
                      : "Resend OTP"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {step === "input" && (
          <p className="mt-6 text-center text-sm text-zinc-400">
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            <button
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>
        )}

        <p className="mt-6 text-center text-xs text-zinc-600">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-[#07070A]">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}

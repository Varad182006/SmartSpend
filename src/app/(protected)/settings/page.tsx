"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { motion } from "framer-motion";
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Sparkles,
  Trash2,
  Loader2,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import type { PreferencesInput } from "@/lib/validations";

export default function SettingsPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [prefs, setPrefs] = useState<PreferencesInput>({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    recommendationMode: "detailed",
    currency: "INR",
    darkMode: true,
  });

  useEffect(() => {
    fetch("/api/user/preferences")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data) setPrefs(d.data);
      })
      .catch(() => {});
  }, []);

  const savePreferences = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/user/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prefs),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      toast.success("Preferences saved!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setLoading(false);
    }
  };

  const deleteAccount = async () => {
    if (!confirm("Are you sure you want to delete your account? This action cannot be undone.")) return;
    if (!confirm("This will permanently delete all your cards, recommendations, and data. Continue?")) return;

    setDeleteLoading(true);
    try {
      const res = await fetch("/api/user/account", { method: "DELETE" });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      toast.success("Account deleted");
      signOut({ callbackUrl: "/" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <SettingsIcon className="h-6 w-6 text-zinc-400" /> Settings
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manage your account and preferences
        </p>
      </div>

      <div className="space-y-8">
        {/* Profile */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6"
        >
          <h2 className="mb-4 text-base font-semibold text-white flex items-center gap-2">
            <User className="h-4 w-4 text-violet-400" /> Profile
          </h2>
          <div className="space-y-4">
            <div>
              <Label className="text-zinc-400 text-sm">Name</Label>
              <Input
                value={session?.user?.name || ""}
                disabled
                className="mt-1.5 border-white/10 bg-white/[0.02] text-zinc-400"
              />
            </div>
            <div>
              <Label className="text-zinc-400 text-sm">Email</Label>
              <Input
                value={session?.user?.email || ""}
                disabled
                className="mt-1.5 border-white/10 bg-white/[0.02] text-zinc-400"
              />
            </div>
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6"
        >
          <h2 className="mb-4 text-base font-semibold text-white flex items-center gap-2">
            <Bell className="h-4 w-4 text-amber-400" /> Notifications
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-200">Email Notifications</p>
                <p className="text-xs text-zinc-600">Receive weekly digest and alerts</p>
              </div>
              <Switch
                checked={prefs.emailNotifications}
                onCheckedChange={(v) => setPrefs({ ...prefs, emailNotifications: v })}
              />
            </div>
            <Separator className="bg-white/[0.06]" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-200">Push Notifications</p>
                <p className="text-xs text-zinc-600">Browser push for urgent opportunities</p>
              </div>
              <Switch
                checked={prefs.pushNotifications}
                onCheckedChange={(v) => setPrefs({ ...prefs, pushNotifications: v })}
              />
            </div>
            <Separator className="bg-white/[0.06]" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-200">SMS Notifications</p>
                <p className="text-xs text-zinc-600">Receive alerts via SMS</p>
              </div>
              <Switch
                checked={prefs.smsNotifications}
                onCheckedChange={(v) => setPrefs({ ...prefs, smsNotifications: v })}
              />
            </div>
          </div>
        </motion.div>

        {/* AI Preferences */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6"
        >
          <h2 className="mb-4 text-base font-semibold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan-400" /> AI Preferences
          </h2>
          <div>
            <Label className="text-zinc-400 text-sm">Recommendation Mode</Label>
            <Select
              value={prefs.recommendationMode}
              onValueChange={(v) =>
                setPrefs({ ...prefs, recommendationMode: v as "detailed" | "quick" })
              }
            >
              <SelectTrigger className="mt-1.5 border-white/10 bg-white/[0.03] text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#1A1A22] border-white/10">
                <SelectItem value="detailed" className="text-zinc-200 focus:bg-white/[0.06]">
                  Detailed (full analysis with alternatives)
                </SelectItem>
                <SelectItem value="quick" className="text-zinc-200 focus:bg-white/[0.06]">
                  Quick (best card only)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Save */}
        <Button
          onClick={savePreferences}
          disabled={loading}
          className="w-full h-11 bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0"
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save Preferences
        </Button>

        {/* Danger Zone */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6"
        >
          <h2 className="mb-2 text-base font-semibold text-red-300 flex items-center gap-2">
            <Trash2 className="h-4 w-4" /> Danger Zone
          </h2>
          <p className="mb-4 text-sm text-zinc-500">
            Permanently delete your account and all associated data.
          </p>
          <Button
            variant="outline"
            onClick={deleteAccount}
            disabled={deleteLoading}
            className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300"
          >
            {deleteLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="mr-2 h-4 w-4" />
            )}
            Delete Account
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

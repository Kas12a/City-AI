import React, { useState } from "react";
import {
  User,
  GoogleAuthProvider,
  linkWithPopup,
  EmailAuthProvider,
  linkWithCredential,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import {
  UserPlus,
  Mail,
  Chrome,
  AlertCircle,
  X,
  CheckCircle2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { auth } from "../lib/firebase";

interface AuthUpgradeProps {
  user: User | null;
}

export function AuthUpgrade({ user }: AuthUpgradeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [method, setMethod] = useState<"none" | "email">("none");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!user || !user.isAnonymous) return null;

  if (isSuccess) {
    return (
      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex items-center justify-between mt-8">
        <div className="flex items-center gap-3 text-emerald-400">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-bold text-sm">
            Account created successfully! Your progress is safe.
          </span>
        </div>
      </div>
    );
  }

  const handleGoogleUpgrade = async () => {
    setIsLoading(true);
    setError("");
    try {
      const provider = new GoogleAuthProvider();
      await linkWithPopup(user, provider);
      setIsSuccess(true);
      setIsOpen(false);
    } catch (err: any) {
      if (err.code === "auth/credential-already-in-use") {
        setError("This Google account is already linked to another account.");
      } else {
        setError("Failed to link with Google. Please try again.");
      }
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailUpgrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const credential = EmailAuthProvider.credential(email, password);
      await linkWithCredential(user, credential);
      setIsSuccess(true);
      setIsOpen(false);
    } catch (err: any) {
      if (err.code === "auth/email-already-in-use") {
        setError(
          "This email is already in use. Try signing in or use another email.",
        );
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
      } else {
        setError("Failed to create account. Please try again.");
      }
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between mt-8">
        <div className="flex items-center gap-3 text-slate-300">
          <UserPlus className="w-5 h-5 text-teal-400" />
          <span className="font-medium text-sm">
            Create an account to save your progress across devices.
          </span>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors border border-white/5"
        >
          Sign Up
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900 border border-slate-700 rounded-2xl p-6 mt-8 relative"
    >
      <button
        onClick={() => setIsOpen(false)}
        className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="mb-6">
        <h3 className="text-xl font-bold text-white mb-2">
          Save your progress
        </h3>
        <p className="text-slate-400 text-sm">
          Create a free account to ensure you never lose your learning history.
        </p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-lg mb-4 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {method === "none" && (
        <div className="space-y-3">
          <button
            onClick={handleGoogleUpgrade}
            disabled={isLoading}
            className="w-full bg-white text-slate-900 hover:bg-slate-100 flex items-center justify-center gap-3 px-4 py-3 rounded-xl font-bold transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <span className="animate-spin text-xl">◌</span>
            ) : (
              <Chrome className="w-5 h-5" />
            )}
            Continue with Google
          </button>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-slate-800"></div>
            <span className="flex-shrink-0 mx-4 text-slate-500 text-sm font-medium">
              or
            </span>
            <div className="flex-grow border-t border-slate-800"></div>
          </div>

          <button
            onClick={() => setMethod("email")}
            className="w-full bg-slate-800 text-white hover:bg-slate-700 flex items-center justify-center gap-3 px-4 py-3 rounded-xl font-bold transition-colors border border-white/5"
          >
            <Mail className="w-5 h-5 text-teal-400" />
            Continue with Email
          </button>
        </div>
      )}

      {method === "email" && (
        <form onSubmit={handleEmailUpgrade} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all"
              placeholder="••••••••"
            />
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={() => {
                setMethod("none");
                setError("");
              }}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-xl transition-colors"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold py-3 rounded-xl transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
            >
              {isLoading ? (
                <span className="animate-spin text-xl">◌</span>
              ) : (
                "Sign Up"
              )}
            </button>
          </div>
        </form>
      )}
    </motion.div>
  );
}

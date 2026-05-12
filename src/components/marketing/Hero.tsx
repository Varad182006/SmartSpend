"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Plasma from "@/components/shared/Plasma";

export function Hero() {
  return (
    <section className="relative overflow-hidden w-full h-[600px] flex items-center justify-center">
      {/* Plasma Background */}
      <div className="absolute inset-0 z-0 flex items-center justify-center">
        <div style={{ width: '100%', height: '600px', position: 'relative' }}>
          <Plasma
            color="#560a67ff"
            speed={1.2}
            direction="forward"
            scale={1.1}
            opacity={0.8}
            mouseInteractive={false}
          />
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
              Turn every spend into{" "}
              <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Savings
              </span>{" "}
              with us
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-zinc-300 sm:text-xl">
              SmartSpend analyzes all your credit cards in real-time and tells you
              exactly which one to use for maximum rewards on every purchase.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
          >
            <Button
              size="lg"
              className="h-13 w-full bg-gradient-to-r from-violet-600 to-purple-600 px-8 text-base font-semibold text-white shadow-xl shadow-violet-500/25 hover:shadow-violet-500/40 transition-all border-0 sm:w-auto"
              asChild
            >
              <Link href="/login">
                Start Optimizing Free
              </Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-13 w-full border-white/10 px-8 text-base text-zinc-300 hover:bg-white/[0.04] sm:w-auto"
              asChild
            >
              <Link href="#features">
                See How It Works
              </Link>
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";

export const testimonials = [
  {
    name: "Priya Sharma",
    role: "Software Engineer, Bangalore",
    content: "SmartSpend helped me earn ₹24,000 more in cashback last year. The AI recommendations are incredibly accurate!",
    avatar: "PS",
    gradient: "from-violet-500 to-purple-600",
  },
  {
    name: "Rahul Mehta",
    role: "Business Owner, Mumbai",
    content: "I have 6 credit cards and always used the wrong one. SmartSpend saved me over ₹50,000 in missed rewards.",
    avatar: "RM",
    gradient: "from-cyan-500 to-blue-600",
  },
  {
    name: "Anita Patel",
    role: "Marketing Manager, Delhi",
    content: "The milestone alerts alone are worth it. I never miss a spend target bonus anymore.",
    avatar: "AP",
    gradient: "from-emerald-500 to-green-600",
  },
  {
    name: "Vikram Nair",
    role: "CA & Financial Advisor, Pune",
    content: "As a financial advisor I recommend SmartSpend to all my clients. Maximizing card benefits has never been this effortless.",
    avatar: "VN",
    gradient: "from-amber-500 to-orange-600",
  },
  {
    name: "Sneha Reddy",
    role: "Product Manager, Hyderabad",
    content: "I was leaving ₹8,000/month in rewards unclaimed. SmartSpend fixed that in 5 minutes. Game changer!",
    avatar: "SR",
    gradient: "from-pink-500 to-rose-600",
  },
  {
    name: "Arjun Kapoor",
    role: "Freelancer, Chennai",
    content: "The AI knows my spending habits better than I do. It always picks the right card — travel miles, cashback, or points.",
    avatar: "AK",
    gradient: "from-indigo-500 to-violet-600",
  },
  {
    name: "Divya Krishnan",
    role: "Doctor, Kochi",
    content: "Completely replaced my manual card-tracking spreadsheet. The opportunity alerts remind me of expiring points before I lose them.",
    avatar: "DK",
    gradient: "from-teal-500 to-cyan-600",
  },
  {
    name: "Rohan Joshi",
    role: "Investment Banker, Mumbai",
    content: "Finally an app that respects the complexity of premium credit cards. SmartSpend handles my 8 cards flawlessly.",
    avatar: "RJ",
    gradient: "from-yellow-500 to-amber-600",
  },
  {
    name: "Meera Iyer",
    role: "UX Designer, Bangalore",
    content: "Beautiful UI and incredibly smart. I love how it breaks down exactly why one card beats another for every transaction.",
    avatar: "MI",
    gradient: "from-fuchsia-500 to-pink-600",
  },
];

export function TestimonialsSection() {
  return (
    <section className="border-t border-white/[0.04] bg-white/[0.01] py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-4 text-center text-3xl font-bold text-white"
        >
          Loved by <span className="text-violet-400">thousands</span> of users
        </motion.h2>
        <p className="mb-12 text-center text-zinc-500 text-sm">Real feedback from real SmartSpend users across India</p>
      </div>
      
      {/* Row 1 — scrolls left */}
      <div className="relative mb-4">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-[#07070A] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-[#07070A] to-transparent" />
        <div className="animate-marquee-reviews flex gap-4">
          {[...testimonials.slice(0, 5), ...testimonials.slice(0, 5)].map((t, i) => (
            <TestimonialCard key={`row1-${i}`} testimonial={t} />
          ))}
        </div>
      </div>
      
      {/* Row 2 — scrolls right */}
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-[#07070A] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-[#07070A] to-transparent" />
        <div className="animate-marquee-reviews-reverse flex gap-4">
          {[...testimonials.slice(4), ...testimonials.slice(0, 4), ...testimonials.slice(4), ...testimonials.slice(0, 4)].map((t, i) => (
            <TestimonialCard key={`row2-${i}`} testimonial={t} />
          ))}
        </div>
      </div>

      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        @keyframes marquee-reverse {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0%); }
        }
        .animate-marquee-reviews {
          animation: marquee 25s linear infinite;
        }
        .animate-marquee-reviews-reverse {
          animation: marquee-reverse 30s linear infinite;
        }
        .animate-marquee-reviews:hover,
        .animate-marquee-reviews-reverse:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}

function TestimonialCard({ testimonial }: { testimonial: any }) {
  return (
    <div className="w-80 flex-shrink-0 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 hover:border-white/[0.12] hover:bg-white/[0.04] transition-all">
      <div className="mb-3 flex gap-0.5">
        {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />)}
      </div>
      <p className="text-sm leading-relaxed text-zinc-300">&ldquo;{testimonial.content}&rdquo;</p>
      <div className="mt-4 flex items-center gap-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${testimonial.gradient} text-xs font-bold text-white flex-shrink-0`}>
          {testimonial.avatar}
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{testimonial.name}</p>
          <p className="text-xs text-zinc-500">{testimonial.role}</p>
        </div>
      </div>
    </div>
  );
}

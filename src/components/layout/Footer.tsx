import Link from "next/link";
import { Wallet, Mail, Phone, MapPin } from "lucide-react";

const faqs = [
  {
    question: "How does SmartSpend AI work?",
    answer: "Our AI engine analyzes your credit cards and spending categories to suggest the best card for maximum rewards, taking into account rules, limits, and your past spending."
  },
  {
    question: "Is my financial data secure?",
    answer: "Yes, we use bank-level encryption. We do not store your actual credit card numbers, just the card variants you select in your vault."
  },
  {
    question: "Can I manage multiple cards?",
    answer: "Absolutely! SmartSpend is designed for multi-card users. You can add as many credit cards as you want to your smart vault."
  }
];

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#0A0A0F]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
          {/* Brand & Contact */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/20">
                <Wallet className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">
                Smart<span className="text-violet-400">Spend</span>
              </span>
            </div>
            <p className="text-sm text-zinc-400 max-w-xs">
              Turn every spend into savings. The smartest AI-powered credit card optimizer for Indians.
            </p>
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-white">Contact Us</h4>
              <div className="flex items-center gap-3 text-sm text-zinc-400">
                <Mail className="h-4 w-4 text-violet-400" />
                <a href="mailto:support@smartspend.in" className="hover:text-violet-300">support@smartspend.in</a>
              </div>
              <div className="flex items-center gap-3 text-sm text-zinc-400">
                <Phone className="h-4 w-4 text-violet-400" />
                <a href="tel:+919876543210" className="hover:text-violet-300">+91 98765 43210</a>
              </div>
              <div className="flex items-start gap-3 text-sm text-zinc-400">
                <MapPin className="h-4 w-4 text-violet-400 mt-0.5" />
                <span>Level 5, WeWork Galaxy,<br />Residency Rd, Bangalore</span>
              </div>
            </div>
          </div>

          {/* Quick Links & Legal */}
          <div className="grid grid-cols-2 gap-8 lg:col-span-1">
            <div className="space-y-6">
              <h4 className="text-sm font-semibold text-white">Product</h4>
              <ul className="space-y-4">
                <li><Link href="#features" className="text-sm text-zinc-400 hover:text-white transition-colors">Features</Link></li>
                <li><Link href="/simulator" className="text-sm text-zinc-400 hover:text-white transition-colors">Simulator</Link></li>
                <li><Link href="/vault" className="text-sm text-zinc-400 hover:text-white transition-colors">Card Vault</Link></li>
              </ul>
            </div>
            <div className="space-y-6">
              <h4 className="text-sm font-semibold text-white">Legal</h4>
              <ul className="space-y-4">
                <li><Link href="#" className="text-sm text-zinc-400 hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="#" className="text-sm text-zinc-400 hover:text-white transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>

          {/* FAQs */}
          <div className="lg:col-span-1 space-y-6">
            <h4 className="text-sm font-semibold text-white">Frequently Asked Questions</h4>
            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <div key={i} className="rounded-xl bg-white/[0.02] border border-white/[0.04] p-4">
                  <h5 className="text-sm font-medium text-zinc-200 mb-2">{faq.question}</h5>
                  <p className="text-xs text-zinc-500 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 flex flex-col items-center justify-between border-t border-white/[0.06] pt-8 sm:flex-row gap-4">
          <p className="text-xs text-zinc-600">
            © {new Date().getFullYear()} SmartSpend Technologies. All rights reserved.
          </p>
          <div className="flex gap-4 text-xs text-zinc-600">
            Made with ❤️ in India
          </div>
        </div>
      </div>
    </footer>
  );
}

import { Mail, MessageSquareText } from "lucide-react";
import { navLinks, site, whatsappUrl } from "@/lib/siteConfig";

/** Clean dark footer. Server Component — contact details come from siteConfig. */
export default function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-black px-5 py-14 sm:px-8 lg:py-20">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-white"
          >
            <span aria-hidden="true" className="size-2 rounded-full bg-white" />
            {site.name}
          </a>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/55">
            {site.tagline}. SaaS for the school office — and custom software for everything else.
          </p>
        </div>

        <nav aria-label="Footer">
          <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-white/40">Explore</h3>
          <ul className="mt-4 space-y-3">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-sm text-white/70 transition-colors hover:text-white"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-white/40">Contact</h3>
          <ul className="mt-4 space-y-3">
            <li>
              <a
                href={`mailto:${site.contact.email}`}
                className="inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-white"
              >
                <Mail className="size-4" aria-hidden="true" />
                {site.contact.email}
              </a>
            </li>
            <li>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-white"
              >
                <MessageSquareText className="size-4" aria-hidden="true" />
                WhatsApp us
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-6xl flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:justify-between">
        <p>{site.name}. All rights reserved.</p>
        <p>School SaaS · Custom School Software · Pilot in 14 days</p>
      </div>
    </footer>
  );
}

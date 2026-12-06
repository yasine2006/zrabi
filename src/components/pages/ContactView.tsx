"use client";

import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { getSupportWhatsAppLink } from "@/lib/whatsapp";

export function ContactView() {
  const { locale, t } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const whatsapp = getSupportWhatsAppLink({
    locale,
    message:
      locale === "ar"
        ? "مرحباً تعاونية تنكرا أطلس، أود التواصل معكم."
        : locale === "en"
          ? "Hello Cooperative Tanakra Atlas, I would like to get in touch."
          : "Bonjour Cooperative Tanakra Atlas, je souhaite vous contacter.",
  });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = encodeURIComponent(
      `Nom: ${name}\nE-mail: ${email}\nMessage: ${message}`,
    );
    window.open(`${whatsapp}&text=${text}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="min-h-screen">
      {/* Header Hero */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden border-b border-line/70 bg-ink text-white lg:h-[640px] lg:min-h-0">
        <Image
          src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=2000&q=85"
          alt="Art de vivre et artisanat marocain"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/80 to-ink/40" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-transparent to-black/50" />
        <div className="pointer-events-none absolute inset-0 bg-zellige opacity-20 mix-blend-overlay" />
        <div className="container-page relative z-10 flex flex-col items-center py-16 text-center sm:py-24 lg:py-10">
          <nav
            aria-label={t("Fil d’Ariane", "Breadcrumb", "مسار التنقل")}
            className="flex items-center justify-center gap-2 text-[0.66rem] uppercase tracking-[0.2em] text-white/60"
          >
            <Link href="/" className="transition hover:text-gold">
              {t("Accueil", "Home", "الرئيسية")}
            </Link>
            <span>/</span>
            <span className="text-gold">{t("Contact", "Contact", "اتصل بنا")}</span>
          </nav>

          <div className="mt-8 max-w-2xl">
            <h1 className="mx-auto max-w-3xl text-balance font-serif text-[2.9rem] font-semibold leading-[1.02] tracking-[-0.035em] text-white sm:text-[4.2rem]">
              {t("Une question ? Écrivez-nous.", "A question? Write to us.", "هل لديك سؤال؟ اكتب لنا.")}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-sm leading-[1.8] text-white/80 sm:text-base">
              {t(
                "Nous répondons personnellement, sous 24 heures par WhatsApp ou e-mail.",
                "We reply personally, within 24 hours via WhatsApp or email.",
                "نجيب شخصياً، خلال 24 ساعة عبر واتساب أو البريد الإلكتروني.",
              )}
            </p>
          </div>
        </div>
      </section>

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-line bg-surface/50 p-5 transition hover:border-terracotta"
          >
            <MessageCircle className="h-5 w-5 text-terracotta" />
            <div>
              <p className="text-sm font-semibold">WhatsApp</p>
              <p className="text-[0.72rem] text-muted">+212 670-845216</p>
            </div>
          </a>
          <a
            href="mailto:sbobilahcen@gmail.com"
            className="flex items-center gap-3 rounded-2xl border border-line bg-surface/50 p-5 transition hover:border-terracotta"
          >
            <Mail className="h-5 w-5 text-terracotta" />
            <div>
              <p className="text-sm font-semibold">E-mail</p>
              <p className="text-[0.72rem] text-muted">sbobilahcen@gmail.com</p>
            </div>
          </a>
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface/50 p-5">
            <MapPin className="h-5 w-5 text-terracotta" />
            <div>
              <p className="text-sm font-semibold">
                {t("Atelier", "Atelier", "الورشة")}
              </p>
              <p className="text-[0.72rem] text-muted">
                Aït Bouguemez, Moyen Atlas, Maroc
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-[2rem] border border-line bg-background p-6 shadow-soft">
          <label className="block">
            <span className="field-label">{t("Nom", "Name", "الاسم")}</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field"
            />
          </label>
          <label className="block">
            <span className="field-label">{t("E-mail", "Email", "البريد الإلكتروني")}</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
            />
          </label>
          <label className="block">
            <span className="field-label">{t("Message", "Message", "الرسالة")}</span>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="field"
            />
          </label>
          <button type="submit" className="btn-primary">
            {t("Envoyer sur WhatsApp", "Send via WhatsApp", "أرسل عبر واتساب")}
            <ArrowRight className="h-4 w-4 rtl-flip" />
          </button>
        </form>
      </div>
      </div>
    </div>
  );
}

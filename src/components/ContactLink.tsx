"use client";
import { track } from "@vercel/analytics";

/** A phone or WhatsApp link that counts the tap. Only where the link sits is sent, never the number or the message. */
export function ContactLink({ href, placement, children }: { href: string; placement: string; children: React.ReactNode }) {
  const chat = href.startsWith("https://wa.me/");
  return <a href={href} {...(chat && { target: "_blank", rel: "noopener" })} onClick={() => track(chat ? "whatsapp" : "call", { placement })}>{children}</a>;
}

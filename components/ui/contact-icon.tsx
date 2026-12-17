import { Link2, Mail } from "lucide-react";
import { TechIcon } from "@/components/ui/tech-icon";
import type { ContactLink } from "@/lib/data";

export function ContactIcon({ id, className }: { id: ContactLink["id"]; className?: string }) {
  if (id === "email") return <Mail aria-hidden className={className} strokeWidth={1.75} />;
  if (id === "github") return <TechIcon slug="github" className={className} />;
  if (id === "telegram") return <TechIcon slug="telegram" className={className} />;
  return <Link2 aria-hidden className={className} strokeWidth={1.75} />;
}

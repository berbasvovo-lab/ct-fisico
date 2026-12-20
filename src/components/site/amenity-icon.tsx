import { Accessibility, Car, Check, Dumbbell, Lock, ShowerHead, SprayCan, Wifi, type LucideIcon } from "lucide-react";

/** Ícones das comodidades, pelo nome usado em `academia.comodidades[].icon`. */
const ICONS: Record<string, LucideIcon> = {
  halter: Dumbbell,
  armario: Lock,
  chuveiro: ShowerHead,
  higiene: SprayCan,
  wifi: Wifi,
  estacionamento: Car,
  acessibilidade: Accessibility,
};

export function AmenityIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = (name && ICONS[name]) || Check;
  return <Icon className={className} aria-hidden />;
}

import Link from "next/link";
import { cn } from "@/lib/utils";

export function Filters({ base, current, options }: { base: string; current?: string; options: { value: string; label: string }[] }) {
  return (
    <nav aria-label="Filtrar por status" className="mb-6 flex flex-wrap gap-2">
      {[{ value: "", label: "Todos" }, ...options].map((o) => {
        const active = (current ?? "") === o.value;
        return (
          <Link
            key={o.value}
            href={o.value ? `${base}?status=${o.value}` : base}
            aria-current={active ? "page" : undefined}
            className={cn("border px-3 py-1.5 text-sm", active ? "border-brand bg-brand-strong text-on-brand" : "border-white/15 text-white/80 hover:text-white")}
          >
            {o.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function PageTitle({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="display text-4xl md:text-5xl">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-mute">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </header>
  );
}

export const adminBtn = {
  base: "inline-flex min-h-10 items-center justify-center gap-2 px-4 text-sm font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none",
  primary: "bg-brand-strong text-on-brand hover:bg-brand",
  ghost: "border border-white/20 text-white hover:border-white/50",
  danger: "border border-[#ff5a5f]/50 text-[#ff8a8e] hover:bg-[#ff5a5f]/10",
};

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("border border-white/10 bg-coal p-5", className)}>{children}</div>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border border-dashed border-white/15 p-8 text-center text-mute">{children}</p>;
}

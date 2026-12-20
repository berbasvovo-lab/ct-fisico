"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Group = { title: string; items: { href: string; label: string }[] };

export function AdminNav({ groups }: { groups: Group[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="admin-nav"
        className="mx-5 mb-4 flex min-h-11 items-center gap-2 border border-white/15 px-4 text-sm lg:hidden"
      >
        {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />} Menu
      </button>
      <nav id="admin-nav" aria-label="Painel" className={cn("px-3 pb-4 lg:block", open ? "block" : "hidden")}>
        {groups.map((g) => (
          <div key={g.title} className="mb-5">
            <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-mute">{g.title}</p>
            <ul>
              {g.items.map((i) => {
                const active = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
                return (
                  <li key={i.href}>
                    <Link
                      href={i.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block border-l-2 px-3 py-2 text-sm transition-colors",
                        active ? "border-brand bg-white/5 text-white" : "border-transparent text-white/75 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      {i.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </>
  );
}

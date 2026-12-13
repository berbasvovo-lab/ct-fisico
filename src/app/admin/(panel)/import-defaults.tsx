"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { importDefaults } from "./actions";
import { adminBtn } from "./ui";
import { cn } from "@/lib/utils";

export function ImportDefaultsButton() {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await importDefaults();
          if (r.ok) {
            toast.success("Conteúdo inicial importado.");
            router.refresh();
          } else toast.error(r.error);
        })
      }
      className={cn(adminBtn.base, adminBtn.primary)}
    >
      {pending ? "Importando…" : "Importar conteúdo inicial"}
    </button>
  );
}

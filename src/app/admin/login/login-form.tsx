"use client";

import { useActionState } from "react";
import { signIn } from "./actions";
import { Field, fieldClass } from "@/components/site/form-fields";
import { btn } from "@/components/site/ui-bits";
import { cn } from "@/lib/utils";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="mt-8 space-y-5">
      <Field id="email" label="E-mail">
        <input id="email" name="email" type="email" autoComplete="username" required className={fieldClass} />
      </Field>
      <Field id="password" label="Senha">
        <input id="password" name="password" type="password" autoComplete="current-password" required minLength={6} className={fieldClass} />
      </Field>
      {state?.error ? (
        <p role="alert" className="text-sm text-[#ff8a8e]">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={cn(btn.base, btn.primary, "w-full")}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}

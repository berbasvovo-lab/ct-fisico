"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Lê um valor que só existe no navegador (data local, origem da URL…) sem
 * erro de hidratação: no servidor e na hidratação usa `serverValue`.
 * `read` deve retornar um valor primitivo (string/number/boolean).
 */
export function useClientValue<T extends string | number | boolean | null>(read: () => T, serverValue: T): T {
  return useSyncExternalStore(subscribe, read, () => serverValue);
}

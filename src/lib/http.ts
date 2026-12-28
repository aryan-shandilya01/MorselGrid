import { NextResponse } from "next/server";

export function ok<T>(data: T, init?: number) {
  return NextResponse.json(data as object, { status: init ?? 200 });
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

/** Wraps a route handler so unexpected throws become clean JSON 500s. */
export async function handle<T>(fn: () => Promise<T>) {
  try {
    return (await fn()) as NextResponse;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error";
    console.error("[api]", message);
    return fail(message, 500);
  }
}

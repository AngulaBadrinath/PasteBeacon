import { NextResponse } from "next/server";

export function jsonNoStore<T>(
  body: T,
  init: { status?: number; headers?: HeadersInit } = {},
): NextResponse<T> {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "no-store, max-age=0");

  return NextResponse.json(body, {
    status: init.status ?? 200,
    headers,
  });
}

import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const handlers = toNextJsHandler((request) => getAuth().handler(request));

export const GET = handlers.GET;
export const POST = handlers.POST;

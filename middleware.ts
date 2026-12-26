import { type NextRequest } from "next/server";
import { updateSession } from "./lib/utils/supabase/middleware";

export function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: ["/home/:path*", "/header/:path*", "/protected/:path*", "/sign-in", "/sign-up"],
};

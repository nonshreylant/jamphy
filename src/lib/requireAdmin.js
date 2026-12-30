import { cookies } from "next/headers";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { isAdminEmail } from "@/lib/admin";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/adminSession";

// The only admin check server code should use. Never compare the cookie or email directly.
export async function isAdminRequest() {
  const cookieStore = await cookies();
  if (await verifyAdminSessionToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value)) return true;

  const session = await getServerSession(authOptions);
  return isAdminEmail(session?.user?.email);
}

import { LitePublicNavbar } from "@/components/site/lite-public-navbar";
import { getServerUser } from "@/lib/auth/server-auth";

export default async function Navbar() {
  const context = await getServerUser();
  return <LitePublicNavbar isLoggedIn={Boolean(context?.user)} />;
}

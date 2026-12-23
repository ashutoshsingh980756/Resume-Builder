import GuestLinks from "@/features/auth/components/GuestLinks";
import Link from "next/link";
import { currentUser } from "@/server/auth/session";
import LogoutButton from "@/features/auth/components/LogoutButton";

export default async function NavBar() {
  const user = await currentUser();

  return (
    <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm font-medium text-slate-700 sm:gap-x-6">
      <Link href="/about" className="hover:underline">About</Link>
      <Link href="/contact" className="hover:underline">Contact</Link>
      {user ? (
        <>
          <Link href="/dashboard" className="hover:underline">Dashboard</Link>
          <LogoutButton />
        </>
      ) : (
        <GuestLinks />
      )}
    </nav>
  );
}

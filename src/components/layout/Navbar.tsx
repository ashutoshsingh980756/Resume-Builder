import GuestLinks from "@/features/auth/components/GuestLinks";
import Link from "next/link";
import { currentUser } from "@/server/auth/session";
import LogoutButton from "@/features/auth/components/LogoutButton";

export default async function NavBar() {
  const user = await currentUser();

  return (
    <nav className="flex flex-wrap gap-4">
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

import GuestLinks from "@/features/auth/components/GuestLinks";
import LogoutButton from "@/features/auth/components/LogoutButton";
import { currentUser } from "@/server/auth/session";
import { ActionLink } from "@/components/ui/Action";
import Navigation from "./Navigation";

export default async function NavBar() {
  const user = await currentUser();
  return (
    <Navigation>
      {user ? (
        <>
          <ActionLink href="/dashboard" variant="secondary">Dashboard</ActionLink>
          <ActionLink href="/settings" variant="quiet">Settings</ActionLink>
          <LogoutButton />
        </>
      ) : <GuestLinks />}
    </Navigation>
  );
}

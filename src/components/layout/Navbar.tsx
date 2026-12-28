import GuestLinks from "@/features/auth/components/GuestLinks";
import LogoutButton from "@/features/auth/components/LogoutButton";
import { ActionLink } from "@/components/ui/Action";
import Navigation from "./Navigation";

export default function NavBar({ signedIn }: { signedIn: boolean }) {
  return (
    <Navigation>
      {signedIn ? (
        <>
          <ActionLink href="/dashboard" variant="secondary">Dashboard</ActionLink>
          <ActionLink href="/settings" variant="quiet">Settings</ActionLink>
          <LogoutButton />
        </>
      ) : <GuestLinks />}
    </Navigation>
  );
}

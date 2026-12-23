import { headers } from "next/headers";
import AccountSettings from "@/features/auth/components/AccountSettings";
import { accountProviders } from "@/server/auth/accounts";
import { addGooglePassword } from "@/server/auth/add-google-password";
import { googleConfigured } from "@/server/auth/auth";
import { requireUser } from "@/server/auth/session";

export const metadata = { title: "Account settings · Resume Builder" };

async function setPassword(password: string) {
  "use server";
  return addGooglePassword(await headers(), password);
}

export default async function SettingsPage({ searchParams }: {
  searchParams: Promise<{ linkFailed?: string }>;
}) {
  const user = await requireUser("/settings");
  const [providers, { linkFailed }] = await Promise.all([accountProviders(user.id), searchParams]);

  return (
    <AccountSettings
      email={user.email}
      verified={user.emailVerified}
      hasPassword={providers.has("credential")}
      googleConnected={providers.has("google")}
      googleEnabled={googleConfigured}
      linkFailed={linkFailed === "1"}
      setupAction={setPassword}
    />
  );
}

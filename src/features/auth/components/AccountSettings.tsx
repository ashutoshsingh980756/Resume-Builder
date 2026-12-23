import GoogleButton from "./GoogleButton";
import PasswordForm from "./PasswordForm";

type Props = {
  email: string;
  verified: boolean;
  hasPassword: boolean;
  googleConnected: boolean;
  googleEnabled: boolean;
  linkFailed: boolean;
  setupAction: (password: string) => Promise<string>;
};

export default function AccountSettings({
  email, verified, hasPassword, googleConnected, googleEnabled, linkFailed, setupAction,
}: Props) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:py-16">
      <h1 className="page-title">Account settings</h1>
      <p className="mt-2 mb-8 text-muted">Signed in as <span className="break-all font-medium text-ink">{email}</span></p>
      {(hasPassword || (googleConnected && verified)) && (
        <section className="border-t border-line py-6">
          <h2 className="text-lg font-semibold">Email and password</h2>
          {hasPassword ? (
            <p className="mt-1 text-muted">You can sign in with your email and password.</p>
          ) : (
            <div className="max-w-md">
              <p className="mt-1 text-muted">Set a password to sign in without Google. You can still use Google at any time.</p>
              <PasswordForm mode="setup" enabled setupAction={setupAction} />
            </div>
          )}
        </section>
      )}
      {googleEnabled && (
        <section className="border-t border-line py-6">
          <h2 className="text-lg font-semibold">Google sign-in</h2>
          {googleConnected ? (
            <p role="status" className="mt-1 text-success">Google is connected.</p>
          ) : (
            <div className="max-w-md">
              <p className="mt-1 mb-4 text-muted">Choose the Google account with the email shown above.{hasPassword && " Your password will still work."}</p>
              <GoogleButton enabled linkEmail={email} failed={linkFailed} />
            </div>
          )}
        </section>
      )}
    </div>
  );
}

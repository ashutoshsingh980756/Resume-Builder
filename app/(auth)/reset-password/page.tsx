import AuthPage, { type AuthPageProps } from "@/components/auth/AuthPage";

export default function ResetPage(props: AuthPageProps) {
  return <AuthPage mode="reset" {...props} />;
}

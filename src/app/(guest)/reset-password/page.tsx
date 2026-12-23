import AuthPage, { type AuthPageProps } from "@/features/auth/components/AuthPage";

export default function ResetPage(props: AuthPageProps) {
  return <AuthPage mode="reset" {...props} />;
}

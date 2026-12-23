import AuthPage, { type AuthPageProps } from "@/features/auth/components/AuthPage";

export default function ForgotPage(props: AuthPageProps) {
  return <AuthPage mode="forgot" {...props} />;
}

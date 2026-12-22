import AuthPage, { type AuthPageProps } from "@/components/auth/AuthPage";

export default function ForgotPage(props: AuthPageProps) {
  return <AuthPage mode="forgot" {...props} />;
}

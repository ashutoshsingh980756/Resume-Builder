import AuthPage, { type AuthPageProps } from "@/features/auth/components/AuthPage";

export default function RegisterPage(props: AuthPageProps) {
  return <AuthPage mode="register" {...props} />;
}

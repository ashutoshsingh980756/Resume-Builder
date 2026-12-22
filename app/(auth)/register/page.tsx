import AuthPage, { type AuthPageProps } from "@/components/auth/AuthPage";

export default function RegisterPage(props: AuthPageProps) {
  return <AuthPage mode="register" {...props} />;
}

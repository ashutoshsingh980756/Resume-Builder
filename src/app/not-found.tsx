import { ActionLink } from "@/components/ui/Action";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-5 py-16">
      <p className="mb-3 text-sm font-medium text-muted">404</p>
      <h1 className="page-title">We couldn’t find that page</h1>
      <p className="my-5 text-muted">Check the link. For a private résumé, sign in with the account that saved it and open it from your dashboard.</p>
      <div className="flex flex-wrap gap-3">
        <ActionLink href="/dashboard">My résumés</ActionLink>
        <ActionLink variant="secondary" href="/">Go home</ActionLink>
      </div>
    </section>
  );
}

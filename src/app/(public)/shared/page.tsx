import PrivateView from "@/features/sharing/PrivateView";

export const dynamic = "force-dynamic";
export const metadata = { title: "Shared résumé", robots: { index: false, follow: false }, referrer: "no-referrer" as const };
export default PrivateView;

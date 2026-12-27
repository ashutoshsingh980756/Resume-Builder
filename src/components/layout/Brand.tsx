import Image from "next/image";
import Link from "next/link";

export default function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className={`inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap font-bold tracking-tight ${compact ? "text-base" : "text-lg sm:text-xl"}`}>
      <Image src="/folded-r.svg" alt="" width={32} height={32} unoptimized className={compact ? "size-7" : "size-8"} />
      Resume Builder
    </Link>
  );
}

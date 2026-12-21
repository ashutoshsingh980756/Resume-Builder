import { currentUser } from "@/lib/session";
import HeroSection from "./homepage/heroSection";
import PickTemplate from "./homepage/pickTemplate";

export default async function Home() {
  const user = await currentUser();
  return (
    <>
      <HeroSection signedIn={Boolean(user)} />
      <PickTemplate />
    </>
  );
}

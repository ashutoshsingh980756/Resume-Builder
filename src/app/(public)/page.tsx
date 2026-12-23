import { currentUser } from "@/server/auth/session";
import HeroSection from "./homepage/heroSection";
import PickTemplate from "./homepage/pickTemplate";

export default async function Home() {
  const user = await currentUser();
  return (
    <>
      <HeroSection signedIn={Boolean(user)} />
      <PickTemplate signedIn={Boolean(user)} />
    </>
  );
}

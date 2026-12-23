import { ActionLink } from "@/components/ui/Action";
import { authPath } from "@/features/auth/auth-paths";
import resume from "@public/ajay-singh-resume.avif";
import Image from "next/image";

const HeroSection = ({ signedIn }) => {
  const destination = (path) => signedIn ? path : authPath("/login", path);
  return (
    <section>
      <div className="max-w-7xl mx-auto px-4 py-10 flex flex-col md:flex-row justify-between gap-10">
        <div className="w-full md:w-1/2 sm:px-6 text-center md:text-left">
          <p>Fast. Easy. Effective.</p>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Create a résumé for your next role.
          </h1>
          <p className="text-gray-600 text-lg mb-6">
            Start with a template or import your existing CV. With Resume Builder,
            you can edit each section, preview your changes and save a PDF.
          </p>
          <div className="flex flex-wrap justify-center gap-3 md:justify-start">
            <ActionLink href={destination("/templates")}>
              Create new CV
            </ActionLink>
            <ActionLink variant="secondary" href={destination("/upload")}>
              Improve my CV
            </ActionLink>
          </div>
        </div>

        <div className="w-full md:w-1/2">
          <div className="flex w-full justify-center">
            <Image src={resume} priority alt="Example of a completed résumé" width={400} height={400} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

import { authPath } from "@/features/auth/auth-paths";
import resume from "@public/ajay-singh-resume.avif";
import Image from "next/image";
import Link from "next/link";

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
            <Link
              href={destination("/templates")}
              className="text-white bg-violet-700 hover:bg-violet-800 focus:outline-none focus:ring-4 focus:ring-violet-300 font-medium rounded-full text-sm px-5 py-2.5 text-center"
            >
              Create new CV
            </Link>
            <Link
              href={destination("/upload")}
              className="text-gray-900 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 focus:ring-4 focus:ring-gray-100 font-medium rounded-full text-sm px-5 py-2.5"
            >
              Improve my CV
            </Link>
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

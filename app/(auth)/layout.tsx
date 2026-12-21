import { ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { DatePickerProvider } from "../(public)/components/DatePickerProvider";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <DatePickerProvider>
        <Header />
        <main>{children}</main>
        <Footer />
      </DatePickerProvider>
    </>
  );
}

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { DatePickerProvider } from "./components/DatePickerProvider";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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

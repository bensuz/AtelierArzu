import { notFound } from "next/navigation";
import { Form } from "@/components/form";
import { available } from "@/lib/contact/availability";

export const metadata = { title: "Bülten onayı", robots: { index: false, follow: false } };

export default async function ConfirmationPage() {
  if (!(await available(true))) notFound();
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="font-serif text-4xl">Bülten aboneliğini doğrula</h1>
      <Form kind="confirm" />
    </div>
  );
}

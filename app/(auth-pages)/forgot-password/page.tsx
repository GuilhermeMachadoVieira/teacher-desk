import type { Message } from "@/components/form-message";
import ForgotPassword from "./ForgotPassword";

export default async function Page({ searchParams }: { searchParams: Promise<Message> }) {
  return <ForgotPassword searchParams={await searchParams} />;
}

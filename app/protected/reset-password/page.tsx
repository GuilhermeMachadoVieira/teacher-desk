import type { Message } from "@/components/form-message";
import ResetPassword from "./ResetPassword";

export default async function Page({ searchParams }: { searchParams: Promise<Message> }) {
  return <ResetPassword searchParams={await searchParams} />;
}

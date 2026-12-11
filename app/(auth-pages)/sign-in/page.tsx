import type { Message } from "@/components/form-message";
import Login from "./Login";

export default async function Page({ searchParams }: { searchParams: Promise<Message> }) {
  return <Login searchParams={await searchParams} />;
}

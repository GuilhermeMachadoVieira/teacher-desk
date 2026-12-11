import type { Message } from "@/components/form-message";
import Signup from "./Signup";

export default async function Page({ searchParams }: { searchParams: Promise<Message> }) {
  return <Signup searchParams={await searchParams} />;
}

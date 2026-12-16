'use client';

import { forgotPasswordAction } from "@/app/actions";
import { FormMessage, Message } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import AccessFrame from "@/app/_components/AccessFrame";

export default function ForgotPassword({ searchParams }: { searchParams: Message }) {
  return (
    <AccessFrame title="Recuperar senha" description="Informe o e-mail cadastrado para receber o link de recuperação.">
    <form className="space-y-5" action={forgotPasswordAction}>
      <div>
        <Label htmlFor="email" className="text-sm text-muted-foreground">E-mail</Label>
        <Input
          className=" bg-white"
          id="email"
          name="email"
          type="email"
          placeholder="nome@exemplo.com"
          required
        />
      </div>

      <SubmitButton className="min-h-11 w-full bg-[#244db5] text-white hover:bg-[#193986]" pendingText="Redefinindo...">
        Redefinir Senha
      </SubmitButton>

      <p className="text-center text-sm text-muted-foreground">
        Já possui conta?{" "}
        <Link href="/sign-in" className="text-blue-600 hover:underline">
          Faça login
        </Link>
      </p>

      <FormMessage message={searchParams} />
    </form>
    </AccessFrame>
  );
}

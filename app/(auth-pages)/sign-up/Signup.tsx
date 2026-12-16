'use client';

import { signUpAction } from "@/app/actions";
import { FormMessage, Message } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import AccessFrame from "@/app/_components/AccessFrame";

export default function Signup({ searchParams }: { searchParams: Message }) {
  return (
    <AccessFrame title="Criar conta" description="Cadastre-se para começar a organizar suas aulas.">
    <form className="space-y-5" action={signUpAction}>
      <div>
        <Label htmlFor="name" className="text-sm text-muted-foreground">Nome completo</Label>
        <Input
          className=" bg-white"
          id="name"
          name="name"
          placeholder="Seu nome completo"
          required
        />
      </div>

      <div>
        <Label htmlFor="email" className="text-sm text-muted-foreground">E-mail</Label>
        <Input
          className=" bg-white"
          id="email"
          name="email"
          type="email"
          placeholder="seu@email.com"
          required
        />
      </div>

      <div>
        <Label htmlFor="password" className="text-sm text-muted-foreground">Senha</Label>
        <Input
          className=" bg-white"
          id="password"
          name="password"
          type="password"
          placeholder="Sua senha"
          minLength={6}
          required
        />
      </div>

      <SubmitButton className="min-h-11 w-full bg-[#244db5] text-white hover:bg-[#193986]" pendingText="Registrando...">
        Registrar-se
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

'use client';

import { resetPasswordAction } from "@/app/actions";
import { FormMessage, Message } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import AccessFrame from "@/app/_components/AccessFrame";

export default function ResetPassword({ searchParams }: { searchParams: Message }) {
  return (
    <AccessFrame title="Criar nova senha" description="Escolha uma nova senha para voltar à sua mesa de trabalho.">
    <form className="space-y-5" action={resetPasswordAction}>
      <div>
        <Label htmlFor="password" className="text-sm text-muted-foreground">Nova Senha</Label>
        <Input
          className="bg-white"
          id="password"
          name="password"
          type="password"
          placeholder="Digite sua nova senha"
          minLength={6}
          required
        />
      </div>

      <div>
        <Label htmlFor="confirmPassword" className="text-sm text-muted-foreground">Confirmar Nova Senha</Label>
        <Input
          className="bg-white"
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          placeholder="Confirme sua nova senha"
          minLength={6}
          required
        />
      </div>

      <SubmitButton className="min-h-11 w-full bg-[#244db5] text-white hover:bg-[#193986]" pendingText="Atualizando...">
        Atualizar Senha
      </SubmitButton>

      <p className="text-center text-sm text-muted-foreground">
        Lembrou da senha?{" "}
        <Link href="/sign-in" className="text-blue-600 hover:underline">
          Faça login
        </Link>
      </p>

      <FormMessage message={searchParams} />
    </form>
    </AccessFrame>
  );
}

"use client";
import { Message } from "@/components/form-message";
import { signInAction } from "@/app/actions";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import AccessFrame from "@/app/_components/AccessFrame";

export default function Login({ searchParams }: { searchParams: Message }) {
  const [showPassword, setShowPassword] = useState(false);
  const togglePasswordVisibility = () => setShowPassword(value => !value);

  return (
    <AccessFrame title="Entrar no TeacherDesk" description="Acesse seu diário, seus materiais e as atividades da turma.">
    <form className="space-y-5" action={signInAction}>
      <div>
        <Label htmlFor="email" className="text-sm text-muted-foreground">Email</Label>
        <Input
          className=" bg-white"
          id="email"
        autoComplete="email"
          name="email"
          type="email"
          placeholder="exemplo@email.com"
          required
        />
      </div>

      <div>
        <div className="flex justify-between items-center">
          <Label htmlFor="password" className="text-sm text-muted-foreground">Senha</Label>
          <Link href="/forgot-password" className="text-xs text-blue-600 hover:underline">
            Esqueceu a senha?
          </Link>
        </div>
        <div className="relative">
          <Input
            className=" bg-white pr-10"
            id="password"
        autoComplete="current-password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Sua senha"
            required
          />
          <button
            type="button"
            onClick={togglePasswordVisibility}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <input type="checkbox" id="remember" className="border-input rounded" />
        <Label htmlFor="remember" className="text-sm text-muted-foreground">Lembrar-me</Label>
      </div>

      <SubmitButton className="min-h-11 w-full bg-[#244db5] text-white hover:bg-[#193986]" pendingText="Entrando...">
        Entrar
      </SubmitButton>

      <p className="text-center text-sm text-muted-foreground">
        Ainda não tem uma conta?{" "}
        <Link href="/sign-up" className="text-blue-600 hover:underline">
          Criar Conta
        </Link>
      </p>

      <FormMessage message={searchParams} />
    </form>
    </AccessFrame>
  );
}

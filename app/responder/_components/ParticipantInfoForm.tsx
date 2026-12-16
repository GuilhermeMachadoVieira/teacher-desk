"use client";

import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { User, Hash, Play, XCircle, CheckCircle } from "lucide-react";
import { Participante, ParticipanteErrors } from "./types";

type ParticipantInfoFormProps = {
  onSubmit: (participante: Participante) => void;
  loading: boolean;
};

export const ParticipantInfoForm: React.FC<ParticipantInfoFormProps> = ({ onSubmit, loading }) => {
  const [participante, setParticipante] = useState<Participante>({ nome: "", ra: "" });
  const [errors, setErrors] = useState<ParticipanteErrors>({});

  const handleRAChange = (value: string) => {
    // Remove caracteres não numéricos
    const numbersOnly = value.replace(/\D/g, '');
    
    // Limita a 13 dígitos
    const limitedValue = numbersOnly.slice(0, 13);
    
    setParticipante(prev => ({ ...prev, ra: limitedValue }));
    
    // Remove erro se o RA estiver válido
    if (errors.ra && /^\d{13}$/.test(limitedValue)) {
      setErrors(prev => ({ ...prev, ra: undefined }));
    }
  };

  const handleNomeChange = (value: string) => {
    // Limita o nome a 30 caracteres
    const limitedValue = value.slice(0, 30);
    
    setParticipante(prev => ({ ...prev, nome: limitedValue }));
    
    // Remove erro se o nome estiver válido
    if (errors.nome && limitedValue.trim()) {
      setErrors(prev => ({ ...prev, nome: undefined }));
    }
  };

  const validarParticipante = () => {
    const newErrors: ParticipanteErrors = {};
    
    if (!participante.nome.trim()) {
      newErrors.nome = "Nome é obrigatório";
    }
    
    if (!participante.ra.trim()) {
      newErrors.ra = "RA é obrigatório";
    } else if (!/^\d{13}$/.test(participante.ra.trim())) {
      newErrors.ra = "RA deve conter exatamente 13 dígitos numéricos";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    if (validarParticipante()) {
      onSubmit(participante);
    }
  };

  return (
    <div className="bg-card rounded-lg shadow-sm border border-border overflow-hidden">
      <div className="bg-muted px-4 py-4 sm:px-6 border-b border-border">
        <h2 className="text-2xl font-bold text-foreground">Entrar na atividade</h2>
        <p className="text-muted-foreground mt-1">Informe seu nome e RA para o professor identificar sua participação.</p>
      </div>
      <form onSubmit={handleSubmit} className="p-4 sm:p-6">
        <div className="space-y-6">
          <div>
            <Label htmlFor="nome" className="flex items-center gap-3 mb-3 text-lg font-semibold text-foreground">
              <div className="bg-blue-500 p-2 rounded-lg">
                <User className="text-white" size={20} />
              </div>
              Nome Completo
            </Label>
            <Input
              id="nome"
              autoComplete="name"
              aria-invalid={Boolean(errors.nome)}
              aria-describedby={errors.nome ? "nome-erro" : undefined}
              placeholder="Digite seu nome completo"
              value={participante.nome}
              onChange={(e) => handleNomeChange(e.target.value)}
              className={`text-lg py-4 px-4 rounded-xl border-2 transition-all duration-200 ${
                errors.nome 
                  ? "border-red-500 focus:border-red-600" 
                  : "border-border focus:border-primary"
              }`}
              maxLength={30}
            />
            {errors.nome && (
              <p id="nome-erro" role="alert" className="text-destructive text-sm mt-2 flex items-center gap-2">
                <XCircle size={16} />
                {errors.nome}
              </p>
            )}
            {participante.nome && (
              <p className="text-muted-foreground text-sm mt-2 flex items-center gap-2">
                <CheckCircle className={participante.nome.length < 30 ? "text-green-500" : "text-amber-500"} size={16} />
                {participante.nome.length}/30 maximo de caracteres
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="ra" className="flex items-center gap-3 mb-3 text-lg font-semibold text-foreground">
              <div className="bg-green-500 p-2 rounded-lg">
                <Hash className="text-white" size={20} />
              </div>
              RA (Registro Acadêmico)
            </Label>
            <Input
              id="ra"
              aria-invalid={Boolean(errors.ra)}
              aria-describedby={errors.ra ? "ra-erro" : undefined}
              placeholder="Digite seu RA (13 dígitos)"
              value={participante.ra}
              onChange={(e) => handleRAChange(e.target.value)}
              className={`text-lg py-4 px-4 rounded-xl border-2 transition-all duration-200 ${
                errors.ra 
                  ? "border-red-500 focus:border-red-600" 
                  : "border-border focus:border-primary"
              }`}
              maxLength={13}
              inputMode="numeric"
            />
            {errors.ra && (
              <p id="ra-erro" role="alert" className="text-destructive text-sm mt-2 flex items-center gap-2">
                <XCircle size={16} />
                {errors.ra}
              </p>
            )}
            {participante.ra && !errors.ra && (
              <p className="text-muted-foreground text-sm mt-2 flex items-center gap-2">
                <CheckCircle className="text-green-500" size={16} />
                {participante.ra.length}/13 dígitos
              </p>
            )}
          </div>

          <div className="pt-6">
            <Button 
              type="submit"
              className="w-full bg-[#244db5] text-white py-4 px-8 rounded-xl text-lg font-semibold shadow-lg hover:shadow-md transition-all duration-200 flex items-center justify-center gap-3"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Iniciando...
                </>
              ) : (
                <>
                  <Play size={20} />
                  Começar quiz
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};


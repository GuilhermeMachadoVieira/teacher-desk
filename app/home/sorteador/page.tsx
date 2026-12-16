"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FaRandom, FaHashtag, FaListUl, FaFileUpload, FaDice, FaGift, FaTrophy } from "react-icons/fa";
import DynamicForm from "@/app/_components/DynamicForm";

type Sorteio = {
    titulo: string;
    descricao: string;
    tipo: "range" | "list" | "arquivo";
    icon: React.ComponentType<{ className?: string }>;
    gradient: string;
};

const sorteios: Sorteio[] = [
    {
        titulo: "Sorteio por Intervalo",
        descricao: "Informe um número mínimo e máximo para sortear.",
        tipo: "range",
        icon: FaHashtag,
        gradient: "from-blue-500 to-blue-600"
    },
    {
        titulo: "Sorteio por Lista",
        descricao: "Digite uma lista de itens e sorteie aleatoriamente.",
        tipo: "list",
        icon: FaListUl,
        gradient: "from-green-500 to-green-600"
    },
    {
        titulo: "Sorteio por Arquivo",
        descricao: "Carregue um arquivo com os itens a serem sorteados.",
        tipo: "arquivo",
        icon: FaFileUpload,
        gradient: "from-purple-500 to-purple-600"
    },
];

export default function SorteadorPage() {
    const [selectedTipo, setSelectedTipo] = useState<"range" | "list" | "arquivo" | null>(null);

    const closeModal = () => setSelectedTipo(null);

    const getModalTitle = () => {
        const sorteio = sorteios.find(s => s.tipo === selectedTipo);
        return sorteio?.titulo || "Sorteio";
    };

    const getModalDescription = () => {
        const sorteio = sorteios.find(s => s.tipo === selectedTipo);
        return sorteio?.descricao || "Configure seu sorteio";
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="td-module">
                {/* Cabeçalho do Conteúdo */}
                <div className="td-module-header">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="td-module-heading flex items-center gap-3">
                            <div className="p-3 rounded-xl bg-[#244db5]">
                                <FaRandom className="text-white text-xl" />
                            </div>
                            <div>
                                <h1 className="td-module-title">
                                    Tipos de Sorteio
                                </h1>
                                <p className="text-muted-foreground text-lg mt-1">
                                    Escolha o tipo de sorteio que melhor atende suas necessidades
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Grid de Cartões de Sorteio */}
                    <div className="td-module-body">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {sorteios.map((sorteio, index) => {
                                const IconComponent = sorteio.icon;
                                return (
                                    <Dialog key={index} open={selectedTipo === sorteio.tipo} onOpenChange={(open) => !open && closeModal()}>
                                        <DialogTrigger asChild>
                                            <Card
                                                onClick={() => setSelectedTipo(sorteio.tipo)}
                                                className="cursor-pointer hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border-2 border-border hover:border-blue-300 dark:hover:border-blue-500 bg-card"
                                            >
                                                <CardContent className="flex flex-col items-center p-8 text-center space-y-6">
                                                    <div className={`bg-gradient-to-r ${sorteio.gradient} p-4 rounded-lg shadow-lg`}>
                                                        <IconComponent className="text-4xl text-white" />
                                                    </div>
                                                    <div className="space-y-3">
                                                        <h3 className="text-2xl font-bold text-foreground">
                                                            {sorteio.titulo}
                                                        </h3>
                                                        <p className="text-muted-foreground text-lg leading-relaxed">
                                                            {sorteio.descricao}
                                                        </p>
                                                    </div>
                                                    <div className={`w-full py-3 px-6 rounded-xl bg-gradient-to-r ${sorteio.gradient} text-white font-semibold text-lg shadow-lg hover:shadow-md transition-all duration-200`}>
                                                        Começar Sorteio
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </DialogTrigger>

                                        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto p-0 bg-card border-2 border-border shadow-2xl">
                                            <DialogHeader className="bg-muted px-8 py-6 border-b border-border">
                                                <div className="flex items-center space-x-4">
                                                    <div className={`p-3 rounded-xl bg-gradient-to-r ${sorteio.gradient}`}>
                                                        <IconComponent className="text-white text-xl" />
                                                    </div>
                                                    <div>
                                                        <DialogTitle className="text-2xl font-bold text-foreground">
                                                            {getModalTitle()}
                                                        </DialogTitle>
                                                        <DialogDescription className="text-lg text-muted-foreground mt-1">
                                                            {getModalDescription()}
                                                        </DialogDescription>
                                                    </div>
                                                </div>
                                            </DialogHeader>

                                            <div className="p-8">
                                                <DynamicForm
                                                    formType={sorteio.tipo}
                                                    onSubmit={(data) => {
                                                        console.log("Resultado do sorteio:", data);
                                                    }}
                                                />
                                            </div>

                                            <div className="flex justify-end gap-3 px-8 py-6 bg-muted border-t border-border">
                                                <Button
                                                    variant="ghost"
                                                    onClick={closeModal}
                                                    className="px-6 py-2 text-lg font-semibold text-muted-foreground hover:text-gray-800 hover:bg-gray-200 dark:text-gray-300 dark:hover:text-gray-100 dark:hover:bg-gray-600"
                                                >
                                                    Cancelar
                                                </Button>
                                            </div>
                                        </DialogContent>
                                    </Dialog>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
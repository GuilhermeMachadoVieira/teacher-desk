"use client";

import React, { useEffect, useRef, useState } from "react";
import QuizList from "./components/QuizList";
import QuizForm from "./components/QuizForm";
import QuizResultados from "./components/QuizResultados";
import { FaClipboardList, FaPlus, FaChartBar, FaGraduationCap } from "react-icons/fa";

type ViewType = "list" | "create" | "edit" | "results";

const PainelQuizzes = () => {
  const [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  const [activeView, setActiveView] = useState<ViewType>("list");
  const [currentQuizId, setCurrentQuizId] = useState<string | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | undefined>(undefined);

  const handleViewChange = (view: ViewType, quizId?: string, sessionId?: string) => {
    moveFocus.current = true;
    setActiveView(view);
    setNotice("");
    setCurrentQuizId(quizId ?? null);
    setCurrentSessionId(sessionId);
  };

  useEffect(() => {
    if (moveFocus.current) heading.current?.focus();
    moveFocus.current = false;
  }, [activeView]);

  const handleCreateQuiz = () => handleViewChange("create");

  const handleEditQuiz = (quizId: string) => handleViewChange("edit", quizId);

  const handleViewResults = (quizId: string, sessionId?: string) => handleViewChange("results", quizId, sessionId);

  const handleSaveQuiz = () => {
    handleViewChange("list");
    setNotice(activeView === "edit" ? "Alterações salvas." : "Quiz salvo. Use Aplicar em aula para compartilhar com a turma.");
  };

  const handleCancel = () => handleViewChange("list");

  const getPageTitle = () => {
    switch (activeView) {
      case "list":
        return "Quizzes";
      case "create":
        return "Novo quiz";
      case "edit":
        return "Editar quiz";
      case "results":
        return "Resultados do Quiz";
      default:
        return "Painel de Controle";
    }
  };

  const getPageDescription = () => {
    switch (activeView) {
      case "list":
        return "Gerencie todos os seus questionários em um só lugar";
      case "create":
        return "Crie um novo questionário interativo para seus alunos";
      case "edit":
        return "Edite e aprimore seu questionário existente";
      case "results":
        return "Visualize o desempenho e estatísticas detalhadas";
      default:
        return "Sistema de gerenciamento de questionários";
    }
  };

  const renderMainContent = () => {
    switch (activeView) {
      case "list":
        return (
          <QuizList
            onCreateQuiz={handleCreateQuiz}
            onEditQuiz={handleEditQuiz}
            onViewResults={handleViewResults}
          />
        );
      case "create":
        return <QuizForm onCancel={handleCancel} onSave={handleSaveQuiz} />;
      case "edit":
        return (
          <QuizForm
            quizId={currentQuizId || undefined}
            onCancel={handleCancel}
            onSave={handleSaveQuiz}
          />
        );
      case "results":
        return currentQuizId ? (
          <QuizResultados 
            quizId={currentQuizId} 
            sessionId={currentSessionId}
            onBack={handleCancel} 
          />
        ) : (
          <div className="text-center py-12">
            <FaChartBar className="mx-auto text-6xl text-gray-400 mb-4" />
            <p className="text-xl text-muted-foreground">Questionário não encontrado</p>
          </div>
        );
      default:
        return (
          <div className="text-center py-12">
            <FaGraduationCap className="mx-auto text-6xl text-gray-400 mb-4" />
            <p className="text-xl text-muted-foreground">Conteúdo não encontrado</p>
          </div>
        );
    }
  };

  return (

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="td-module">
          {/* Cabeçalho do Conteúdo */}
          <div className="td-module-header">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="td-module-heading flex items-center gap-3">
                <div className="rounded-lg bg-accent p-2 text-accent-foreground">
                  {activeView === "list" && <FaClipboardList className="text-current text-lg" />}
                  {activeView === "create" && <FaPlus className="text-current text-lg" />}
                  {activeView === "edit" && <FaClipboardList className="text-current text-lg" />}
                  {activeView === "results" && <FaChartBar className="text-current text-lg" />}
                </div>
                <div>
                  <h1 ref={heading} tabIndex={-1} className="td-module-title">
                    {getPageTitle()}
                  </h1>
                  <p className="text-muted-foreground text-lg mt-1">
                    {getPageDescription()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Área Principal do Conteúdo */}
          <div className="td-module-body">
            <div role="status">{notice && <p className="mb-4 rounded-md border border-border bg-accent p-3 text-accent-foreground">{notice}</p>}</div>
            {renderMainContent()}
          </div>
        </div>
      </div>

  );
};

export default PainelQuizzes;


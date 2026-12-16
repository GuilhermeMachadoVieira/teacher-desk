"use client";

import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { FaEdit, FaTrash, FaQrcode, FaChartBar, FaSearch, FaFilter, FaPlus, FaUsers, FaQuestionCircle, FaHistory } from "react-icons/fa";
import QRCode from "react-qr-code";
import { Copy } from "lucide-react";
import { createClient } from "@supabase/supabase-js";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { criarSessaoQuiz, listarSessoesQuiz, obterLinkQuizSession, excluirSessaoQuiz } from "../action";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Quiz {
  id: string;
  titulo: string;
  disciplina_id: string;
}

interface Disciplina {
  id: string;
  nome: string;
}

interface QuizSession {
  id: string;
  nome: string;
  data: string;
  participantes: number;
}

interface QuizListProps {
  onCreateQuiz: () => void;
  onEditQuiz: (quizId: string) => void;
  onViewResults?: (quizId: string, sessionId?: string) => void;
}

const QuizList: React.FC<QuizListProps> = ({ onCreateQuiz, onEditQuiz, onViewResults }) => {
  const [listError, setListError] = useState(false);
  const [listAttempt, setListAttempt] = useState(0);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [selectedDisciplina, setSelectedDisciplina] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [isQRCodeOpen, setIsQRCodeOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSessionDialogOpen, setIsSessionDialogOpen] = useState(false);
  const [sessoes, setSessoes] = useState<QuizSession[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [newSessionName, setNewSessionName] = useState("");
  const [isCreatingSession, setIsCreatingSession] = useState(false);

  // Novos estados para QR Code de sessão
  const [isSessionQRCodeOpen, setIsSessionQRCodeOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<QuizSession | null>(null);
  const [sessionQRCodeUrl, setSessionQRCodeUrl] = useState("");
  const [sessionCopyState, setSessionCopyState] = useState<"idle" | "pending" | "copied" | "manual">("idle");
  const [sessionMessage, setSessionMessage] = useState("");
  const [openingQR, setOpeningQR] = useState(false);
  const turmaTrigger = useRef<HTMLElement | null>(null);
  const qrTrigger = useRef<HTMLElement | null>(null);
  const turmaInput = useRef<HTMLInputElement>(null);
  const linkInput = useRef<HTMLInputElement>(null);
  const qrAttempt = useRef(0);

  useEffect(() => {
    const fetchDisciplinas = async () => {
      try {
        const res = await fetch("/api/disciplinas");
        if (!res.ok) throw new Error("Erro ao buscar disciplinas");
        const data = await res.json();
        setDisciplinas(data);
      } catch (error) {
        console.error("Erro ao buscar disciplinas:", error);
      }
    };
    fetchDisciplinas();
  }, []);

  useEffect(() => {
    const fetchQuizzes = async () => {
      setIsLoading(true);
      setListError(false);
      try {
        const query = selectedDisciplina
          ? `/api/quizzes?disciplinaId=${selectedDisciplina}`
          : `/api/quizzes`;
        const res = await fetch(query);
        if (!res.ok) throw new Error("Falha ao buscar quizzes");
        const data = await res.json();
        setQuizzes(data);
      } catch (error) {
        console.error("Erro ao buscar quizzes:", error);
        setListError(true);
      } finally {
        setIsLoading(false);
      }
    };
    fetchQuizzes();
  }, [selectedDisciplina, listAttempt]);

  const handleDelete = async (quizId: string) => {
    if (!confirm("Tem certeza que deseja excluir este quiz?")) return;
    try {
      const res = await fetch(`/api/quizzes?id=${quizId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erro ao excluir quiz");
      setQuizzes((prev) => prev.filter((quiz) => quiz.id !== quizId));
    } catch (error) {
      console.error("Erro ao excluir quiz:", error);
      alert("Erro ao excluir quiz");
    }
  };

  const filteredQuizzes = quizzes.filter((quiz) =>
    quiz.titulo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const qrCodeUrl = selectedQuiz
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/responder?id=${selectedQuiz.id}`
    : "";

  const handleCopy = () => {
    if (!qrCodeUrl) return;
    navigator.clipboard.writeText(qrCodeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleQRCodeDialogChange = (open: boolean) => {
    setIsQRCodeOpen(open);
    if (!open) {
      setSelectedQuiz(null);
      setCopied(false);
    }
  };

  // Reintroduzindo e adaptando handleOpenSessionDialog
  const handleOpenSessionDialog = async (quiz: Quiz, trigger?: HTMLElement) => {
    if (trigger) turmaTrigger.current = trigger;
    setSessionMessage("");
    setSelectedQuiz(quiz);
    setIsSessionDialogOpen(true);
    setIsLoadingSessions(true);
    try {
      const sessoes = await listarSessoesQuiz(quiz.id);
      setSessoes(sessoes);
    } catch (error) {
      console.error("Erro ao listar sessões:", error);
      setSessionMessage("Não foi possível carregar as turmas.");
    } finally {
      setIsLoadingSessions(false);
    }
  };

  // Reintroduzindo handleSessionDialogChange
  const handleSessionDialogChange = (open: boolean) => {
    setIsSessionDialogOpen(open);
    if (!open) {
      qrAttempt.current += 1;
      setOpeningQR(false);
      setSelectedQuiz(null);
      setSessoes([]);
      setNewSessionName("");
    }
  };

  // Reintroduzindo e adaptando handleCreateSession
  const handleCreateSession = async () => {
    if (!selectedQuiz) return;

    setIsCreatingSession(true);
    setSessionMessage("");
    try {
      const sessaoNome = newSessionName.trim() || `Turma ${new Date().toLocaleDateString()} - ${new Date().toLocaleTimeString()}`;
      const novaSessao = await criarSessaoQuiz(selectedQuiz.id, sessaoNome);

      // Atualizar a lista de sessões
      const sessoes = await listarSessoesQuiz(selectedQuiz.id);
      setSessoes(sessoes);
      setNewSessionName("");

      // Após criar, abrir o QR Code da nova sessão
      handleGenerateSessionQRCode({
        id: novaSessao.id,
        nome: novaSessao.nome_sessao || sessaoNome,
        data: new Date(novaSessao.created_at).toLocaleDateString(),
        participantes: 0 // Nova sessão, 0 participantes
      });

    } catch (error) {
      console.error("Erro ao criar turma:", error);
      setSessionMessage("Não foi possível confirmar a criação da turma. Confira a lista antes de tentar novamente.");
    } finally {
      setIsCreatingSession(false);
    }
  };

  const handleGetSessionLink = async (sessionId: string) => {
    try {
      const linkInfo = await obterLinkQuizSession(sessionId);
      // Copiar o link para a área de transferência
      navigator.clipboard.writeText(`${typeof window !== "undefined" ? window.location.origin : ""}${linkInfo.link}`);
      alert("Link copiado para a área de transferência!");
    } catch (error) {
      console.error("Erro ao obter link da Turma:", error);
      alert("Erro ao gerar link da turma");
    }
  };

  // Nova função para excluir sessão
  const handleDeleteSession = async (sessionId: string, sessionName: string) => {
    if (!confirm(`Tem certeza que deseja excluir a turma "${sessionName}"? Esta ação não pode ser desfeita.`)) {
      return;
    }

    try {
      await excluirSessaoQuiz(sessionId);

      // Atualizar a lista de sessões após exclusão
      if (selectedQuiz) {
        const sessoesAtualizadas = await listarSessoesQuiz(selectedQuiz.id);
        setSessoes(sessoesAtualizadas);
      }

      alert("Turma excluída com sucesso!");
    } catch (error) {
      console.error("Erro ao excluir Turma:", error);
      alert("Erro ao excluir Turma. Tente novamente.");
    }
  };

  // Nova função para gerar QR Code da sessão
  const handleGenerateSessionQRCode = async (session: QuizSession, trigger?: HTMLElement) => {
    const attempt = ++qrAttempt.current;
    qrTrigger.current = trigger ?? null;
    setSessionCopyState("idle");
    setSessionMessage("");
    setOpeningQR(true);
    try {
      const linkInfo = await obterLinkQuizSession(session.id);
      const fullUrl = `${typeof window !== "undefined" ? window.location.origin : ""}${linkInfo.link}`;

      if (attempt !== qrAttempt.current) return;
      setSelectedSession(session);
      setSessionQRCodeUrl(fullUrl);
      setIsSessionQRCodeOpen(true);
    } catch (error) {
      console.error("Erro ao gerar QR Code da Turma:", error);
      if (attempt === qrAttempt.current) setSessionMessage("Não foi possível abrir o link da turma. Tente novamente.");
    } finally {
      if (attempt === qrAttempt.current) setOpeningQR(false);
    }
  };

  const handleCopySessionLink = async () => {
    if (!sessionQRCodeUrl || sessionCopyState === "pending") return;
    setSessionCopyState("pending");
    try {
      await navigator.clipboard.writeText(sessionQRCodeUrl);
      setSessionCopyState("copied");
    } catch {
      linkInput.current?.focus();
      linkInput.current?.select();
      setSessionCopyState("manual");
    }
  };

  // Função para fechar dialog do QR Code da sessão
  const handleSessionQRCodeDialogChange = (open: boolean) => {
    setIsSessionQRCodeOpen(open);
    if (!open) {
      setSelectedSession(null);
      setSessionQRCodeUrl("");
      setSessionCopyState("idle");
    }
  };

  return (
    <div className="space-y-8">

      {/* Área de Filtros e Pesquisa */}
      <div className="bg-muted p-6 rounded-lg shadow-lg border border-border">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          <div className="flex items-center gap-3 flex-1">
            <div className="bg-blue-500 p-2 rounded-lg">
              <FaSearch className="text-white text-lg" />
            </div>
            <Input
              placeholder="Buscar quiz por título..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-w-0 flex-1 bg-card border-border rounded-xl shadow-sm"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-purple-500 p-2 rounded-lg">
              <FaFilter className="text-white text-lg" />
            </div>
            <Select
              onValueChange={(value) => setSelectedDisciplina(value === "all" ? null : value)}
              value={selectedDisciplina ?? "all"}
            >
              <SelectTrigger className="w-full sm:w-60 bg-card border-border rounded-xl shadow-sm">
                <SelectValue placeholder="Filtrar por Disciplina" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as Disciplinas</SelectItem>
                {disciplinas.map((disciplina) => (
                  <SelectItem key={disciplina.id} value={disciplina.id}>
                    {disciplina.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={onCreateQuiz}
            className="bg-emerald-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-md transition-all duration-200 flex items-center gap-3"
          >
            <FaPlus className="text-lg" />
            Novo quiz
          </Button>
        </div>
      </div>

      {/* Área de Conteúdo Principal */}
      <div className="bg-card rounded-lg shadow-sm border border-border overflow-hidden">
        {isLoading ? (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
            <p className="text-xl text-muted-foreground">Carregando quizzes…</p>
          </div>
        ) : listError ? (
          <div className="space-y-3 p-5">
            <p role="alert">Não foi possível carregar os quizzes.</p>
            <Button variant="outline" onClick={() => setListAttempt(n => n + 1)}>Tentar novamente</Button>
          </div>
        ) : filteredQuizzes.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-muted rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
              <FaQuestionCircle className="text-4xl text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-2">
              Nenhum quiz encontrado
            </h3>
            <p className="text-muted-foreground mb-6 text-lg">
              {searchQuery || selectedDisciplina
                ? "Tente ajustar os filtros de pesquisa"
                : "Comece criando seu primeiro quiz"}
            </p>
            <Button
              onClick={onCreateQuiz}
              className="bg-[#244db5] text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-md transition-all duration-200 flex items-center gap-3"
            >
              <FaPlus className="text-xl" />
              Criar primeiro quiz
            </Button>
          </div>
        ) : (
          <ul className="divide-y" aria-label="Quizzes cadastrados">
            {filteredQuizzes.map((quiz) => (
              <li key={quiz.id} className="grid min-w-0 gap-3 px-4 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div className="min-w-0">
                  <p className="break-words text-lg font-semibold">{quiz.titulo}</p>
                  <p className="break-words text-sm text-muted-foreground">{disciplinas.find((d) => d.id === quiz.disciplina_id)?.nome ?? "Sem disciplina"}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button onClick={e => handleOpenSessionDialog(quiz, e.currentTarget)}><FaQrcode aria-hidden /> Aplicar em aula</Button>
                  <Button variant="outline" onClick={() => onEditQuiz(quiz.id)}><FaEdit aria-hidden /> Editar</Button>
                  {onViewResults && <Button variant="ghost" onClick={() => onViewResults(quiz.id)}><FaChartBar aria-hidden /> Resultados</Button>}
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(quiz.id)} aria-label={`Excluir quiz ${quiz.titulo}`} className="text-destructive"><FaTrash aria-hidden /></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Diálogo de Gerenciamento de Sessões (reintroduzido e adaptado) */}
      <Dialog open={isSessionDialogOpen} onOpenChange={handleSessionDialogChange}>
        <DialogContent onCloseAutoFocus={event => { if (turmaTrigger.current?.isConnected) { event.preventDefault(); turmaTrigger.current.focus(); } }} className="sm:max-w-[600px] p-6 bg-card rounded-lg shadow-sm">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-foreground text-center mb-4">
              Aplicar {selectedQuiz?.titulo} em aula
            </DialogTitle>
            <DialogDescription>Crie ou escolha a turma. Use o QR Code para iniciar a atividade e o diagnóstico para acompanhar a participação.</DialogDescription>
          </DialogHeader>
          {sessionMessage && <div role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">
            {sessionMessage} {selectedQuiz && <Button variant="ghost" size="sm" onClick={() => handleOpenSessionDialog(selectedQuiz)}>Atualizar turmas</Button>}
          </div>}
          <div className="grid gap-4 py-2">
            <span role="status" className="sr-only">{openingQR ? "Abrindo link da turma…" : ""}</span>
            <div className="flex flex-col sm:flex-row items-center gap-2 mb-4">
              <Input
                ref={turmaInput}
                aria-label="Nome da nova turma"
                placeholder="Nome da turma (opcional)"
                value={newSessionName}
                onChange={(e) => setNewSessionName(e.target.value)}
                className="flex-1 bg-muted border-border rounded-xl shadow-sm"
              />
              <Button
                onClick={handleCreateSession}
                disabled={isCreatingSession}
                className="bg-[#244db5] text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-md transition-all duration-200"
              >
                {isCreatingSession ? "Criando..." : "Criar turma"}
              </Button>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Turmas deste quiz</h3>
            {isLoadingSessions ? (
              <div className="text-center py-4">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-2"></div>
                <p className="text-muted-foreground">Carregando turmas...</p>
              </div>
            ) : sessoes.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">
                Nenhuma Turma criada para este quiz ainda.
              </div>
            ) : (
              <ul className="divide-y rounded-lg border">
                {sessoes.map((sessao) => (
                  <li key={sessao.id} className="space-y-2 p-3">
                    <div>
                      <p className="break-words font-semibold">{sessao.nome}</p>
                      <p className="text-sm text-muted-foreground">{sessao.data} · {sessao.participantes} {sessao.participantes === 1 ? "participante" : "participantes"}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button size="sm" disabled={openingQR} onClick={e => handleGenerateSessionQRCode(sessao, e.currentTarget)}><FaQrcode aria-hidden /> QR Code e link</Button>
                      <Button asChild size="sm" variant="outline"><Link href={`/home/quizzes/diagnostico/${sessao.id}`}>Diagnóstico</Link></Button>
                      {onViewResults && <Button size="sm" variant="ghost" onClick={() => onViewResults(selectedQuiz!.id, sessao.id)}>Resultados</Button>}
                      <Button size="icon" variant="ghost" aria-label={`Excluir turma ${sessao.nome}`} className="text-destructive" onClick={() => handleDeleteSession(sessao.id, sessao.nome)}><FaTrash aria-hidden /></Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <DialogFooter className="mt-4">
            <Button
              onClick={() => handleSessionDialogChange(false)}
              className="bg-gray-300 hover:bg-gray-400 text-foreground font-semibold py-2 px-4 rounded-xl shadow-sm"
            >
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo de QR Code da Sessão (simplificado) */}
      <Dialog open={isSessionQRCodeOpen} onOpenChange={handleSessionQRCodeDialogChange}>
        <DialogContent onCloseAutoFocus={event => { const target = qrTrigger.current ?? turmaInput.current; if (target?.isConnected) { event.preventDefault(); target.focus(); } }} className="sm:max-w-[425px] p-6 bg-card rounded-lg shadow-sm">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-foreground text-center mb-2">
              QR Code da Turma
            </DialogTitle>
            <DialogDescription>Compartilhe o QR Code ou o link com {selectedSession?.nome || "a turma"}.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-xl mb-4">
            {sessionQRCodeUrl ? (
              <div className="max-w-full bg-white p-3"><QRCode value={sessionQRCodeUrl} size={176} level="H" className="h-auto max-w-full" /></div>
            ) : (
              <p className="text-muted-foreground">Gerando QR Code...</p>
            )}
          </div>
          {sessionQRCodeUrl && (
            <div className="flex flex-col gap-2 items-center">
              <label htmlFor="quiz-session-url" className="self-start text-sm font-semibold">Link da turma</label>
              <Input ref={linkInput} id="quiz-session-url" type="text" value={sessionQRCodeUrl} readOnly />
              <Button variant="outline" onClick={handleCopySessionLink} disabled={sessionCopyState === "pending"} className="min-h-11">
                <Copy className="size-4" aria-hidden /> {sessionCopyState === "pending" ? "Copiando…" : "Copiar link"}
              </Button>
              <div role="status" className="min-h-5 text-center text-sm text-muted-foreground">
                {sessionCopyState === "copied" && "Link copiado."}
                {sessionCopyState === "manual" && "Não deu para copiar automaticamente. Copie o link no campo acima."}
              </div>
            </div>
          )}
          <DialogFooter className="mt-4">
            <Button
              onClick={() => handleSessionQRCodeDialogChange(false)}
              variant="outline"
            >
              Voltar às turmas
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <div className="bg-muted p-6 rounded-lg shadow-lg border border-border">
        <p className="text-2xl font-bold mt-2 mb-4 align-middle">Instruções</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Editar */}
          <div className="bg-[#244db5] backdrop-blur-sm p-4 rounded-xl shadow-md text-white">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-lg border-2 border-white/30 bg-white/20 flex items-center justify-center">
                  <FaEdit className="text-white text-base" />
                </div>
              </div>
              <div className="flex-1">
                <p className="text-lg font-bold">Editar Quiz</p>
                <p className="text-blue-100 text-xs font-medium leading-relaxed">
                  Permite fazer alterações nas perguntas, respostas ou título do quiz.
                </p>
              </div>
            </div>
          </div>

          {/* Estatísticas */}
          <div className="bg-emerald-700 backdrop-blur-sm p-4 rounded-xl shadow-md text-white">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-lg border-2 border-white/30 bg-white/20 flex items-center justify-center">
                  <FaChartBar className="text-white text-base" />
                </div>
              </div>
              <div className="flex-1">
                <p className="text-lg font-bold">Visualizar Estatísticas</p>
                <p className="text-green-100 text-xs font-medium leading-relaxed">
                  Mostra os dados de desempenho dos participantes, como quantas pessoas responderam, acertos e erros.
                </p>
              </div>
            </div>
          </div>

          {/* QR Code */}
          <div className="bg-[#244db5] backdrop-blur-sm p-4 rounded-xl shadow-md text-white">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-lg border-2 border-white/30 bg-white/20 flex items-center justify-center">
                  <FaQrcode className="text-white text-base" />
                </div>
              </div>
              <div className="flex-1">
                <p className="text-lg font-bold">Gerar QR Code</p>
                <p className="text-purple-100 text-xs font-medium leading-relaxed">
                  Cria um código QR que pode ser escaneado para acessar o quiz rapidamente.
                </p>
              </div>
            </div>
          </div>

          {/* Excluir */}
          <div className="bg-red-700 backdrop-blur-sm p-4 rounded-xl shadow-md text-white">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-lg border-2 border-white/30 bg-white/20 flex items-center justify-center">
                  <FaTrash className="text-white text-base" />
                </div>
              </div>
              <div className="flex-1">
                <p className="text-lg font-bold">Excluir Quiz</p>
                <p className="text-red-100 text-xs font-medium leading-relaxed">
                  Remove o quiz de forma permanente. Essa ação não pode ser desfeita.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default QuizList;



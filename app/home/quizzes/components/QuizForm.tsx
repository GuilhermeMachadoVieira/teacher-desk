"use client";

import { useEffect, useRef, useState } from "react";
import { FaPlus, FaTrash, FaQuestionCircle, FaLightbulb, FaCheckCircle } from "react-icons/fa";
import Link from "next/link";
import { useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { saveQuiz, buscarQuizParaEdicao, atualizarQuiz, listarDisciplinas } from "../action";

interface Question {
  text: string;
  options: string[];
  correctAnswer: number;
}

interface Disciplina {
  id: string;
  nome: string;
}

interface QuizFormProps {
  quizId?: string;
  onCancel?: () => void;
  onSave?: () => void;
}

export default function QuizForm({ quizId, onCancel, onSave }: QuizFormProps) {
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState<Question[]>([
    { text: "", options: ["", ""], correctAnswer: 0 },
  ]);
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [disciplinaId, setDisciplinaId] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [disciplinesState, setDisciplinesState] = useState<"loading" | "ready" | "error">("loading");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [quizLoadError, setQuizLoadError] = useState(false);
  const saveInFlight = useRef(false);
  const messageRef = useRef<HTMLParagraphElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isEditing = !!quizId;

  useEffect(() => {
    async function fetchDisciplinas() {
      setDisciplinesState("loading");
      try {
        const data = await listarDisciplinas();
        setDisciplinas(data);
        setDisciplinesState("ready");
      } catch (error: any) {
        console.error("Erro ao carregar disciplinas:", error);
        setDisciplinesState("error");
      }
    }
    fetchDisciplinas();
  }, [loadAttempt]);



  const loadQuizData = useCallback(
    async (id: string) => {
      setIsLoading(true);
      setQuizLoadError(false);
      try {
        const quizData = await buscarQuizParaEdicao(id);
        setTitle(quizData.titulo);
        setDisciplinaId(quizData.disciplina_id);
        setQuestions(quizData.questions);
      } catch (error: any) {
        console.error("Erro ao carregar quiz:", error);
        setQuizLoadError(true);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (isEditing && quizId) {
      loadQuizData(quizId);
    }
  }, [isEditing, quizId, loadQuizData]);

  const handleAddQuestion = () => {
    setQuestions([...questions, { text: "", options: ["", ""], correctAnswer: 0 }]);
  };

  const handleRemoveQuestion = (index: number) => {
    const updated = [...questions];
    updated.splice(index, 1);
    setQuestions(updated);
  };

  const handleAddOption = (qIndex: number) => {
    const updated = [...questions];
    updated[qIndex].options.push("");
    setQuestions(updated);
  };

  const handleRemoveOption = (qIndex: number, optIndex: number) => {
    const updated = [...questions];
    updated[qIndex].options.splice(optIndex, 1);
    // Se a resposta correta era a opção removida, mudar para a primeira opção
    if (updated[qIndex].correctAnswer >= optIndex && updated[qIndex].correctAnswer > 0) {
      updated[qIndex].correctAnswer = updated[qIndex].correctAnswer - 1;
    }
    setQuestions(updated);
  };

  useEffect(() => {
    if (saveError) messageRef.current?.focus();
  }, [saveError]);

  const handleSave = async () => {
    if (saveInFlight.current || quizLoadError || disciplinesState !== "ready") return;
    setSaveError(null);
    if (!disciplinaId || !title.trim() || questions.some(q => !q.text.trim() || q.options.length < 2 || q.options.some(o => !o.trim()))) {
      setSaveError("Preencha o título, selecione a disciplina e escreva a pergunta e todas as alternativas.");
      return;
    }
    saveInFlight.current = true;
    setIsPending(true);
    try {
      if (isEditing && quizId) await atualizarQuiz(quizId, title, questions, disciplinaId);
      else await saveQuiz(title, questions, disciplinaId);
      onSave?.();
    } catch (error) {
      console.error("Falha no salvamento do quiz:", error);
      setSaveError("Não foi possível confirmar o salvamento. Seu texto continua aqui. Antes de repetir, confira a lista de quizzes em outra aba para evitar duplicar.");
    } finally {
      saveInFlight.current = false;
      setIsPending(false);
    }
  };

  if (quizLoadError) {
    return <div className="td-panel space-y-3 p-4">
      <p role="alert">Não foi possível abrir este quiz para edição. Nenhuma alteração foi feita.</p>
      <div className="flex flex-wrap gap-2">
        {quizId && <Button onClick={() => loadQuizData(quizId)}>Tentar novamente</Button>}
        {onCancel && <Button variant="outline" onClick={onCancel}>Voltar aos quizzes</Button>}
      </div>
    </div>;
  }

  if (isLoading) {
    return (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="bg-card rounded-lg shadow-sm p-8 border border-border">
            <div className="flex items-center space-x-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="text-xl text-muted-foreground">Carregando dados do quiz...</p>
            </div>
          </div>
        </div>

    );
  }

  return (
    <div className="space-y-8">
      {!isEditing && (
        <details className="td-panel px-4 py-3 text-sm">
          <summary className="td-focus cursor-pointer font-semibold">Dicas para escrever perguntas</summary>
          <p className="mt-2 max-w-prose text-muted-foreground">Escreva perguntas claras, use pelo menos duas alternativas plausíveis e marque a correta em cada uma.</p>
        </details>
      )}

      {/* Formulário Principal */}
      <fieldset disabled={isPending} className="grid min-w-0 gap-6 lg:grid-cols-3">
        {/* Coluna Principal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informações Básicas */}
          <Card className="border-0 shadow-sm bg-card rounded-lg overflow-hidden">
            <CardHeader className="bg-muted p-6">
              <CardTitle className="flex items-center space-x-3 text-xl">
                <div className="bg-blue-500 p-2 rounded-xl">
                  <FaQuestionCircle className="text-white" />
                </div>
                <span className="text-foreground">Informações Básicas</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div>
                <Label htmlFor="title" className="text-lg font-semibold text-muted-foreground">
                  Título do Quiz *
                </Label>
                <Input
                  id="title"
                  placeholder="Digite um título atrativo para seu quiz"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-2 h-12 text-lg border-2 border-border rounded-xl focus:border-primary transition-colors"
                />
              </div>

              <div>
                <Label htmlFor="disciplina" className="text-lg font-semibold text-muted-foreground">
                  Disciplina *
                </Label>
                <Select disabled={isPending || disciplinesState !== "ready" || disciplinas.length === 0} value={disciplinaId ?? ""} onValueChange={(val) => setDisciplinaId(val)}>
                  <SelectTrigger id="disciplina" className="mt-2 h-12 text-lg border-2 border-border rounded-xl">
                    <SelectValue placeholder={disciplinesState === "loading" ? "Carregando disciplinas…" : "Selecione uma disciplina"} />
                  </SelectTrigger>
                  <SelectContent>
                    {disciplinas.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {disciplinesState === "ready" && disciplinas.length === 0 && (
                  <p className="mt-2 text-sm text-muted-foreground">Você precisa de uma disciplina para salvar.{" "}
                    <Link target="_blank" rel="noopener noreferrer" href="/header/perfil#disciplinas" className="font-semibold text-primary underline">Cadastrar disciplina (nova aba)</Link>{" "}
                    <button type="button" onClick={() => setLoadAttempt(n => n + 1)} className="font-semibold text-primary underline">Atualizar lista</button>
                  </p>
                )}
                {disciplinesState === "error" && <p role="alert" className="mt-2 text-sm text-destructive">Não foi possível carregar as disciplinas.{" "}
                  <button type="button" onClick={() => setLoadAttempt(n => n + 1)} className="font-semibold underline">Tentar novamente</button>
                </p>}
              </div>
            </CardContent>
          </Card>

          {/* Perguntas */}
          <div className="space-y-6">
            {questions.map((q, i) => (
              <Card key={i} className="border-0 shadow-sm bg-card rounded-lg overflow-hidden">
                <CardHeader className="bg-muted p-6">
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="bg-[#244db5] text-white rounded-xl p-3 font-bold">
                        {i + 1}
                      </div>
                      <span className="text-xl text-foreground">Pergunta {i + 1}</span>
                    </div>
                    {questions.length > 1 && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleRemoveQuestion(i)}
                        title="Remover pergunta"
                        className="bg-red-500 hover:bg-red-600 rounded-xl shadow-lg"
                      >
                        <FaTrash size={14} />
                      </Button>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div>
                    <Label htmlFor={`question-${i}`} className="text-lg font-semibold text-muted-foreground">
                      Texto da pergunta *
                    </Label>
                    <Input
                      id={`question-${i}`}
                      placeholder="Digite sua pergunta aqui..."
                      value={q.text}
                      onChange={(e) => {
                        const updated = [...questions];
                        updated[i].text = e.target.value;
                        setQuestions(updated);
                      }}
                      className="mt-2 h-12 text-lg border-2 border-border rounded-xl focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-lg font-semibold text-muted-foreground">
                        Opções de resposta *
                      </Label>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleAddOption(i)}
                        className="flex items-center gap-2 rounded-xl border-2 hover:bg-blue-50 hover:border-blue-300"
                      >
                        <FaPlus size={12} /> Adicionar opção
                      </Button>
                    </div>
                    
                    <p className="text-sm text-muted-foreground">
                      Clique no círculo para marcar a resposta correta:
                    </p>
                    
                    <RadioGroup
                      value={String(q.correctAnswer)}
                      onValueChange={(val) => {
                        const updated = [...questions];
                        updated[i].correctAnswer = Number(val);
                        setQuestions(updated);
                      }}
                    >
                      {q.options.map((opt, j) => (
                        <div key={j} className="flex items-center gap-3 p-3 bg-muted rounded-xl border border-border">
                          <RadioGroupItem 
                            value={String(j)} 
                            id={`q${i}-opt${j}`}
                            className="text-green-600 w-5 h-5"
                          />
                          <Input
                            placeholder={`Opção ${j + 1}`}
                            value={opt}
                            onChange={(e) => {
                              const updated = [...questions];
                              updated[i].options[j] = e.target.value;
                              setQuestions(updated);
                            }}
                            className="flex-1 border-0 bg-card h-10"
                          />
                          {q.options.length > 2 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveOption(i, j)}
                              title="Remover opção"
                              className="text-red-500 hover:bg-red-50 rounded-lg"
                            >
                              <FaTrash size={14} />
                            </Button>
                          )}
                        </div>
                      ))}
                    </RadioGroup>
                    
                    {q.correctAnswer !== undefined && q.options[q.correctAnswer] && (
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900 dark:to-emerald-900 p-4 rounded-xl border border-green-200 dark:border-green-700">
                        <div className="flex items-center space-x-3">
                          <FaCheckCircle className="text-green-600 text-xl" />
                          <div>
                            <p className="font-semibold text-green-700 dark:text-green-300">
                              Resposta correta selecionada
                            </p>
                            <p className="text-green-600 dark:text-green-400">
                              {q.options[q.correctAnswer] || "Opção não preenchida"}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Botão Adicionar Pergunta */}
          <div className="text-center">
            <Button 
              onClick={handleAddQuestion} 
              className="bg-[#244db5] text-white px-8 py-4 rounded-lg font-semibold text-lg shadow-sm hover:shadow-2xl transition-all duration-200 flex items-center gap-3 mx-auto"
            >
              <FaPlus size={16} /> Adicionar Nova Pergunta
            </Button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Resumo */}
          <Card className="border-0 shadow-sm bg-card rounded-lg overflow-hidden sticky top-4">
            <CardHeader className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900 dark:to-orange-900 p-6">
              <CardTitle className="flex items-center space-x-3">
                <div className="bg-amber-700 p-2 rounded-xl">
                  <FaLightbulb className="text-white" />
                </div>
                <span className="text-foreground">Resumo do Quiz</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Perguntas:</span>
                <span className="font-bold text-xl text-blue-600">{questions.length}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Opções totais:</span>
                <span className="font-bold text-xl text-green-600">
                  {questions.reduce((acc, q) => acc + q.options.length, 0)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Disciplina:</span>
                <span className="font-bold text-purple-600">
                  {disciplinaId ? disciplinas.find(d => d.id === disciplinaId)?.nome || "N/A" : "Não selecionada"}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Ações */}
          <Card className="border-0 shadow-sm bg-card rounded-lg overflow-hidden">
            <CardContent className="p-6 space-y-4">
              {onCancel && (
                <Button 
                  variant="outline" 
                  onClick={onCancel}
                  className="w-full h-12 text-lg rounded-xl border-2 hover:bg-accent"
                >
                  Cancelar
                </Button>
              )}
              {saveError && <p ref={messageRef} role="alert" tabIndex={-1} className="rounded-md border border-destructive p-3 text-sm text-destructive">{saveError}</p>}
              <span role="status" className="sr-only">{isPending ? "Salvando quiz. Aguarde." : ""}</span>
              <Button
                onClick={handleSave} 
                disabled={isPending || disciplinesState !== "ready" || disciplinas.length === 0}
                className="min-h-11 w-full"
              >
                {isPending ? (
                  <div className="flex items-center space-x-2">
                    <div aria-hidden className="motion-safe:animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
                    <span>Salvando...</span>
                  </div>
                ) : (
                  <>
                    {isEditing ? "Atualizar Quiz" : "Salvar Quiz"}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Lembrete */}
          <Card className="border-0 shadow-sm bg-muted rounded-lg overflow-hidden">
            <CardContent className="p-6">
              <h4 className="font-bold mb-3 text-purple-700 dark:text-purple-300 flex items-center space-x-2">
                <FaCheckCircle />
                <span>Checklist Final</span>
              </h4>
              <ul className="space-y-2 text-sm text-purple-600 dark:text-purple-400">
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                  <span>Título preenchido</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                  <span>Disciplina selecionada</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                  <span>Pelo menos 2 opções por pergunta</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                  <span>Resposta correta marcada</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </fieldset>
    </div>
  );
}
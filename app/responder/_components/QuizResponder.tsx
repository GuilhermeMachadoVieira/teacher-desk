"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { Quiz, Participante, QuizEtapa, Pergunta } from "./types";
import { QuizService } from "./QuizService";
import { LoadingScreen } from "./LoadingScreen";
import { ErrorScreen } from "./ErrorScreen";
import { QuizHeader } from "./QuizHeader";
import { ProgressBar } from "./ProgressBar";
import { ParticipantInfoForm } from "./ParticipantInfoForm";
import { QuizQuestion } from "./QuizQuestion"; 
import { QuizResult } from "./QuizResult";
import { Trophy, Clock, Zap, Award } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/button";

export default function QuizResponder() {
  const [mounted, setMounted] = useState(false);
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const sessionId = searchParams.get("session"); // Parâmetro para sessão
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [participante, setParticipante] = useState<Participante>({ nome: "", ra: "" });
  const [participanteId, setParticipanteId] = useState<string | null>(null);
  const [etapa, setEtapa] = useState<QuizEtapa>("info");
  const [votado, setVotado] = useState(false);
  const [acertos, setAcertos] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0); // Novo estado para o score
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [actionError, setActionError] = useState<string | null>(null);
  const [needsFinishRetry, setNeedsFinishRetry] = useState(false);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const answerPending = useRef(false);
  const startPending = useRef(false);
  const finishPending = useRef(false);
  const [quizLoaded, setQuizLoaded] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const startTimeRef = useRef<number>(0);
  const [sessionInfo, setSessionInfo] = useState<{id: string, nome: string} | null>(null);
  
  // Novos estados para elementos interativos
  const [tempoDecorrido, setTempoDecorrido] = useState<number>(0);
  const [showFeedback, setShowFeedback] = useState<boolean>(false);
  const [feedbackCorreto, setFeedbackCorreto] = useState<boolean>(false);
  const [streakAcertos, setStreakAcertos] = useState<number>(0);
  const [showStreakBonus, setShowStreakBonus] = useState<boolean>(false);
  const [showCountdown, setShowCountdown] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(3);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streakTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Garantir que o componente está montado no cliente
  useEffect(() => {
    setMounted(true);
  }, []);

  // Carregar o quiz e a sessão (se houver)
  useEffect(() => {
    if (!mounted || !id) return;

    let cancelled = false;
    setQuizLoaded(false);
    setLoadError(null);
    setSessionInfo(null);

    async function fetchQuizAndSession() {
      try {
        const quizData = await QuizService.fetchQuiz(id!);
        if (cancelled) return;
        if (!quizData?.perguntas?.length) {
          setLoadError("O quiz não existe ou ainda não tem perguntas. Confira o link com o professor.");
          return;
        }
        if (sessionId) {
          const sessionData = await QuizService.fetchQuizSession(sessionId, id!);
          if (cancelled) return;
          if (!sessionData) {
            setLoadError("Este link não corresponde a uma turma do quiz. Peça o link atualizado ao professor.");
            return;
          }
          setSessionInfo({
            id: sessionData.id,
            nome: sessionData.nome_sessao || `Sessão de ${new Date(sessionData.created_at).toLocaleDateString("pt-BR")}`
          });
        }
        setQuiz(quizData);
        setQuizLoaded(true);
      } catch {
        if (!cancelled) setLoadError("Não conseguimos carregar o quiz. Confira a conexão e tente novamente.");
      }
    }
    void fetchQuizAndSession();
    return () => { cancelled = true; };
  }, [mounted, id, sessionId, loadAttempt]);

  // Timer para atualizar o tempo decorrido
  useEffect(() => {
    if (etapa === "quiz" && startTimeRef.current > 0) {
      timerRef.current = setInterval(() => {
        setTempoDecorrido(Date.now() - startTimeRef.current);
      }, 100);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [etapa, startTimeRef.current]);

  // Iniciar o quiz com contagem regressiva
  const iniciarQuiz = async (dadosParticipante: Participante) => {
    if (!quiz || startPending.current || showCountdown || participanteId) return;
    startPending.current = true;
    setActionError(null);
    setParticipante(dadosParticipante);
    setLoading(true);
    
    try {
      // Passar o sessionId se existir
      const participanteId = await QuizService.criarParticipante(
        dadosParticipante, 
        quiz.id,
        sessionId || undefined
      );
      
      if (participanteId) {
        setParticipanteId(participanteId);
        
        // Iniciar contagem regressiva
        setShowCountdown(true);
        setCountdown(3);
        
        let count = 3;
        const countdownInterval = setInterval(() => {
          count -= 1;
          setCountdown(count);
          
          if (count <= 0) {
            clearInterval(countdownInterval);
            setShowCountdown(false);
            setEtapa("quiz");
            startTimeRef.current = Date.now(); // Inicia o timer para a primeira pergunta
          }
        }, 1000);
      } else {
        throw new Error("Erro ao registrar participante");
      }
    } catch (error) {
      console.error("Erro ao iniciar quiz:", error);
      setActionError("Não foi possível começar. Seus dados continuam aqui. Tente novamente.");
    } finally {
      startPending.current = false;
      setLoading(false);
    }
  };

  // Função para disparar confetti quando acertar
  const triggerConfetti = () => {
    confetti({
      disableForReducedMotion: true,
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  // Função para finalizar o quiz automaticamente
  const finalizarQuizAutomatico = async () => {
    if (!quiz || !participanteId || finishPending.current) return;
    finishPending.current = true;
    setActionError(null);
    setLoading(true);
    try {
      // Agora enviarRespostas retorna um objeto com acertos e score
      const resultado = await QuizService.enviarRespostas(participanteId);
      
      setAcertos(resultado.acertos);
      setScore(resultado.score);
      setVotado(true);
      setEtapa("resultado");
      
      // Disparar confetti para celebrar a conclusão
      if (resultado.acertos / quiz.perguntas.length >= 0.7) {
        setTimeout(() => {
          triggerConfetti();
        }, 500);
      }
    } catch (error) {
      console.error("Erro ao enviar respostas:", error);
      setNeedsFinishRetry(true);
      setActionError("As respostas foram registradas, mas não conseguimos abrir o resultado. Tente finalizar novamente.");
    } finally {
      finishPending.current = false;
      setLoading(false);
    }
  };

  // Selecionar resposta e salvar tempo
  const selecionarResposta = async (opcaoId: string) => {
    if (!quiz || votado || !participanteId || answerPending.current || quiz.perguntas[currentQuestionIndex]?.respostaSelecionada) return;
    answerPending.current = true;
    setSubmittingAnswer(true);
    setActionError(null);

    const tempoResposta = Date.now() - startTimeRef.current;
    const perguntaAtual = quiz.perguntas[currentQuestionIndex];

    try {
      const resposta = await QuizService.salvarResposta(participanteId, perguntaAtual.id, opcaoId);
      const isCorreta = resposta.correta;
      // Atualizar streak de acertos
      if (isCorreta) {
        setStreakAcertos(prev => prev + 1);
        if (streakAcertos + 1 >= 3) { // 3 acertos consecutivos
          setShowStreakBonus(true);
          triggerConfetti();
        
          // Esconder o bônus após 2 segundos
          if (streakTimerRef.current) {
            clearTimeout(streakTimerRef.current);
          }
          streakTimerRef.current = setTimeout(() => {
            setShowStreakBonus(false);
          }, 2000);
        }
      } else {
        setStreakAcertos(0);
      }

      setQuiz(prevQuiz => {
        if (!prevQuiz) return prevQuiz;
        
        const novasPerguntas = [...prevQuiz.perguntas];
        novasPerguntas[currentQuestionIndex] = {
          ...novasPerguntas[currentQuestionIndex],
          opcoes: perguntaAtual.opcoes.map(opcao => ({ ...opcao, correta: resposta.corretas?.includes(opcao.id) ?? false })),
          respostaSelecionada: opcaoId,
          tempoRespostaMs: tempoResposta
        };

        return { ...prevQuiz, perguntas: novasPerguntas };
      });

      // Mostrar feedback de resposta
      setFeedbackCorreto(isCorreta);
      setShowFeedback(true);
      
      // Esconder feedback após 1.5 segundos e prosseguir
      setTimeout(() => {
        setShowFeedback(false);
        
        // Se não for a última pergunta, avançar automaticamente
        if (currentQuestionIndex < (quiz?.perguntas.length || 0) - 1) {
          setTimeout(() => {
            setCurrentQuestionIndex(prevIndex => prevIndex + 1);
            startTimeRef.current = Date.now(); // Reinicia o timer para a próxima pergunta
          }, 500);
        } else {
          // É a última pergunta, finalizar automaticamente
          setTimeout(() => {
            finalizarQuizAutomatico();
          }, 500);
        }
      }, 1500);
    } catch (error) {
      console.error("Erro ao salvar resposta:", error);
      setActionError("Não foi possível confirmar sua resposta. Toque na alternativa para tentar novamente.");
    } finally {
      answerPending.current = false;
      setSubmittingAnswer(false);
    }
  };

  // Formatar tempo para exibição
  const formatarTempo = (ms: number) => {
    const segundos = Math.floor(ms / 1000);
    const minutos = Math.floor(segundos / 60);
    const segundosRestantes = segundos % 60;
    
    return `${minutos.toString().padStart(2, '0')}:${segundosRestantes.toString().padStart(2, '0')}`;
  };

  // Aguardar montagem no cliente
  if (!mounted) {
    return <LoadingScreen />;
  }

  // Verificar se o ID do quiz foi fornecido
  if (!id) {
    return <ErrorScreen />;
  }

  if (loadError) {
    return <ErrorScreen title="Não foi possível abrir o quiz" message={loadError} onRetry={() => setLoadAttempt(n => n + 1)} />;
  }

  if (!quizLoaded) {
    return <LoadingScreen message="Carregando questionário..." subMessage="Preparando seu quiz, aguarde um momento." />;
  }

  // Exibir tela de contagem regressiva
  if (showCountdown) {
    return (
      <div className="td-activity-surface flex flex-col items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-muted-foreground mb-4">Prepare-se!</h2>
          <div className="text-6xl sm:text-8xl font-bold text-blue-600 mb-8 animate-pulse">
            {countdown}
          </div>
          <p className="text-muted-foreground text-sm sm:text-base">O quiz começará em instantes...</p>
        </div>
      </div>
    );
  }

  // Exibir formulário de informações do participante
  if (etapa === "info") {
    return (
      <div className="td-activity-surface p-4 sm:p-6">
        <div className="max-w-2xl mx-auto">
          {quiz && (
            <>
              <QuizHeader 
                quiz={quiz}
                sessionInfo={sessionInfo}
              />
              {actionError && <p role="alert" className="mb-3 rounded-md border border-destructive p-3 text-destructive">{actionError}</p>}
              <ParticipantInfoForm 
                onSubmit={iniciarQuiz} 
                loading={loading} 
              />
            </>
          )}
        </div>
      </div>
    );
  }

  // Exibir resultado do quiz
  if (etapa === "resultado" && acertos !== null) {
    return (
      <QuizResult 
        quiz={quiz!} 
        participante={participante} 
        acertos={acertos} 
        score={score}
        sessionInfo={sessionInfo}
      />
    );
  }

  // Exibir quiz em andamento
  return (
    <div className="td-activity-surface">
      {/* Header compacto no mobile durante o quiz */}
      <div className="md:hidden bg-white shadow-sm border-b border-border sticky top-0 z-10">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-[#244db5] p-1.5 rounded-lg">
                <div className="w-4 h-4 text-white flex items-center justify-center text-xs font-bold">
                  {quiz?.titulo.charAt(0).toUpperCase()}
                </div>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground truncate max-w-[120px]">
                  {quiz?.titulo}
                </h2>
                <p className="text-xs text-muted-foreground">{participante.nome}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-xs text-muted-foreground">
                {currentQuestionIndex + 1}/{quiz?.perguntas.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Header completo no desktop */}
      <QuizHeader 
        quiz={quiz!}
        participanteNome={participante.nome}
        participanteRA={participante.ra}
        respondidas={currentQuestionIndex + 1}
        showStats={false}
        sessionInfo={sessionInfo}
        hideOnMobile={true}
      />
      
      <div className="max-w-2xl mx-auto p-4 sm:p-6">
        {quiz && (
          <>
            {/* Barra de progresso e informações */}
            <div className="mb-4 sm:mb-6">
              <div className="flex justify-between items-center mb-2">
                <div className="text-sm text-muted-foreground hidden md:block">
                  Pergunta {currentQuestionIndex + 1} de {quiz.perguntas.length}
                </div>
                
                {/* Streak de acertos e Timer */}
                <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
                  <div className="flex items-center gap-1 bg-amber-100 text-amber-800 px-2 sm:px-3 py-1 rounded-full">
                    <Zap size={14} className="sm:w-4 sm:h-4" />
                    <span className="font-medium text-sm">{streakAcertos}</span>
                  </div>
                  
                  <div className="flex items-center gap-1 bg-blue-100 text-blue-800 px-2 sm:px-3 py-1 rounded-full">
                    <Clock size={14} className="sm:w-4 sm:h-4" />
                    <span className="font-medium text-sm">{formatarTempo(tempoDecorrido)}</span>
                  </div>
                </div>
              </div>
              
              <ProgressBar 
                value={((currentQuestionIndex + 1) / quiz.perguntas.length) * 100}
                className="h-2"
              />
            </div>
            
            {/* Animação de streak bonus */}
            <AnimatePresence>
              {showStreakBonus && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="fixed top-1/4 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 px-4"
                >
                  <div className="bg-amber-700 text-white px-4 sm:px-6 py-3 rounded-xl shadow-lg flex items-center gap-2">
                    <Award size={20} className="sm:w-6 sm:h-6" />
                    <span className="text-lg sm:text-xl font-bold">Sequência de {streakAcertos} acertos!</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Pergunta atual */}
            <div className="relative">
              {/* Feedback de resposta */}
              <AnimatePresence>
                {showFeedback && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center z-10"
                  >
                    <div role="status" className={`text-white text-2xl sm:text-4xl font-bold p-6 sm:p-8 rounded-lg ${
                      feedbackCorreto 
                        ? "bg-green-500/90" 
                        : "bg-red-500/90"
                    }`}>
                      {feedbackCorreto ? "Correto!" : "Resposta incorreta"}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              
              <div className={showFeedback ? "opacity-30" : ""}>
                <QuizQuestion
                  pergunta={quiz.perguntas[currentQuestionIndex]}
                  onSelectOption={selecionarResposta}
                  disabled={submittingAnswer || showFeedback || Boolean(quiz.perguntas[currentQuestionIndex]?.respostaSelecionada)}
                  index={currentQuestionIndex}
                />
              </div>
            </div>
            
            {submittingAnswer && <p role="status" className="mt-3 text-sm text-muted-foreground">Registrando sua resposta…</p>}
            {actionError && <p role="alert" className="mt-3 rounded-md border border-destructive p-3 text-destructive">{actionError}</p>}
            {needsFinishRetry && <Button className="mt-3" disabled={loading} onClick={finalizarQuizAutomatico}>{loading ? "Finalizando…" : "Tentar finalizar novamente"}</Button>}

            {/* Indicador de progresso na parte inferior */}
            <div className="mt-6 text-center">
              <div className="text-sm text-muted-foreground">
                {currentQuestionIndex === quiz.perguntas.length - 1 ? (
                  <span className="flex items-center justify-center gap-2 text-green-600 font-medium">
                    <Trophy size={16} />
                    Última pergunta!
                  </span>
                ) : (
                  `${quiz.perguntas.length - currentQuestionIndex - 1} perguntas restantes`
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
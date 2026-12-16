"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ArrowLeft, RefreshCw, Users, Target, TrendingUp, Clock, Award, BarChart3, Tag, Trophy, Medal, Star } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RankingItem } from "../../../responder/_components/types"; 

interface Resultado {
  resumo: {
    total_participantes: number;
    total_perguntas: number;
    taxa_acerto_geral: number;
  };
  ranking: RankingItem[]; 
  perguntas: {
    id: string;
    texto: string;
    totalRespostas: number;
    totalAcertos: number;
    percentualAcerto: number;
  }[];
  sessao?: {
    id: string;
    nome: string;
    data: string;
  } | null;
}

interface QuizResultadosProps {
  quizId: string;
  sessionId?: string;
  onBack?: () => void;
}

export default function QuizResultados({ quizId, sessionId, onBack }: QuizResultadosProps) {
  const [dados, setDados] = useState<Resultado | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessoes, setSessoes] = useState<{id: string, nome: string}[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | undefined>(sessionId);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);

  const fetchSessoes = React.useCallback(async () => {
    if (!quizId) return;
    
    setIsLoadingSessions(true);
    try {
      const response = await fetch(`/api/quizzes/sessoes?quizId=${quizId}`);
      if (!response.ok) {
        throw new Error("Erro ao buscar sessões");
      }
      const data = await response.json();
      setSessoes(data);
    } catch (error) {
      console.error("Erro ao buscar sessões:", error);
    } finally {
      setIsLoadingSessions(false);
    }
  }, [quizId]);

  const fetchResultados = React.useCallback(async () => {
    if (!quizId) {
      setError("ID do quiz não fornecido");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      console.log("Buscando resultados para quiz:", quizId, "Turma:", selectedSessionId);
      let url = `/api/quizzes/resultados?quizId=${quizId}`;
      if (selectedSessionId) {
        url += `&sessionId=${selectedSessionId}`;
      }
      
      const res = await fetch(url);
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Erro HTTP: ${res.status}`);
      }
      
      const data = await res.json();
      console.log("Dados recebidos:", data);
      setDados(data);
    } catch (error) {
      console.error("Erro ao carregar resultados:", error);
      setError(error instanceof Error ? error.message : "Erro desconhecido");
      setDados(null);
    } finally {
      setLoading(false);
    }
  }, [quizId, selectedSessionId]);

  useEffect(() => {
    fetchSessoes();
  }, [quizId, fetchSessoes]);

  useEffect(() => {
    fetchResultados();
  }, [quizId, selectedSessionId, fetchResultados]);

  const formatarTempo = (tempoMs: number) => {
    if (tempoMs === 0 || !tempoMs) return "N/A";
    
    const segundos = Math.floor(tempoMs / 1000);
    const minutos = Math.floor(segundos / 60);
    const segundosRestantes = segundos % 60;
    
    if (minutos > 0) {
      return `${minutos}m ${segundosRestantes}s`;
    }
    return `${segundosRestantes}s`;
  };

  const formatarTempoDetalhado = (tempoMs: number) => {
    if (tempoMs === 0 || !tempoMs) return "0s";
    
    const segundos = Math.floor(tempoMs / 1000);
    const minutos = Math.floor(segundos / 60);
    const horas = Math.floor(minutos / 60);
    
    const minutosRestantes = minutos % 60;
    const segundosRestantes = segundos % 60;
    
    if (horas > 0) {
      return `${horas}h ${minutosRestantes}m ${segundosRestantes}s`;
    }
    if (minutos > 0) {
      return `${minutos}m ${segundosRestantes}s`;
    }
    return `${segundosRestantes}s`;
  };

  const getRankingIcon = (posicao: number) => {
    switch (posicao) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Medal className="w-5 h-5 text-amber-600" />;
      default:
        return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-muted-foreground">{posicao}</span>;
    }
  };

  const getRankingBadgeColor = (posicao: number) => {
    switch (posicao) {
      case 1:
        return "bg-amber-700 text-yellow-900";
      case 2:
        return "bg-gradient-to-r from-gray-300 to-gray-400 text-foreground";
      case 3:
        return "bg-amber-700 text-amber-900";
      default:
        return "bg-muted text-blue-800";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-card rounded-lg shadow-sm border border-border overflow-hidden">
            <div className="bg-[#244db5] px-8 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {onBack && (
                    <Button 
                      variant="outline" 
                      onClick={onBack} 
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20 flex items-center gap-2"
                    >
                      <ArrowLeft size={16} />
                      Voltar
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="p-8">
              <div className="text-center py-16">
                <div className="bg-[#244db5] p-4 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                  <RefreshCw className="animate-spin h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Carregando Resultados</h3>
                <p className="text-lg text-muted-foreground">Processando dados dos participantes...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-card rounded-lg shadow-sm border border-border overflow-hidden">
            <div className="bg-red-700 px-8 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {onBack && (
                    <Button 
                      variant="outline" 
                      onClick={onBack} 
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20 flex items-center gap-2"
                    >
                      <ArrowLeft size={16} />
                      Voltar
                    </Button>
                  )}
                  <div className="bg-white/20 p-3 rounded-xl">
                    <BarChart3 className="text-white text-2xl" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-white">Erro nos Resultados</h1>
                    <p className="text-red-100 text-lg mt-1">Problema ao carregar dados</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8">
              <div className="text-center py-16">
                <div className="bg-red-100 dark:bg-red-900 p-4 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                  <BarChart3 className="h-8 w-8 text-red-500 dark:text-red-400" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Erro ao Carregar</h3>
                <p className="text-lg text-red-600 dark:text-red-400 mb-6">{error}</p>
                <Button 
                  onClick={fetchResultados} 
                  className="bg-red-700 text-white px-8 py-3 rounded-xl font-semibold text-lg shadow-lg hover:shadow-md transition-all duration-200 flex items-center gap-3 mx-auto"
                >
                  <RefreshCw size={20} />
                  Tentar Novamente
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!dados) {
    return (
      <div className="min-h-screen bg-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-card rounded-lg shadow-sm border border-border overflow-hidden">
            <div className="bg-[#445457] px-8 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {onBack && (
                    <Button 
                      variant="outline" 
                      onClick={onBack} 
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20 flex items-center gap-2"
                    >
                      <ArrowLeft size={16} />
                      Voltar
                    </Button>
                  )}
                  <div className="bg-white/20 p-3 rounded-xl">
                    <BarChart3 className="text-white text-2xl" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-white">Sem Dados</h1>
                    <p className="text-gray-100 text-lg mt-1">Nenhum resultado encontrado</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8">
              <div className="text-center py-16">
                <div className="bg-muted p-4 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                  <BarChart3 className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Nenhum Dado Encontrado</h3>
                <p className="text-lg text-muted-foreground">Este quiz ainda não possui resultados para exibir.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-card rounded-lg shadow-sm border border-border overflow-hidden">
          {/* Header */}
          <div className="bg-[#244db5] px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {onBack && (
                  <Button 
                    variant="outline" 
                    onClick={onBack} 
                    className="bg-white/10 border-white/20 text-white hover:bg-white/20 flex items-center gap-2"
                  >
                    <ArrowLeft size={16} />
                    Voltar
                  </Button>
                )}
                <div className="bg-white/20 p-3 rounded-xl">
                  <BarChart3 className="text-white text-2xl" />
                </div>
                <div>
                  {dados.sessao && (
                    <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800">
                      <Tag className="w-3.5 h-3.5 mr-1" />
                      {dados.sessao.nome}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                {sessoes.length > 0 && (
                  <div className="bg-white/10 rounded-xl p-2 border border-white/20">
                    <Select
                      value={selectedSessionId || "all"}
                      onValueChange={(value) => setSelectedSessionId(value === "all" ? undefined : value)}
                    >
                      <SelectTrigger className="w-[200px] bg-transparent border-0 text-white focus:ring-0">
                        <SelectValue placeholder="Filtrar por Turma" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todas as Turmas</SelectItem>
                        {sessoes.map((sessao) => (
                          <SelectItem key={sessao.id} value={sessao.id}>
                            {sessao.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                
                <Button 
                  onClick={fetchResultados}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20 flex items-center gap-2 px-6 py-3 rounded-xl font-semibold"
                >
                  <RefreshCw size={16} />
                  Atualizar
                </Button>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-8">
            {/* Resumo Geral */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-[#244db5] p-2 rounded-lg">
                  <TrendingUp className="text-white text-xl" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Resumo Geral</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-muted p-6 rounded-lg border border-blue-200 dark:border-blue-700 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div className="bg-blue-500 p-3 rounded-xl">
                      <Users className="text-white text-xl" />
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                        {dados.resumo.total_participantes}
                      </div>
                      <div className="text-sm text-blue-600/70 dark:text-blue-400/70 font-medium">Participantes</div>
                    </div>
                  </div>
                  <div className="text-blue-700 dark:text-blue-300 text-sm">
                    Total de estudantes que responderam
                  </div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 p-6 rounded-lg border border-green-200 dark:border-green-700 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div className="bg-green-500 p-3 rounded-xl">
                      <Target className="text-white text-xl" />
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                        {dados.resumo.total_perguntas}
                      </div>
                      <div className="text-sm text-green-600/70 dark:text-green-400/70 font-medium">Perguntas</div>
                    </div>
                  </div>
                  <div className="text-green-700 dark:text-green-300 text-sm">
                    Total de questões no quiz
                  </div>
                </div>
                <div className="bg-muted p-6 rounded-lg border border-purple-200 dark:border-purple-700 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div className="bg-purple-500 p-3 rounded-xl">
                      <Award className="text-white text-xl" />
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                        {dados.resumo.taxa_acerto_geral.toFixed(1)}%
                      </div>
                      <div className="text-sm text-purple-600/70 dark:text-purple-400/70 font-medium">Taxa de Acerto</div>
                    </div>
                  </div>
                  <div className="text-purple-700 dark:text-purple-300 text-sm">
                    Média geral de acertos
                  </div>
                </div>
              </div>
            </div>

            {/* Ranking de Participantes */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-amber-700 p-2 rounded-lg">
                  <Trophy className="text-white text-xl" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Ranking de Participantes</h2>
              </div>
              
              <div className="bg-card rounded-lg border border-border shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted border-b border-border">
                        <TableHead className="text-left py-4 px-6 font-bold text-foreground">Posição</TableHead>
                        <TableHead className="text-left py-4 px-6 font-bold text-foreground">Participante</TableHead>
                        <TableHead className="text-center py-4 px-6 font-bold text-foreground">Score</TableHead>
                        <TableHead className="text-center py-4 px-6 font-bold text-foreground">Acertos</TableHead>
                        <TableHead className="text-center py-4 px-6 font-bold text-foreground">Taxa de Acerto</TableHead>
                        <TableHead className="text-center py-4 px-6 font-bold text-foreground">Tempo Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dados.ranking.map((participante, index) => (
                        <TableRow 
                          key={participante.id} 
                          className={`
                            border-b border-border hover:bg-accent dark:hover:bg-gray-700/50 transition-colors
                            ${index < 3 ? 'bg-gradient-to-r from-yellow-50/30 to-amber-50/30 dark:from-yellow-900/20 dark:to-amber-900/20' : ''}
                          `}
                        >
                          <TableCell className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className={`
                                inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm
                                ${getRankingBadgeColor(index + 1)}
                              `}>
                                {getRankingIcon(index + 1)}
                              </div>
                              <span className="font-semibold text-muted-foreground">#{index + 1}</span>
                            </div>
                          </TableCell>
                          <TableCell className="py-4 px-6">
                            <div>
                              <div className="font-semibold text-foreground text-lg">
                                {participante.nome}
                              </div>
                              <div className="text-sm text-muted-foreground font-mono">
                                RA: {participante.ra}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-4 px-6 text-center">
                            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-muted">
                              <Star className="w-4 h-4 text-purple-600 dark:text-purple-300" />
                              <span className="font-bold text-purple-800 dark:text-purple-200 text-lg">
                                {participante.score || 0}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-4 px-6 text-center">
                            <div className="font-semibold text-foreground">
                              {participante.totalAcertos}/{participante.totalRespostas}
                            </div>
                          </TableCell>
                          <TableCell className="py-4 px-6 text-center">
                            <div className={`
                              inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold
                              ${participante.percentualAcerto >= 80 
                                ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100' 
                                : participante.percentualAcerto >= 60 
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100' 
                                : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
                              }
                            `}>
                              {participante.percentualAcerto.toFixed(1)}%
                            </div>
                          </TableCell>
                          <TableCell className="py-4 px-6 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <Clock className="w-4 h-4 text-muted-foreground" />
                              <span className="font-mono text-sm text-muted-foreground">
                                {formatarTempoDetalhado(participante.tempoTotal)}
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>

            {/* Análise por Pergunta */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-[#244db5] p-2 rounded-lg">
                  <Target className="text-white text-xl" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">Análise por Pergunta</h2>
              </div>
              
              <div className="grid gap-6">
                {dados.perguntas.map((pergunta, index) => (
                  <Card key={pergunta.id} className="border border-border shadow-lg hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="bg-[#244db5] text-white px-3 py-1 rounded-full text-sm font-bold">
                              Pergunta {index + 1}
                            </div>
                          </div>
                          <h3 className="text-lg font-semibold text-foreground mb-3">
                            {pergunta.texto}
                          </h3>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-muted p-4 rounded-xl border border-blue-200 dark:border-blue-700">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                {pergunta.totalRespostas}
                              </div>
                              <div className="text-sm text-blue-600/70 dark:text-blue-400/70 font-medium">
                                Total de Respostas
                              </div>
                            </div>
                            <Users className="w-8 h-8 text-blue-500" />
                          </div>
                        </div>
                        
                        <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 p-4 rounded-xl border border-green-200 dark:border-green-700">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                {pergunta.totalAcertos}
                              </div>
                              <div className="text-sm text-green-600/70 dark:text-green-400/70 font-medium">
                                Acertos
                              </div>
                            </div>
                            <Target className="w-8 h-8 text-green-500" />
                          </div>
                        </div>
                        
                        <div className="bg-muted p-4 rounded-xl border border-purple-200 dark:border-purple-700">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                {pergunta.percentualAcerto.toFixed(1)}%
                              </div>
                              <div className="text-sm text-purple-600/70 dark:text-purple-400/70 font-medium">
                                Taxa de Acerto
                              </div>
                            </div>
                            <Award className="w-8 h-8 text-purple-500" />
                          </div>
                        </div>
                      </div>
                      
                      {/* Barra de progresso visual */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                          <span>Dificuldade de acordo com acertos</span>
                          <span>
                            {pergunta.percentualAcerto >= 80 ? 'Fácil' : 
                             pergunta.percentualAcerto >= 60 ? 'Média' : 
                             pergunta.percentualAcerto >= 40 ? 'Difícil' : 'Muito Difícil'}
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-3">
                          <div 
                            className={`h-3 rounded-full transition-all duration-500 ${
                              pergunta.percentualAcerto >= 80 ? 'bg-emerald-700' :
                              pergunta.percentualAcerto >= 60 ? 'bg-amber-700' :
                              pergunta.percentualAcerto >= 40 ? 'bg-amber-700' :
                              'bg-red-700'
                            }`}
                            style={{ width: `${pergunta.percentualAcerto}%` }}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


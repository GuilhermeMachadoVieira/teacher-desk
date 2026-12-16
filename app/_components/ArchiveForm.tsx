"use client";

import React, { useState, useRef } from "react";
import * as XLSX from "xlsx";
import * as mammoth from "mammoth";
import SpinningWheel from "./SpinningWheel";
import {
  FaFileUpload, FaPlus, FaTrash, FaCog,
  FaDice, FaSpinner, FaFileAlt, FaEdit
} from "react-icons/fa";
import confetti from "canvas-confetti";

interface ArquivoFormProps {
  initialData?: { list?: string[] };
  onSubmit: (data: any) => void;
}

const ArquivoForm: React.FC<ArquivoFormProps> = ({ onSubmit }) => {
  const [arquivoItems, setArquivoItems] = useState<string[]>([]);
  const [removeAfterDraw, setRemoveAfterDraw] = useState(false);
  const [selectedResult, setSelectedResult] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(false);

  const handleArchiveChange = (index: number, value: string) => {
    const updated = [...arquivoItems];
    updated[index] = value;
    setArquivoItems(updated);
  };

  const removeArchiveItem = (index: number) => {
    const updated = [...arquivoItems];
    updated.splice(index, 1);
    setArquivoItems(updated);
  };

  const addArchiveItem = () => {
    setArquivoItems([...arquivoItems, ""]);
  };

  const removeItem = (item: string) => {
    setArquivoItems((prev) => prev.filter((i) => i !== item));
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    const extension = file.name.split(".").pop()?.toLowerCase();

    try {
      if (extension === "txt") {
        reader.onload = () => {
          const content = reader.result as string;
          const lines = content.split("\n").map(line => line.trim()).filter(Boolean);
          setArquivoItems(lines);
          setLoading(false);
        };
        reader.readAsText(file);
      } else if (extension === "csv") {
        reader.onload = () => {
          const content = reader.result as string;
          const lines = content.split("\n").flatMap(line => line.split(",")).map(item => item.trim()).filter(Boolean);
          setArquivoItems(lines);
          setLoading(false);
        };
        reader.readAsText(file);
      } else if (extension === "xlsx") {
        reader.onload = (e) => {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          const items = (jsonData as string[][]).flat().filter(item => item);
          setArquivoItems(items);
          setLoading(false);
        };
        reader.readAsArrayBuffer(file);
      } else if (extension === "docx") {
        reader.onload = () => {
          const arrayBuffer = reader.result as ArrayBuffer;
          mammoth.extractRawText({ arrayBuffer }).then(result => {
            const lines = result.value.split("\n").map(line => line.trim()).filter(Boolean);
            setArquivoItems(lines);
          }).catch(() => {
            alert("Erro ao ler o arquivo .docx.");
          }).finally(() => {
            setLoading(false);
          });
        };
        reader.readAsArrayBuffer(file);
      } else {
        alert("Formato de arquivo não suportado. Use .txt, .csv, .xlsx ou .docx.");
        setLoading(false);
      }
    } catch (err) {
      alert("Erro ao ler o arquivo.");
      setLoading(false);
    } finally {
      event.target.value = "";
    }
  };

  const handleWinnerSelected = (winner: string) => {
    setSelectedResult(winner);
    onSubmit(winner);

    if (removeAfterDraw) {
      removeItem(winner);
    }

    // Após um curto tempo, dar scroll e foco
    setTimeout(() => {
      if (resultRef.current) {
        resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Garantir o foco visualmente completo
        requestAnimationFrame(() => {
          resultRef.current?.focus();

          // Confetti depois do foco
          setTimeout(() => {
            confetti({
              particleCount: 200,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7']
            });

            setTimeout(() => {
              confetti({
                particleCount: 150,
                spread: 120,
                origin: { y: 0.7, x: 0.3 },
                colors: ['#FF6B6B', '#4ECDC4', '#45B7D1']
              });
            }, 300);

            setTimeout(() => {
              confetti({
                particleCount: 150,
                spread: 120,
                origin: { y: 0.7, x: 0.7 },
                colors: ['#FFD700', '#96CEB4', '#FFEAA7']
              });
            }, 600);
          }, 100); // pequeno delay após focus
        });
      }
    }, 800);
  };

  const validItems = arquivoItems.filter((item) => item.trim() !== "");

  return (
    <div className="p-8">
      <form onSubmit={(e) => e.preventDefault()} className="space-y-8">

        {/* Seção de Upload */}
        <div className="bg-muted rounded-xl p-6 border-2 border-dashed border-indigo-300 dark:border-gray-600">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="bg-indigo-500 p-3 rounded-full">
                <FaFileAlt className="text-white text-2xl" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground">
                Carregar Arquivo
              </h3>
            </div>

            <p className="text-muted-foreground mb-6">
              Suporte para arquivos: .txt, .csv, .xlsx, .docx
            </p>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className={`${loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-[#244db5]"
                } text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-md transition-all duration-200 flex items-center gap-3 mx-auto`}
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin text-xl" />
                  Carregando...
                </>
              ) : (
                <>
                  <FaFileUpload className="text-xl" />
                  Selecionar Arquivo
                </>
              )}
            </button>

            <input
              type="file"
              accept=".txt,.csv,.xlsx,.docx"
              ref={fileInputRef}
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>
        </div>

        {/* Conteúdo Principal - Grid */}
        {arquivoItems.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

            {/* Seção da Lista */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-gray-700 dark:to-gray-600 rounded-xl p-6 border border-green-200 dark:border-gray-600">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="bg-green-500 p-2 rounded-lg">
                    <FaEdit className="text-white text-lg" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-foreground">
                      Itens Carregados
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {validItems.length} item(s) válido(s)
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addArchiveItem}
                  className="bg-emerald-700 text-white px-4 py-2 rounded-lg font-semibold shadow-lg hover:shadow-md transition-all duration-200 flex items-center gap-2"
                >
                  <FaPlus className="text-sm" />
                  Adicionar
                </button>
              </div>

              {/* Lista de Inputs */}
              <div className="max-h-80 overflow-y-auto pr-2 space-y-3">
                {arquivoItems.map((item, index) => (
                  <div key={index} className="flex items-center gap-3 bg-card rounded-lg p-3 shadow-sm border border-border">
                    <div className="flex-1">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => handleArchiveChange(index, e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-border bg-muted text-foreground focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                        placeholder={`Item ${index + 1}`}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeArchiveItem(index)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg transition-colors"
                      title="Remover item"
                    >
                      <FaTrash className="text-sm" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Configurações */}
              <div className="mt-6 p-4 bg-card rounded-lg border border-border">
                <div className="flex items-center space-x-3">
                  <FaCog className="text-muted-foreground" />
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={removeAfterDraw}
                      onChange={(e) => setRemoveAfterDraw(e.target.checked)}
                      className="w-5 h-5 text-green-600 bg-muted border-input rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                    <span className="text-muted-foreground font-medium">
                      Remover item sorteado da lista
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Seção da Roleta */}
            <div className="bg-muted rounded-xl p-6 border border-purple-200 dark:border-gray-600">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-purple-500 p-2 rounded-lg">
                  <FaDice className="text-white text-lg" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground">
                    Roda da Sorte
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {validItems.length >= 2 ? "Pronto para sortear!" : "Adicione pelo menos 2 itens"}
                  </p>
                </div>
              </div>

              <div className="flex justify-center items-center min-h-[350px]">
                {validItems.length >= 2 ? (
                  <SpinningWheel
                    items={validItems}
                    onFinish={handleWinnerSelected}
                  />
                ) : (
                  <div className="text-center py-12">
                    <div className="bg-muted w-64 h-64 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FaDice className="text-6xl text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground font-medium">
                      {arquivoItems.length === 0
                        ? "Carregue um arquivo para começar"
                        : "Adicione pelo menos 2 itens válidos"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Resultado */}
        {selectedResult && (
          <div 
            ref={resultRef}
            tabIndex={-1}
            className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-4 border-yellow-300 dark:border-yellow-600 rounded-lg p-8 text-center focus:outline-none focus:ring-8 focus:ring-yellow-400/50 focus:border-yellow-500 shadow-2xl transform transition-all duration-500 hover:scale-105"
          >
            <div className="flex items-center justify-center space-x-3 mb-6">
              <div className="bg-amber-700 p-4 rounded-full animate-pulse">
                <FaDice className="text-white text-3xl" />
              </div>
              <h2 className="text-4xl font-bold text-yellow-800 dark:text-yellow-300 animate-bounce">
                🏆 VENCEDOR! 🏆
              </h2>
            </div>
            <div className="text-7xl font-bold bg-clip-text bg-amber-700 animate-pulse uppercase mb-6 break-words">
              🎉 {selectedResult} 🎉
            </div>
            <p className="text-2xl text-yellow-500 dark:text-yellow-400 font-semibold animate-bounce">
              Parabéns ao(à) sorteado(a)!
            </p>
          </div>
        )}

        {/* Botão Limpar */}
        <div className="flex justify-end pt-6 border-t border-border">
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setArquivoItems([]);
              setSelectedResult("");
              setRemoveAfterDraw(false);
            }}
            className={`${loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-red-700"
              } text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-md transition-all duration-200 flex items-center gap-3`}
          >
            <FaTrash className="text-lg" />
            Limpar Tudo
          </button>
        </div>
      </form>
    </div>
  );
};

export default ArquivoForm;
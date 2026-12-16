"use client";

import React from "react";

type LoadingScreenProps = {
  message?: string;
  subMessage?: string;
};

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ 
  message = "Carregando...", 
  subMessage 
}) => {
  return (
    <div className="min-h-screen bg-muted">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-card rounded-lg shadow-sm border border-border">
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <h2 className="text-2xl font-bold text-foreground mb-2">{message}</h2>
            {subMessage && (
              <p className="text-lg text-muted-foreground">{subMessage}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


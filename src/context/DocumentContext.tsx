import { createContext, useContext, useState, type ReactNode } from 'react';
import { mockAnalysis } from '@/data/mockData';
import type { LegalAnalysis } from '@/services/legalAI';

type DocState = {
  fileName: string | null;
  file: File | null;
  isAnalyzed: boolean;
  analysis: LegalAnalysis | typeof mockAnalysis | null;
  analyzing: boolean;
  progress: number;
  stage: string;
  error: string | null;
  setFile: (file: File | null) => void;
  setFileName: (name: string | null) => void;
  setAnalysis: (analysis: LegalAnalysis) => void;
  loadDemo: () => void;
  setAnalyzed: (done: boolean) => void;
  setAnalyzing: (value: boolean) => void;
  setProgress: (value: number) => void;
  setStage: (value: string) => void;
  setError: (value: string | null) => void;
  reset: () => void;
};

const DocumentContext = createContext<DocState | undefined>(undefined);

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzed, setAnalyzed] = useState(false);
  const [analysis, setAnalysisState] = useState<LegalAnalysis | typeof mockAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const setAnalysis = (next: LegalAnalysis) => {
    setAnalysisState(next);
    setAnalyzed(true);
  };

  const loadDemo = () => {
    setFileName('Sample_Rental_Agreement.pdf');
    setFile(null);
    setAnalysisState(mockAnalysis);
    setAnalyzed(true);
    setError(null);
  };

  const reset = () => {
    setFileName(null);
    setFile(null);
    setAnalyzed(false);
    setAnalysisState(null);
    setAnalyzing(false);
    setProgress(0);
    setStage('');
    setError(null);
  };

  return (
    <DocumentContext.Provider
      value={{
        fileName,
        file,
        isAnalyzed,
        analysis: isAnalyzed ? analysis : null,
        analyzing,
        progress,
        stage,
        error,
        setFile: (next) => {
          setFile(next);
          setFileName(next?.name ?? null);
          setError(null);
        },
        setFileName,
        setAnalysis,
        loadDemo,
        setAnalyzed,
        setAnalyzing,
        setProgress,
        setStage,
        setError,
        reset,
      }}
    >
      {children}
    </DocumentContext.Provider>
  );
}

export function useDocument() {
  const ctx = useContext(DocumentContext);
  if (!ctx) throw new Error('useDocument must be used within DocumentProvider');
  return ctx;
}

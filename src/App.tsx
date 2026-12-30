/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/layout/AppShell';
import { AuthModal } from './components/layout/AuthModal';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { DEMO_ANALYSES } from './data/demoData';
import { AnalyzePage } from './features/analyze/AnalyzePage';
import { HistoryPage } from './features/history/HistoryPage';
import { HomePage } from './features/home/HomePage';
import { ResultsPage } from './features/results/ResultsPage';
import { SettingsPage } from './features/settings/SettingsPage';
import { StatsPage } from './features/stats/StatsPage';
import { TalkToMimiPage } from './features/talk/TalkToMimiPage';
import { analyzeTextApi } from './services/apiService';
import { deleteAnalysis, listAnalyses, saveAnalysis } from './services/storageService';
import {
  AppRoute,
  countWordsAndChars,
  SavedAnalysis,
  TextLanguageOption,
} from './types/moodly';

const MoodlyWorkspace: React.FC = () => {
  const { language } = useLanguage();
  const { user, authReady, isDemoMode } = useAuth();

  const [route, setRoute] = useState<AppRoute>('home');
  const [analyses, setAnalyses] = useState<SavedAnalysis[]>([]);
  const [loadingAnalyses, setLoadingAnalyses] = useState(false);

  const [analyzeDraft, setAnalyzeDraft] = useState('');
  const [currentResult, setCurrentResult] = useState<SavedAnalysis | null>(null);
  const [currentResultSaved, setCurrentResultSaved] = useState(false);
  const [linkedChatAnalysis, setLinkedChatAnalysis] = useState<SavedAnalysis | null>(null);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Load user's saved analyses from Firestore (or clearly labeled Demo Mode samples)
  useEffect(() => {
    if (!authReady) return;
    if (user) {
      let cancelled = false;
      setLoadingAnalyses(true);
      listAnalyses(user.uid)
        .then((items) => {
          if (!cancelled) setAnalyses(items);
        })
        .catch(() => {
          if (!cancelled) setAnalyses([]);
        })
        .finally(() => {
          if (!cancelled) setLoadingAnalyses(false);
        });
      return () => {
        cancelled = true;
      };
    }
    if (isDemoMode) {
      setAnalyses(DEMO_ANALYSES);
      setLoadingAnalyses(false);
    } else {
      setAnalyses([]);
      setLoadingAnalyses(false);
    }
  }, [authReady, user, isDemoMode]);

  const handleAnalyzeSubmit = async (params: {
    text: string;
    preferredLanguage: TextLanguageOption;
    shouldSave: boolean;
    saveOriginalText: boolean;
  }): Promise<SavedAnalysis | null> => {
    const result = await analyzeTextApi({
      text: params.text,
      preferredLanguage: params.preferredLanguage,
      uiLanguage: language,
    });

    const { words, chars } = countWordsAndChars(params.text);

    let savedRecord: SavedAnalysis;
    let wasSaved = false;

    if (user && params.shouldSave) {
      savedRecord = await saveAnalysis({
        uid: user.uid,
        originalText: params.text,
        saveOriginalText: params.saveOriginalText,
        result,
        wordCount: words,
        charCount: chars,
      });
      setAnalyses((prev) => [savedRecord, ...prev]);
      wasSaved = true;
    } else {
      savedRecord = {
        id: `local_${Date.now()}`,
        ownerId: user?.uid ?? (isDemoMode ? 'demo' : 'guest'),
        originalText: params.text,
        textSaved: false,
        language: result.language,
        primaryEmotion: result.primary_emotion,
        secondaryEmotions: result.secondary_emotions,
        confidence: result.confidence,
        explanation: result.explanation,
        evidencePhrases: result.evidence_phrases,
        nuanceNotes: result.nuance_notes,
        wordCount: words,
        charCount: chars,
        isDemo: !user && isDemoMode,
        createdAt: new Date().toISOString(),
      };
      if (!user && isDemoMode && params.shouldSave) {
        setAnalyses((prev) => [savedRecord, ...prev]);
        wasSaved = true;
      }
    }

    setCurrentResult(savedRecord);
    setCurrentResultSaved(wasSaved);
    setAnalyzeDraft('');
    navigate('results');
    return savedRecord;
  };

  const handleOpenAnalysis = (analysis: SavedAnalysis) => {
    setCurrentResult(analysis);
    setCurrentResultSaved(!analysis.id.startsWith('local_'));
    navigate('results');
  };

  const handleDeleteAnalysis = async (analysis: SavedAnalysis) => {
    if (user && !analysis.isDemo && !analysis.id.startsWith('local_')) {
      await deleteAnalysis(user.uid, analysis.id);
    }
    setAnalyses((prev) => prev.filter((item) => item.id !== analysis.id));
    if (currentResult?.id === analysis.id) {
      setCurrentResult(null);
      setCurrentResultSaved(false);
    }
  };

  const handleQuickAnalyze = (text: string) => {
    setAnalyzeDraft(text);
    navigate('analyze');
  };

  const handleEditAndReanalyze = (text: string) => {
    setAnalyzeDraft(text);
    navigate('analyze');
  };

  const handleAskMimi = (analysis: SavedAnalysis) => {
    setLinkedChatAnalysis(analysis);
    navigate('talk');
  };

  const handleAccountDeleted = () => {
    setAnalyses([]);
    setCurrentResult(null);
    setLinkedChatAnalysis(null);
    navigate('home');
  };

  return (
    <AppShell route={route} onNavigate={navigate}>
      {route === 'home' && (
        <HomePage
          analyses={analyses}
          onNavigate={navigate}
          onQuickAnalyze={handleQuickAnalyze}
          onOpenAnalysis={handleOpenAnalysis}
        />
      )}

      {route === 'analyze' && (
        <AnalyzePage
          key={analyzeDraft ? `draft_${analyzeDraft.slice(0, 12)}` : 'draft_empty'}
          initialText={analyzeDraft}
          onAnalyzeSubmit={handleAnalyzeSubmit}
        />
      )}

      {route === 'results' && (
        <ResultsPage
          analysis={currentResult}
          wasSaved={currentResultSaved}
          onAnalyzeAnother={() => {
            setAnalyzeDraft('');
            navigate('analyze');
          }}
          onEditAndReanalyze={handleEditAndReanalyze}
          onAskMimi={handleAskMimi}
        />
      )}

      {route === 'history' && (
        <HistoryPage
          analyses={analyses}
          loading={loadingAnalyses}
          onOpenAnalysis={handleOpenAnalysis}
          onDeleteAnalysis={handleDeleteAnalysis}
          onStartAnalyze={() => navigate('analyze')}
        />
      )}

      {route === 'stats' && (
        <StatsPage
          analyses={analyses}
          onStartAnalyze={() => navigate('analyze')}
        />
      )}

      {route === 'talk' && (
        <TalkToMimiPage
          linkedAnalysis={linkedChatAnalysis}
          onClearLinkedAnalysis={() => setLinkedChatAnalysis(null)}
        />
      )}

      {route === 'settings' && <SettingsPage onAccountDeleted={handleAccountDeleted} />}

      <AuthModal />
    </AppShell>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <MoodlyWorkspace />
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

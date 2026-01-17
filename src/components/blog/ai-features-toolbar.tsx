'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  Sparkles,
  FileText,
  Volume2,
  VolumeX,
  Languages,
  Highlighter,
  Brain,
  Compass,
  Loader2,
  Crown,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  XCircle,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';

interface AIFeaturesToolbarProps {
  postTitle: string;
  postContent: string;
  postCategory: string;
  isPremium: boolean;
}

interface Highlight {
  text: string;
  reason: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

interface RelatedTopic {
  topic: string;
  description: string;
  searchQuery: string;
}

const LANGUAGES = [
  { code: 'Spanish', name: 'Spanish' },
  { code: 'French', name: 'French' },
  { code: 'German', name: 'German' },
  { code: 'Chinese', name: 'Chinese' },
  { code: 'Japanese', name: 'Japanese' },
  { code: 'Korean', name: 'Korean' },
  { code: 'Portuguese', name: 'Portuguese' },
  { code: 'Italian', name: 'Italian' },
  { code: 'Russian', name: 'Russian' },
  { code: 'Arabic', name: 'Arabic' },
  { code: 'Hindi', name: 'Hindi' },
];

export function AIFeaturesToolbar({ postTitle, postContent, postCategory, isPremium }: AIFeaturesToolbarProps) {
  const { toast } = useToast();
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState('summarize');
  
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [audioText, setAudioText] = useState<string | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const speechSynthRef = useRef<SpeechSynthesisUtterance | null>(null);
  
  const [selectedLanguage, setSelectedLanguage] = useState('Spanish');
  const [translation, setTranslation] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [isLoadingHighlights, setIsLoadingHighlights] = useState(false);
  
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  
  const [relatedTopics, setRelatedTopics] = useState<RelatedTopic[]>([]);
  const [isLoadingTopics, setIsLoadingTopics] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined') {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSummarize = async () => {
    if (summary) return;
    setIsSummarizing(true);
    try {
      const response = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: postTitle, content: postContent }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setSummary(data.summary);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleAudio = async () => {
    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      return;
    }
    
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    if (!audioText) {
      setIsLoadingAudio(true);
      try {
        const response = await fetch('/api/ai/audio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: postTitle, content: postContent }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setAudioText(data.text);
        playAudio(data.text);
      } catch (error: any) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
      } finally {
        setIsLoadingAudio(false);
      }
    } else {
      playAudio(audioText);
    }
  };

  const playAudio = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };
    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };
    speechSynthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const stopAudio = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  const handleTranslate = async () => {
    setIsTranslating(true);
    try {
      const response = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: postTitle, content: postContent, targetLanguage: selectedLanguage }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setTranslation(data.translation);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsTranslating(false);
    }
  };

  const handleHighlights = async () => {
    if (highlights.length > 0) return;
    setIsLoadingHighlights(true);
    try {
      const response = await fetch('/api/ai/highlight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: postTitle, content: postContent }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setHighlights(data.highlights || []);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoadingHighlights(false);
    }
  };

  const handleQuiz = async () => {
    if (quiz.length > 0) return;
    setIsLoadingQuiz(true);
    try {
      const response = await fetch('/api/ai/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: postTitle, content: postContent }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setQuiz(data.quiz || []);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  const handleRelatedTopics = async () => {
    if (relatedTopics.length > 0) return;
    setIsLoadingTopics(true);
    try {
      const response = await fetch('/api/ai/related-topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: postTitle, content: postContent, category: postCategory }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setRelatedTopics(data.topics || []);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsLoadingTopics(false);
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'summarize' && !summary) handleSummarize();
    if (tab === 'highlights' && highlights.length === 0) handleHighlights();
    if (tab === 'quiz' && quiz.length === 0) handleQuiz();
    if (tab === 'topics' && relatedTopics.length === 0) handleRelatedTopics();
  };

  const getQuizScore = () => {
    let correct = 0;
    quiz.forEach((q, i) => {
      if (selectedAnswers[i] === q.correctAnswer) correct++;
    });
    return correct;
  };

  if (!isPremium) {
    return (
      <Card className="border-dashed border-amber-500/50 bg-gradient-to-br from-amber-500/5 to-orange-500/5">
        <CardContent className="p-6 text-center">
          <Crown className="h-10 w-10 mx-auto text-amber-500 mb-3" />
          <h3 className="font-semibold text-lg mb-2">Premium AI Features</h3>
          <p className="text-muted-foreground text-sm mb-4">
            Get AI summaries, audio narration, translations, highlights, quizzes, and more.
          </p>
          <Button asChild className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600">
            <a href="/subscribe">Upgrade to Premium</a>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-violet-500/5 overflow-hidden">
      <CardHeader 
        className="cursor-pointer hover:bg-primary/5 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-violet-500">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                AI Reading Tools
                <Badge variant="secondary" className="text-xs">Premium</Badge>
              </CardTitle>
              <CardDescription className="text-sm">
                Summarize, listen, translate & more
              </CardDescription>
            </div>
          </div>
          <Button variant="ghost" size="icon">
            {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </Button>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-0">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-6 h-auto p-1">
              <TabsTrigger value="summarize" className="flex flex-col gap-1 py-2 text-xs">
                <FileText className="h-4 w-4" />
                <span className="hidden sm:inline">Summary</span>
              </TabsTrigger>
              <TabsTrigger value="audio" className="flex flex-col gap-1 py-2 text-xs">
                <Volume2 className="h-4 w-4" />
                <span className="hidden sm:inline">Audio</span>
              </TabsTrigger>
              <TabsTrigger value="translate" className="flex flex-col gap-1 py-2 text-xs">
                <Languages className="h-4 w-4" />
                <span className="hidden sm:inline">Translate</span>
              </TabsTrigger>
              <TabsTrigger value="highlights" className="flex flex-col gap-1 py-2 text-xs">
                <Highlighter className="h-4 w-4" />
                <span className="hidden sm:inline">Highlights</span>
              </TabsTrigger>
              <TabsTrigger value="quiz" className="flex flex-col gap-1 py-2 text-xs">
                <Brain className="h-4 w-4" />
                <span className="hidden sm:inline">Quiz</span>
              </TabsTrigger>
              <TabsTrigger value="topics" className="flex flex-col gap-1 py-2 text-xs">
                <Compass className="h-4 w-4" />
                <span className="hidden sm:inline">Explore</span>
              </TabsTrigger>
            </TabsList>

            <div className="mt-4">
              <TabsContent value="summarize" className="m-0">
                {isSummarizing ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="ml-2 text-muted-foreground">Generating summary...</span>
                  </div>
                ) : summary ? (
                  <div className="bg-background/50 rounded-lg p-4 border">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      Key Takeaways
                    </h4>
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">{summary}</div>
                  </div>
                ) : (
                  <Button onClick={handleSummarize} className="w-full">
                    <FileText className="mr-2 h-4 w-4" />
                    Generate Summary
                  </Button>
                )}
              </TabsContent>

              <TabsContent value="audio" className="m-0">
                <div className="bg-background/50 rounded-lg p-4 border">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Volume2 className="h-4 w-4 text-primary" />
                    Listen to Article
                  </h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Have the article read aloud using text-to-speech.
                  </p>
                  <div className="flex gap-2">
                    <Button 
                      onClick={handleAudio} 
                      disabled={isLoadingAudio}
                      className="flex-1"
                      variant={isPlaying && !isPaused ? "secondary" : "default"}
                    >
                      {isLoadingAudio ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : isPlaying && !isPaused ? (
                        <Pause className="mr-2 h-4 w-4" />
                      ) : isPaused ? (
                        <Play className="mr-2 h-4 w-4" />
                      ) : (
                        <Play className="mr-2 h-4 w-4" />
                      )}
                      {isLoadingAudio ? 'Loading...' : isPlaying && !isPaused ? 'Pause' : isPaused ? 'Resume' : 'Play'}
                    </Button>
                    {isPlaying && (
                      <Button variant="outline" onClick={stopAudio}>
                        <VolumeX className="mr-2 h-4 w-4" />
                        Stop
                      </Button>
                    )}
                    {audioText && !isPlaying && (
                      <Button variant="outline" onClick={() => playAudio(audioText)}>
                        <RotateCcw className="mr-2 h-4 w-4" />
                        Restart
                      </Button>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="translate" className="m-0">
                <div className="bg-background/50 rounded-lg p-4 border">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Languages className="h-4 w-4 text-primary" />
                    Translate Article
                  </h4>
                  <div className="flex gap-2 mb-4">
                    <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        {LANGUAGES.map((lang) => (
                          <SelectItem key={lang.code} value={lang.code}>
                            {lang.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button onClick={handleTranslate} disabled={isTranslating}>
                      {isTranslating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Translate'}
                    </Button>
                  </div>
                  {translation && (
                    <ScrollArea className="h-64 rounded-md border p-3 bg-background">
                      <div className="whitespace-pre-wrap text-sm">{translation}</div>
                    </ScrollArea>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="highlights" className="m-0">
                {isLoadingHighlights ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="ml-2 text-muted-foreground">Finding key highlights...</span>
                  </div>
                ) : highlights.length > 0 ? (
                  <div className="space-y-3">
                    {highlights.map((h, i) => (
                      <div key={i} className="bg-amber-500/10 border-l-4 border-amber-500 rounded-r-lg p-3">
                        <p className="text-sm font-medium italic">"{h.text}"</p>
                        <p className="text-xs text-muted-foreground mt-2">{h.reason}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Button onClick={handleHighlights} className="w-full">
                    <Highlighter className="mr-2 h-4 w-4" />
                    Extract Key Highlights
                  </Button>
                )}
              </TabsContent>

              <TabsContent value="quiz" className="m-0">
                {isLoadingQuiz ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="ml-2 text-muted-foreground">Generating quiz...</span>
                  </div>
                ) : quiz.length > 0 ? (
                  <div className="space-y-4">
                    {showResults && (
                      <div className="bg-primary/10 rounded-lg p-4 text-center">
                        <h4 className="font-bold text-lg">Your Score: {getQuizScore()} / {quiz.length}</h4>
                        <Button 
                          variant="link" 
                          onClick={() => { setSelectedAnswers({}); setShowResults(false); }}
                        >
                          Try Again
                        </Button>
                      </div>
                    )}
                    <ScrollArea className="h-80">
                      <div className="space-y-6 pr-4">
                        {quiz.map((q, qIdx) => (
                          <div key={qIdx} className="bg-background/50 rounded-lg p-4 border">
                            <p className="font-medium mb-3">{qIdx + 1}. {q.question}</p>
                            <div className="space-y-2">
                              {q.options.map((opt, oIdx) => {
                                const letter = opt.charAt(0);
                                const isSelected = selectedAnswers[qIdx] === letter;
                                const isCorrect = letter === q.correctAnswer;
                                const showCorrectness = showResults;
                                
                                return (
                                  <button
                                    key={oIdx}
                                    onClick={() => !showResults && setSelectedAnswers(prev => ({ ...prev, [qIdx]: letter }))}
                                    disabled={showResults}
                                    className={cn(
                                      "w-full text-left p-2 rounded-md border text-sm transition-colors flex items-center gap-2",
                                      isSelected && !showResults && "border-primary bg-primary/10",
                                      showCorrectness && isCorrect && "border-green-500 bg-green-500/10",
                                      showCorrectness && isSelected && !isCorrect && "border-red-500 bg-red-500/10",
                                      !showResults && !isSelected && "hover:border-primary/50"
                                    )}
                                  >
                                    {showCorrectness && isCorrect && <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />}
                                    {showCorrectness && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-red-500 shrink-0" />}
                                    <span>{opt}</span>
                                  </button>
                                );
                              })}
                            </div>
                            {showResults && selectedAnswers[qIdx] !== q.correctAnswer && (
                              <p className="text-xs text-muted-foreground mt-2 italic">
                                {q.explanation}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                    {!showResults && Object.keys(selectedAnswers).length === quiz.length && (
                      <Button onClick={() => setShowResults(true)} className="w-full">
                        Check Answers
                      </Button>
                    )}
                  </div>
                ) : (
                  <Button onClick={handleQuiz} className="w-full">
                    <Brain className="mr-2 h-4 w-4" />
                    Generate Comprehension Quiz
                  </Button>
                )}
              </TabsContent>

              <TabsContent value="topics" className="m-0">
                {isLoadingTopics ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <span className="ml-2 text-muted-foreground">Finding related topics...</span>
                  </div>
                ) : relatedTopics.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {relatedTopics.map((topic, i) => (
                      <div key={i} className="bg-background/50 rounded-lg p-3 border hover:border-primary/50 transition-colors">
                        <h5 className="font-medium text-sm flex items-center gap-2">
                          <Compass className="h-3 w-3 text-primary" />
                          {topic.topic}
                        </h5>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{topic.description}</p>
                        <Button
                          variant="link"
                          size="sm"
                          className="p-0 h-auto mt-2 text-xs"
                          onClick={() => {
                            const url = `https://www.google.com/search?q=${encodeURIComponent(topic.searchQuery)}`;
                            window.parent.postMessage({ type: "OPEN_EXTERNAL_URL", data: { url } }, "*");
                          }}
                        >
                          Learn more <ExternalLink className="ml-1 h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Button onClick={handleRelatedTopics} className="w-full">
                    <Compass className="mr-2 h-4 w-4" />
                    Discover Related Topics
                  </Button>
                )}
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      )}
    </Card>
  );
}

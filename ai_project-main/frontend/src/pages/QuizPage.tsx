import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, RotateCcw, Star, Trophy, XCircle } from "lucide-react";

import { getLocalizedVideoTitle, useLanguage } from "@/context/LanguageContext";
import { findVideoByUrl } from "@/data/sampleVideos";
import { getQuizGazeDirection, submitQuiz } from "@/services/api";

interface QuizQuestion {
  question: string;
  options: [string, string];
  correct: 0 | 1;
  explanation: string;
}

const MAGIC_CLICK_MS = 2000;
const MAGIC_CLICK_TICK_MS = 60;
const GAZE_POLL_MS = 900;

declare global {
  interface SpeechRecognitionEvent extends Event {
    results: SpeechRecognitionResultList;
  }

  interface SpeechRecognitionErrorEvent extends Event {
    error: string;
  }

  interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    maxAlternatives?: number;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
    onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
  }

  interface SpeechRecognitionConstructor {
    new (): SpeechRecognition;
  }

  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

const buildVideoQuiz = (emotion: string, theme: string, language: "en" | "ta"): QuizQuestion[] => [
  {
    question: language === "ta" ? "இந்த வீடியோவின் நல்ல செய்தி என்ன?" : "What is the moral of this video?",
    options: [
      emotion === "Joy"
        ? language === "ta"
          ? "நம்பிக்கையுடன் மற்றும் அன்பாக இரு."
          : "Stay hopeful and kind."
        : language === "ta"
        ? "சோகமாக இருந்தாலும் உதவி கேட்கலாம்."
        : "It is okay to feel sad and ask for support.",
      language === "ta" ? "குழப்பமடைந்து விடு." : "Be confused and give up.",
    ],
    correct: 0,
    explanation: "",
  },
  {
    question: language === "ta" ? "இந்த வீடியோவின் முக்கிய நோக்கம் என்ன?" : "What is the main goal of this video?",
    options: [
      emotion === "Joy"
        ? language === "ta"
          ? "மகிழ்ச்சியும் தைரியமும் தருவது."
          : "To build happy and brave feelings."
        : language === "ta"
        ? "அமைதியும் ஆறுதலும் தருவது."
        : "To comfort the viewer and reduce stress.",
      language === "ta" ? "குழப்பம் தருவது." : "To make the viewer feel lost.",
    ],
    correct: 0,
    explanation: "",
  },
  {
    question: language === "ta" ? "இந்த வீடியோவில் குழந்தை என்ன கற்க வேண்டும்?" : "What should the child learn from this video?",
    options: [
      theme === "Hearing"
        ? language === "ta"
          ? "வசன வரிகளையும் காட்சி சுட்டிகளையும் பின்பற்ற வேண்டும்."
          : "To follow captions and visual cues."
        : theme === "Visual"
        ? language === "ta"
          ? "கவனமாக கேட்டு காட்சியை மனதில் நினைக்க வேண்டும்."
          : "To listen carefully and imagine the scene."
        : theme === "ADHD"
        ? language === "ta"
          ? "ஒரு முக்கிய கருத்தில் படிப்படியாக கவனம் செலுத்த வேண்டும்."
          : "To focus on one main idea step by step."
        : language === "ta"
        ? "அமைதியான கதை ஓட்டத்தை பின்பற்ற வேண்டும்."
        : "To follow a calm and predictable story flow.",
      language === "ta" ? "கதையின் அர்த்தத்தை தவிர்க்க வேண்டும்." : "To skip the meaning of the story.",
    ],
    correct: 0,
    explanation: "",
  },
  {
    question: language === "ta" ? "இந்த முறை வீடியோவுக்கு எப்படி உதவுகிறது?" : "How does this mode support the video?",
    options: [
      theme === "Hearing"
        ? language === "ta"
          ? "வசன வரிகளும் காட்சியுதவியும் மூலம்."
          : "With captions and visual support."
        : theme === "Visual"
        ? language === "ta"
          ? "விரிவான ஒலிவிளக்கம் மூலம்."
          : "With rich audio description."
        : theme === "ADHD"
        ? language === "ta"
          ? "கவனச் சுட்டிகளும் குறுகிய ஓட்டமும் மூலம்."
          : "With focus cues and short pacing."
        : language === "ta"
        ? "மென்மையான எளிய அமைப்பு மூலம்."
        : "With a gentle and easy-to-follow structure.",
      language === "ta" ? "எல்லா உதவியையும் நீக்கி." : "By removing all support.",
    ],
    correct: 0,
    explanation: "",
  },
];

const QuizPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t, language, speechLang } = useLanguage();

  const theme = searchParams.get("theme") || "Autism";
  const emotion = searchParams.get("emotion") || "Joy";
  const videoUrl = searchParams.get("video") || "";
  const sessionToken = searchParams.get("session") || "";
  const storyTitleParam = decodeURIComponent(searchParams.get("story") || "Story");
  const matchedVideo = findVideoByUrl(videoUrl, (language || "en") as "en" | "ta", theme);
  const activeLanguage = (language || "en") as "en" | "ta";
  const videoDisplayLanguage = "en" as const;
  const storyTitle = getLocalizedVideoTitle(matchedVideo?.title || storyTitleParam, videoDisplayLanguage);

  const questions = useMemo(() => buildVideoQuiz(emotion, theme, activeLanguage), [emotion, theme, activeLanguage]);
  const isVisualMode = theme.toLowerCase() === "visual";
  const isMagicClickMode = !isVisualMode;
  const magicIntro =
    activeLanguage === "ta"
      ? "மேஜிக் கிளிக்: 2 விநாடிகள் ஒரு பதிலில் கவனம் வைத்தால் அது தானாகத் தேர்வாகும்."
      : "Magic Click: focus on an answer for 2 seconds to select it automatically.";
  const magicSourceHover =
    activeLanguage === "ta" ? "மவுஸ் மேலே வைத்துள்ளீர்கள்..." : "Mouse hover detected...";
  const magicSourceGaze =
    activeLanguage === "ta" ? "வெப்கேம் பார்வை கண்டறியப்பட்டது..." : "Webcam gaze detected...";
  const magicReadyStatus =
    activeLanguage === "ta"
      ? "கிளிக் செய்யலாம் அல்லது 2 விநாடிகள் hover / gaze வைத்துக் கொள்ளலாம்."
      : "You can click, or keep hover / gaze for 2 seconds.";
  const magicWebcamOff =
    activeLanguage === "ta"
      ? "வெப்கேம் கிடைக்கவில்லை. Hover Magic Click இன்னும் வேலை செய்கிறது."
      : "Webcam unavailable. Hover Magic Click still works.";

  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<0 | 1 | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState(t("quiz.questionWillPlay"));
  const [timeLeft, setTimeLeft] = useState(30);
  const [timerRunning, setTimerRunning] = useState(false);
  const [magicTarget, setMagicTarget] = useState<0 | 1 | null>(null);
  const [magicProgress, setMagicProgress] = useState(0);
  const [magicStatus, setMagicStatus] = useState(magicReadyStatus);
  const [quizCameraReady, setQuizCameraReady] = useState(false);

  const autoAdvanceRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const submitRef = useRef(false);
  const voicedQuestionRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isListeningRef = useRef(false);
  const restartListeningRef = useRef(false);
  const showResultRef = useRef(false);
  const magicTimerRef = useRef<number | null>(null);
  const magicStartRef = useRef<number | null>(null);
  const magicTargetRef = useRef<0 | 1 | null>(null);
  const magicSourceRef = useRef<"hover" | "gaze" | null>(null);
  const gazePollRef = useRef<number | null>(null);
  const gazeBusyRef = useRef(false);
  const quizVideoRef = useRef<HTMLVideoElement | null>(null);
  const quizStreamRef = useRef<MediaStream | null>(null);

  const q = questions[currentQ];
  const isCorrect = selected === q.correct;

  const clearQuestionTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setTimerRunning(false);
  }, []);

  const stopListening = useCallback(() => {
    restartListeningRef.current = false;
    if (recognitionRef.current && isListeningRef.current) {
      recognitionRef.current.stop();
    }
    isListeningRef.current = false;
  }, []);

  const stopMagicClick = useCallback(() => {
    if (magicTimerRef.current) {
      window.clearInterval(magicTimerRef.current);
      magicTimerRef.current = null;
    }
    magicStartRef.current = null;
    magicTargetRef.current = null;
    magicSourceRef.current = null;
    setMagicTarget(null);
    setMagicProgress(0);
    setMagicStatus(magicReadyStatus);
  }, [magicReadyStatus]);

  const speakText = useCallback(
    (text: string, onEnd?: () => void) => {
      if (typeof window === "undefined" || !window.speechSynthesis) {
        onEnd?.();
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = speechLang;
      utterance.rate = 0.9;
      utterance.pitch = 1;
      if (onEnd) utterance.onend = onEnd;
      window.speechSynthesis.speak(utterance);
    },
    [speechLang]
  );

  const parseVoiceAnswer = useCallback((spokenText: string): 0 | 1 | null => {
    const normalized = spokenText.toLowerCase().replace(/[^a-zA-Z\u0B80-\u0BFF\s]/g, " ");
    const words = normalized.split(/\s+/).filter(Boolean);
    if (words.includes("a") || words.includes("ay") || words.includes("ae") || words.includes("ஏ")) return 0;
    if (words.includes("b") || words.includes("be") || words.includes("bee") || words.includes("பி")) return 1;
    return null;
  }, []);

  const moveToNextQuestion = useCallback(() => {
    clearQuestionTimer();
    stopListening();
    if (currentQ < questions.length - 1) {
      setCurrentQ((prev) => prev + 1);
      setSelected(null);
      setShowResult(false);
      setVoiceStatus(t("quiz.questionWillPlay"));
      setTimeLeft(30);
      return;
    }
    setQuizDone(true);
  }, [clearQuestionTimer, currentQ, questions.length, stopListening, t]);

  const handleTimeUp = useCallback(() => {
    if (!isVisualMode || showResultRef.current) return;
    clearQuestionTimer();
    stopListening();
    setSelected(null);
    setShowResult(true);
    setAnswers((prev) => [...prev, false]);
    const message = t("quiz.timeUp", { answer: q.correct === 0 ? "A" : "B" });
    setVoiceStatus(message);
    speakText(message, moveToNextQuestion);
  }, [clearQuestionTimer, isVisualMode, moveToNextQuestion, q.correct, speakText, stopListening, t]);

  const startQuestionTimer = useCallback(() => {
    clearQuestionTimer();
    setTimeLeft(30);
    setTimerRunning(true);
  }, [clearQuestionTimer]);

  const handleSelect = useCallback(
    (index: 0 | 1) => {
      if (showResultRef.current) return;
      clearQuestionTimer();
      stopListening();
      stopMagicClick();
      setSelected(index);
      setShowResult(true);
      const correct = index === q.correct;
      setAnswers((prev) => [...prev, correct]);
      if (correct) setScore((prev) => prev + 1);

      if (isVisualMode) {
        const message = correct ? t("quiz.correct") : t("quiz.wrong", { answer: q.correct === 0 ? "A" : "B" });
        setVoiceStatus(message);
        speakText(message, moveToNextQuestion);
        return;
      }

      autoAdvanceRef.current = window.setTimeout(() => {
        moveToNextQuestion();
      }, 1400);
    },
    [clearQuestionTimer, isVisualMode, moveToNextQuestion, q.correct, speakText, stopListening, stopMagicClick, t]
  );

  const beginMagicClick = useCallback(
    (index: 0 | 1, source: "hover" | "gaze") => {
      if (!isMagicClickMode || showResultRef.current) return;
      if (magicTargetRef.current === index && magicSourceRef.current === source) return;

      if (magicTimerRef.current) {
        window.clearInterval(magicTimerRef.current);
      }

      magicStartRef.current = Date.now();
      magicTargetRef.current = index;
      magicSourceRef.current = source;
      setMagicTarget(index);
      setMagicProgress(0);
      setMagicStatus(source === "hover" ? magicSourceHover : magicSourceGaze);

      magicTimerRef.current = window.setInterval(() => {
        if (magicStartRef.current === null || magicTargetRef.current !== index) return;
        const elapsed = Date.now() - magicStartRef.current;
        const nextProgress = Math.min(elapsed / MAGIC_CLICK_MS, 1);
        setMagicProgress(nextProgress);

        if (nextProgress >= 1) {
          if (magicTimerRef.current) {
            window.clearInterval(magicTimerRef.current);
            magicTimerRef.current = null;
          }
          handleSelect(index);
        }
      }, MAGIC_CLICK_TICK_MS);
    },
    [handleSelect, isMagicClickMode, magicSourceGaze, magicSourceHover]
  );

  const cancelMagicClick = useCallback(
    (index?: 0 | 1, source?: "hover" | "gaze") => {
      if (index !== undefined && magicTargetRef.current !== index) return;
      if (source && magicSourceRef.current !== source) return;
      stopMagicClick();
    },
    [stopMagicClick]
  );

  const startListening = useCallback(() => {
    if (!isVisualMode || showResultRef.current) return;
    const RecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!RecognitionClass) {
      setVoiceStatus(t("quiz.unavailable"));
      return;
    }

    if (!recognitionRef.current) {
      const recognition = new RecognitionClass();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = speechLang;
      recognition.maxAlternatives = 3;

      recognition.onresult = (event) => {
        const transcript = Array.from({ length: event.results.length }, (_, resultIndex) => {
          const result = event.results[resultIndex];
          return Array.from({ length: result.length }, (_, altIndex) => result[altIndex]?.transcript || "").join(" ");
        })
          .join(" ")
          .trim();

        const parsed = parseVoiceAnswer(transcript);
        if (parsed === null) {
          setVoiceStatus(t("quiz.repeat"));
          restartListeningRef.current = true;
          speakText(t("quiz.repeat"), () => {
            if (restartListeningRef.current) startListening();
          });
          return;
        }

        setVoiceStatus(t("quiz.youSaid", { answer: parsed === 0 ? "A" : "B" }));
        handleSelect(parsed);
      };

      recognition.onerror = (event) => {
        isListeningRef.current = false;
        if (showResultRef.current) return;
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          restartListeningRef.current = false;
          setVoiceStatus(t("quiz.micBlocked"));
          speakText(t("quiz.micBlocked"));
          return;
        }
        if (event.error === "no-speech" || event.error === "aborted") {
          setVoiceStatus(t("quiz.didNotHear"));
          restartListeningRef.current = true;
          speakText(t("quiz.didNotHear"), () => {
            if (restartListeningRef.current) startListening();
          });
          return;
        }
        setVoiceStatus(t("quiz.repeat"));
        restartListeningRef.current = true;
        speakText(t("quiz.repeat"), () => {
          if (restartListeningRef.current) startListening();
        });
      };

      recognition.onend = () => {
        isListeningRef.current = false;
        if (restartListeningRef.current && !showResultRef.current) {
          window.setTimeout(() => {
            if (restartListeningRef.current && !showResultRef.current) startListening();
          }, 250);
        }
      };

      recognitionRef.current = recognition;
    }

    try {
      restartListeningRef.current = true;
      setVoiceStatus(t("quiz.listening"));
      recognitionRef.current.lang = speechLang;
      recognitionRef.current.start();
      isListeningRef.current = true;
    } catch {
      setVoiceStatus(t("quiz.tapReplay"));
    }
  }, [handleSelect, isVisualMode, parseVoiceAnswer, speakText, speechLang, t]);

  const speakQuestion = useCallback(() => {
    stopListening();
    clearQuestionTimer();
    setTimeLeft(30);
    setVoiceStatus(t("quiz.questionPlaying"));
    const prompt =
      activeLanguage === "ta"
        ? `கேள்வி ${currentQ + 1}. ${q.question}. A. ${q.options[0]}. B. ${q.options[1]}. A அல்லது B சொல்லுங்கள்.`
        : `Question ${currentQ + 1}. ${q.question}. A. ${q.options[0]}. B. ${q.options[1]}. Say A or B.`;
    speakText(prompt, () => {
      setVoiceStatus(t("quiz.listening"));
      startQuestionTimer();
      startListening();
    });
  }, [activeLanguage, clearQuestionTimer, currentQ, q, speakText, startListening, startQuestionTimer, stopListening, t]);

  useEffect(() => {
    showResultRef.current = showResult;
  }, [showResult]);

  useEffect(() => {
    if (!isMagicClickMode || showResult || quizDone) {
      stopMagicClick();
      return;
    }
    setMagicStatus(magicReadyStatus);
  }, [currentQ, isMagicClickMode, magicReadyStatus, quizDone, showResult, stopMagicClick]);

  useEffect(() => {
    if (!isVisualMode || quizDone) return;
    if (voicedQuestionRef.current === currentQ && !showResult) return;
    voicedQuestionRef.current = currentQ;
    if (!showResult) speakQuestion();
  }, [currentQ, isVisualMode, quizDone, showResult, speakQuestion]);

  useEffect(() => {
    if (!showResult) {
      setVoiceStatus(t("quiz.questionWillPlay"));
      setTimeLeft(30);
    }
  }, [currentQ, showResult, t]);

  useEffect(() => {
    if (!isVisualMode || !timerRunning || showResult || quizDone) return;

    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearQuestionTimer();
          window.setTimeout(handleTimeUp, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearQuestionTimer();
  }, [clearQuestionTimer, handleTimeUp, isVisualMode, quizDone, showResult, timerRunning]);

  useEffect(() => {
    return () => {
      if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
      clearQuestionTimer();
      stopListening();
      stopMagicClick();
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, [clearQuestionTimer, stopListening, stopMagicClick]);

  useEffect(() => {
    if (!isMagicClickMode || typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setQuizCameraReady(false);
      return;
    }

    let mounted = true;

    const startQuizCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false,
        });
        if (!mounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        quizStreamRef.current = stream;
        if (quizVideoRef.current) {
          quizVideoRef.current.srcObject = stream;
          try {
            await quizVideoRef.current.play();
          } catch {
            // Silent fallback: hover magic click still works.
          }
        }
        setQuizCameraReady(true);
      } catch {
        setQuizCameraReady(false);
        setMagicStatus(magicWebcamOff);
      }
    };

    startQuizCamera();

    return () => {
      mounted = false;
      if (gazePollRef.current) {
        window.clearInterval(gazePollRef.current);
        gazePollRef.current = null;
      }
      quizStreamRef.current?.getTracks().forEach((track) => track.stop());
      quizStreamRef.current = null;
      setQuizCameraReady(false);
    };
  }, [isMagicClickMode, magicWebcamOff]);

  useEffect(() => {
    if (!isMagicClickMode || !quizCameraReady || showResult || quizDone) {
      if (gazePollRef.current) {
        window.clearInterval(gazePollRef.current);
        gazePollRef.current = null;
      }
      if (magicSourceRef.current === "gaze") {
        stopMagicClick();
      }
      return;
    }

    gazePollRef.current = window.setInterval(async () => {
      if (gazeBusyRef.current || showResultRef.current || magicSourceRef.current === "hover") return;
      const video = quizVideoRef.current;
      if (!video || video.videoWidth === 0 || video.videoHeight === 0 || video.readyState < 2) return;

      gazeBusyRef.current = true;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(video, 0, 0);
        const frame = canvas.toDataURL("image/jpeg", 0.75);
        const { direction } = await getQuizGazeDirection(frame);
        if (direction === "left") {
          beginMagicClick(0, "gaze");
        } else if (direction === "right") {
          beginMagicClick(1, "gaze");
        } else {
          cancelMagicClick(undefined, "gaze");
        }
      } catch {
        cancelMagicClick(undefined, "gaze");
      } finally {
        gazeBusyRef.current = false;
      }
    }, GAZE_POLL_MS);

    return () => {
      if (gazePollRef.current) {
        window.clearInterval(gazePollRef.current);
        gazePollRef.current = null;
      }
    };
  }, [beginMagicClick, cancelMagicClick, isMagicClickMode, quizCameraReady, quizDone, showResult, stopMagicClick]);

  useEffect(() => {
    if (!quizDone || submitRef.current) return;
    submitRef.current = true;
    if (!sessionToken || answers.length === 0) return;

    setSubmitting(true);
    submitQuiz({ session_token: sessionToken, answers })
      .catch(() => null)
      .finally(() => setSubmitting(false));
  }, [answers, quizDone, sessionToken]);

  if (quizDone) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card w-full max-w-lg p-10 text-center">
          <div className="mb-6">
            <Trophy className="mx-auto text-yellow-500" size={78} />
          </div>
          <h1 className="mb-2 font-display text-3xl font-bold text-foreground">{t("quiz.complete")}</h1>
          <p className="mb-6 text-lg text-muted-foreground">{t("quiz.score", { score, total: questions.length })}</p>
          {submitting && <p className="mb-4 text-sm text-muted-foreground">{t("quiz.saving")}</p>}
          <div className="mb-6 flex items-center justify-center gap-2">
            {questions.map((_, index) => (
              <Star key={index} size={28} className={index < score ? "fill-yellow-400 text-yellow-400" : "text-muted"} />
            ))}
          </div>
          <p className="mb-8 text-lg font-semibold text-foreground">{score >= 3 ? t("quiz.wonderful") : t("quiz.niceTry")}</p>
          <div className="flex items-center justify-center gap-4">
            <button onClick={() => navigate("/suggested-videos")} className="rounded-xl bg-gradient-to-r from-primary to-secondary px-6 py-3 font-bold text-primary-foreground">
              {t("quiz.moreVideos")}
            </button>
            <button onClick={() => navigate("/")} className="rounded-xl bg-muted px-6 py-3 font-bold text-foreground">
              {t("quiz.home")}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
          <h1 className="mb-2 font-display text-3xl font-bold text-foreground">{t("quiz.title")}</h1>
          <p className="text-muted-foreground">{storyTitle}</p>
        </motion.div>

        <div className="mb-6 flex items-center gap-2">
          {questions.map((_, index) => (
            <div key={index} className={`h-2 flex-1 rounded-full transition-colors duration-300 ${index < currentQ ? "bg-accent" : index === currentQ ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>

        {isVisualMode ? (
          <div className="mb-4 flex flex-col items-center gap-3">
            <div className="w-full max-w-md overflow-hidden rounded-full bg-muted">
              <div className={`h-3 transition-all duration-1000 ${timeLeft <= 5 ? "bg-destructive" : "bg-primary"}`} style={{ width: `${(timeLeft / 30) * 100}%` }} />
            </div>
            <div className="w-fit rounded-full bg-muted/50 px-4 py-2 text-sm text-muted-foreground">
              {timerRunning ? t("quiz.sayInTime", { time: timeLeft }) : t("quiz.listenFull")}
            </div>
          </div>
        ) : null}

        {isMagicClickMode && (
          <div className="mb-5 flex flex-col items-center gap-2">
            <video ref={quizVideoRef} autoPlay muted playsInline className="hidden" />
            <div className="rounded-full bg-muted/60 px-4 py-2 text-center text-sm text-muted-foreground">
              {magicIntro}
            </div>
            <div className="text-xs text-muted-foreground">
              {magicStatus}
              {quizCameraReady ? " Webcam ready." : ""}
            </div>
          </div>
        )}

        <motion.div key={currentQ} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="glass-card mx-auto max-w-5xl p-6 sm:p-8">
          <p className="mb-2 text-center text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {t("quiz.questionOf", { current: currentQ + 1, total: questions.length })}
          </p>

          <div className="grid items-stretch gap-5 lg:grid-cols-[1fr_minmax(280px,420px)_1fr]">
            <button
              type="button"
              onClick={() => handleSelect(0)}
              onMouseEnter={() => beginMagicClick(0, "hover")}
              onMouseLeave={() => cancelMagicClick(0, "hover")}
              onFocus={() => beginMagicClick(0, "hover")}
              onBlur={() => cancelMagicClick(0, "hover")}
              disabled={showResult}
              className={`relative flex h-full flex-col justify-center rounded-2xl border-2 ${showResult ? q.correct === 0 ? "border-accent bg-accent/10" : selected === 0 ? "border-destructive bg-destructive/10" : "border-border bg-card" : "border-border bg-card"} p-5 text-center font-semibold text-foreground transition-colors ${showResult ? "cursor-default" : "cursor-pointer hover:border-primary hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-primary/40"}`}
            >
              {!showResult && magicTarget === 0 && (
                <div
                  className="absolute inset-x-0 bottom-0 h-1 rounded-b-2xl bg-primary transition-[width] duration-75"
                  style={{ width: `${magicProgress * 100}%` }}
                />
              )}
              <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-base font-bold text-muted-foreground">A</span>
              <span className="text-base sm:text-lg">{q.options[0]}</span>
              <div className="mt-4 flex items-center justify-center gap-2">
                {showResult && q.correct === 0 && <CheckCircle className="text-accent" size={22} />}
                {showResult && selected === 0 && q.correct !== 0 && <XCircle className="text-destructive" size={22} />}
              </div>
            </button>

            <div className="order-2 flex items-center">
              <div className="w-full rounded-3xl bg-background/80 px-5 py-8 text-center shadow-inner">
                <h2 className="font-display text-xl font-bold text-foreground sm:text-2xl">{q.question}</h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSelect(1)}
              onMouseEnter={() => beginMagicClick(1, "hover")}
              onMouseLeave={() => cancelMagicClick(1, "hover")}
              onFocus={() => beginMagicClick(1, "hover")}
              onBlur={() => cancelMagicClick(1, "hover")}
              disabled={showResult}
              className={`relative flex h-full flex-col justify-center rounded-2xl border-2 ${showResult ? q.correct === 1 ? "border-accent bg-accent/10" : selected === 1 ? "border-destructive bg-destructive/10" : "border-border bg-card" : "border-border bg-card"} p-5 text-center font-semibold text-foreground transition-colors ${showResult ? "cursor-default" : "cursor-pointer hover:border-primary hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-primary/40"}`}
            >
              {!showResult && magicTarget === 1 && (
                <div
                  className="absolute inset-x-0 bottom-0 h-1 rounded-b-2xl bg-primary transition-[width] duration-75"
                  style={{ width: `${magicProgress * 100}%` }}
                />
              )}
              <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-base font-bold text-muted-foreground">B</span>
              <span className="text-base sm:text-lg">{q.options[1]}</span>
              <div className="mt-4 flex items-center justify-center gap-2">
                {showResult && q.correct === 1 && <CheckCircle className="text-accent" size={22} />}
                {showResult && selected === 1 && q.correct !== 1 && <XCircle className="text-destructive" size={22} />}
              </div>
            </button>
          </div>
        </motion.div>

        {showResult && (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className={`mx-auto mt-5 max-w-3xl rounded-xl border p-5 text-center ${isCorrect ? "border-accent/30 bg-accent/10" : "border-destructive/30 bg-destructive/10"}`}>
            <p className={`mb-2 text-lg font-bold ${isCorrect ? "text-accent" : "text-destructive"}`}>
              {selected === null ? t("quiz.timeUp", { answer: q.correct === 0 ? "A" : "B" }) : isCorrect ? t("quiz.correct") : t("quiz.wrong", { answer: q.correct === 0 ? "A" : "B" })}
            </p>
            <p className="text-sm text-muted-foreground">{voiceStatus}</p>
            {isVisualMode && (
              <div className="mt-4 flex items-center justify-center">
                <button onClick={speakQuestion} className="inline-flex items-center gap-2 rounded-xl bg-muted px-4 py-2 font-semibold text-foreground">
                  <RotateCcw size={16} />
                  {t("quiz.replay")}
                </button>
              </div>
            )}
          </motion.div>
        )}

        {isVisualMode && !showResult && (
          <div className="mx-auto mt-5 flex max-w-3xl flex-col items-center justify-center gap-3">
            <button onClick={speakQuestion} className="inline-flex items-center gap-2 rounded-xl bg-muted px-4 py-2 font-semibold text-foreground">
              <RotateCcw size={16} />
              {t("quiz.replay")}
            </button>
            <p className="text-sm text-muted-foreground">{voiceStatus}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizPage;

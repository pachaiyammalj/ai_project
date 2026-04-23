import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

export type Language = "en" | "ta";

type TranslationValue = string | ((params?: Record<string, string | number>) => string);

interface LanguageContextType {
  language: Language | null;
  setLanguage: (language: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  speechLang: string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

const translations: Record<Language, Record<string, TranslationValue>> = {
  en: {
    "language.title": "Choose Your Language",
    "language.subtitle": "Please select one language to continue.",
    "language.english": "English",
    "language.tamil": "தமிழ்",
    "nav.home": "Home",
    "nav.parentDashboard": "Parent Dashboard",
    "nav.chatbot": "AI Chatbot",
    "nav.videoConverter": "Video Converter",
    "nav.suggestedVideos": "Suggested Videos",
    "nav.smartFriend": "Smart Friend",
    "nav.menu": "Menu",
    "nav.aboutUs": "About Us",
    "nav.vision": "Vision",
    "nav.mission": "Mission",
    "nav.help": "Help",
    "nav.contactUs": "Contact Us",
    "nav.activity": "Activity",
    "nav.openMenu": "Open menu",
    "nav.closeMenu": "Close menu",
    "index.quote1": "Every child is special. Every child can shine.",
    "index.quote2": "Different minds create the most beautiful stories.",
    "index.quote3": "Your uniqueness is your superpower.",
    "index.chooseMode": "Choose a mode to begin your personalized story journey",
    "index.autismTitle": "Autism Mode",
    "index.autismDesc": "Predictable, calm stories with structured flow",
    "index.adhdTitle": "ADHD Mode",
    "index.adhdDesc": "Interactive, engaging stories with focus cues",
    "index.visualTitle": "Visual Mode",
    "index.visualDesc": "Audio-rich descriptions with high contrast",
    "index.hearingTitle": "Hearing Mode",
    "index.hearingDesc": "Subtitle-focused with visual sound indicators",
    "index.modeHint": "Click a mode above and BrightBridge will scan and suggest a story for you",
    "index.featuredStories": "Featured Stories",
    "index.curatedVideos": ({ count }) => `${count} curated videos ready to explore`,
    "index.howItWorks": "How BrightBridge Works",
    "index.step1Title": "Pick a Mode",
    "index.step1Desc": "Choose the mode that fits best",
    "index.step2Title": "Face Scan",
    "index.step2Desc": "AI detects your emotion and attention",
    "index.step3Title": "Enjoy Stories",
    "index.step3Desc": "Get personalized, adaptive stories",
    "scan.back": "Back",
    "scan.seeYou": "Let BrightBridge See You",
    "scan.emotion": "Emotion",
    "scan.attention": "Attention",
    "scan.creatingStory": "Creating Story...",
    "scan.generateStory": "Generate Story",
    "scan.openBestStory": "We will open the best matched story video for your emotion and theme.",
    "scan.moreStories": "More Stories For You",
    "story.age": "Age",
    "story.theme": "Theme",
    "story.mood": "Mood",
    "story.safetyPause": "Safety Pause",
    "story.safetyText": "Let's slow down and breathe together for a moment.",
    "story.breathe": "Breathe",
    "story.resume": "I'm Ready to Continue",
    "story.monitoring": "Monitoring...",
    "story.sceneOf": ({ current, total }) => `Scene ${current} of ${total}`,
    "story.mute": "Mute or unmute",
    "story.lowVolume": "Low volume",
    "story.highVolume": "High volume",
    "story.activateSafety": "Activate safety pause",
    "story.complete": "Story Complete!",
    "story.quizPrompt": "Let's do 4 quick quiz questions based on this story.",
    "story.takeQuiz": "Take the Quiz",
    "story.moreStories": "More Stories",
    "story.embedError": "This video could not be played here, so an in-app story is shown instead.",
    "quiz.title": "Video Quiz",
    "quiz.questionOf": ({ current, total }) => `Question ${current} of ${total}`,
    "quiz.listenFull": "Listen to the full question first.",
    "quiz.sayInTime": ({ time }) => `Say A or B in ${time} seconds.`,
    "quiz.questionWillPlay": "Question will play now.",
    "quiz.questionPlaying": "Question is playing.",
    "quiz.listening": "Listening now. Please say A or B.",
    "quiz.unavailable": "Voice input is not available in this browser.",
    "quiz.repeat": "Please say A or B clearly.",
    "quiz.didNotHear": "I did not hear you. Please say A or B.",
    "quiz.micBlocked": "Microphone permission is blocked. Please allow mic access.",
    "quiz.tapReplay": "Tap Replay, then say A or B.",
    "quiz.youSaid": ({ answer }) => `You said ${answer}.`,
    "quiz.correct": "Correct answer!",
    "quiz.wrong": ({ answer }) => `Wrong answer. The correct answer is ${answer}.`,
    "quiz.timeUp": ({ answer }) => `Time's up! The correct answer is ${answer}.`,
    "quiz.listenPrompt": "Listen to the question.",
    "quiz.answerPrompt": "Say A or B.",
    "quiz.replay": "Replay",
    "quiz.complete": "Quiz Complete",
    "quiz.score": ({ score, total }) => `You scored ${score} out of ${total}`,
    "quiz.saving": "Saving quiz result...",
    "quiz.wonderful": "Wonderful. You understood the video very well.",
    "quiz.niceTry": "Nice try. Watch again and you will do even better.",
    "quiz.moreVideos": "More Videos",
    "quiz.home": "Home",
    "video.joyStory": ({ number }) => `Joy Story ${number}`,
    "video.sadStory": ({ number }) => `Sad Story ${number}`,
    "video.captionedStory": ({ number }) => `Captioned Story ${number}`,
    "video.caption": ({ emotion, theme }) => `${emotion} story with ${String(theme).toLowerCase()} support.`,
    "theme.Autism": "Autism",
    "theme.ADHD": "ADHD",
    "theme.Visual": "Visual",
    "theme.Hearing": "Hearing",
    "theme.AutismMode": "Autism Mode",
    "theme.ADHDMode": "ADHD Mode",
    "theme.VisualMode": "Visual Mode",
    "theme.HearingMode": "Hearing Mode",
    "emotion.Joy": "Joy",
    "emotion.Sad": "Sad",
    "notFound.title": "Page not found",
    "notFound.message": "We couldn't find that page.",
    "notFound.home": "Return to Home",
  },
  ta: {
    "language.title": "மொழியைத் தேர்வு செய்யுங்கள்",
    "language.subtitle": "தொடர ஒரு மொழியைத் தேர்வு செய்யவும்.",
    "language.english": "English",
    "language.tamil": "தமிழ்",
    "nav.home": "முகப்பு",
    "nav.parentDashboard": "பெற்றோர் பலகை",
    "nav.chatbot": "AI உரையாடல் உதவி",
    "nav.videoConverter": "வீடியோ மாற்றி",
    "nav.suggestedVideos": "பரிந்துரைக்கப்பட்ட வீடியோக்கள்",
    "nav.smartFriend": "நுண்ணிய நண்பர்",
    "nav.menu": "பட்டி",
    "nav.aboutUs": "எங்களைப் பற்றி",
    "nav.vision": "காட்சி",
    "nav.mission": "பணி",
    "nav.help": "உதவி",
    "nav.contactUs": "தொடர்பு கொள்ள",
    "nav.activity": "செயல்பாடு",
    "nav.openMenu": "பட்டியைத் திறக்கவும்",
    "nav.closeMenu": "பட்டியை மூடவும்",
    "index.quote1": "ஒவ்வொரு குழந்தையும் சிறப்பு. ஒவ்வொரு குழந்தையும் ஒளிர முடியும்.",
    "index.quote2": "வேறுபட்ட மனங்கள் அழகான கதைகளை உருவாக்குகின்றன.",
    "index.quote3": "உங்கள் தனித்தன்மையே உங்கள் வலிமை.",
    "index.chooseMode": "உங்கள் கதையை தொடங்க ஒரு முறையைத் தேர்வு செய்யுங்கள்",
    "index.autismTitle": "ஆட்டிசம் முறை",
    "index.autismDesc": "ஒழுங்கான ஓட்டத்துடன் அமைதியான கதைகள்",
    "index.adhdTitle": "ADHD முறை",
    "index.adhdDesc": "கவனக் குறிகளுடன் ஈர்க்கும் கதைகள்",
    "index.visualTitle": "காட்சி முறை",
    "index.visualDesc": "உயர் தெளிவும் செறிவான ஒலிவிளக்கமும்",
    "index.hearingTitle": "கேள்வி முறை",
    "index.hearingDesc": "வசன வரிகளும் காட்சிச் சுட்டிகளும்",
    "index.modeHint": "மேலுள்ள முறையைத் தேர்வு செய்தால் BrightBridge உங்கள் கதையைத் திறக்கும்",
    "index.featuredStories": "முன்னிலை கதைகள்",
    "index.curatedVideos": ({ count }) => `${count} தேர்ந்தெடுக்கப்பட்ட வீடியோக்கள் தயாராக உள்ளன`,
    "index.howItWorks": "BrightBridge எப்படி செயல்படுகிறது",
    "index.step1Title": "முறையைத் தேர்வு செய்",
    "index.step1Desc": "உங்களுக்கு ஏற்ற முறையைத் தேர்வு செய்",
    "index.step2Title": "முக ஸ்கேன்",
    "index.step2Desc": "AI உங்கள் உணர்வையும் கவனத்தையும் காணும்",
    "index.step3Title": "கதைகளை ரசிக்கவும்",
    "index.step3Desc": "உங்களுக்கு பொருந்திய கதைகள் கிடைக்கும்",
    "scan.back": "பின்",
    "scan.seeYou": "BrightBridge உங்களை காணட்டும்",
    "scan.emotion": "உணர்வு",
    "scan.attention": "கவனம்",
    "scan.creatingStory": "கதை உருவாக்கப்படுகிறது...",
    "scan.generateStory": "கதை உருவாக்கு",
    "scan.openBestStory": "உங்கள் உணர்வுக்கும் முறைக்கும் பொருத்தமான சிறந்த கதை திறக்கும்.",
    "scan.moreStories": "உங்களுக்கு மேலும் கதைகள்",
    "story.age": "வயது",
    "story.theme": "முறை",
    "story.mood": "உணர்வு",
    "story.safetyPause": "பாதுகாப்பு இடைவேளை",
    "story.safetyText": "சிறிது மெதுவாகி ஒன்றாக மூச்சு விடுவோம்.",
    "story.breathe": "மூச்சு விடு",
    "story.resume": "தொடர நான் தயார்",
    "story.monitoring": "கவனிக்கப்படுகிறது...",
    "story.sceneOf": ({ current, total }) => `காட்சி ${current} / ${total}`,
    "story.mute": "ஒலியை மாற்று",
    "story.lowVolume": "குறைந்த ஒலி",
    "story.highVolume": "அதிக ஒலி",
    "story.activateSafety": "பாதுகாப்பு இடைவேளை தொடங்கு",
    "story.complete": "கதை முடிந்தது!",
    "story.quizPrompt": "இந்தக் கதையைப் பற்றிய 4 எளிய கேள்விகளை பார்க்கலாம்.",
    "story.takeQuiz": "வினாடி வினா தொடங்கு",
    "story.moreStories": "மேலும் கதைகள்",
    "story.embedError": "இந்த வீடியோ இங்கே இயங்கவில்லை. ஆகவே உள்ளக கதை காட்டப்படுகிறது.",
    "quiz.title": "வீடியோ வினாடி வினா",
    "quiz.questionOf": ({ current, total }) => `கேள்வி ${current} / ${total}`,
    "quiz.listenFull": "முழு கேள்வியையும் முதலில் கேளுங்கள்.",
    "quiz.sayInTime": ({ time }) => `${time} விநாடிக்குள் A அல்லது B சொல்லுங்கள்.`,
    "quiz.questionWillPlay": "கேள்வி இப்போது ஒலிக்கும்.",
    "quiz.questionPlaying": "கேள்வி ஒலிக்கிறது.",
    "quiz.listening": "இப்போது கேட்கிறேன். A அல்லது B சொல்லுங்கள்.",
    "quiz.unavailable": "இந்த உலாவியில் குரல் உள்ளீடு இல்லை.",
    "quiz.repeat": "தயவு செய்து A அல்லது B என்று தெளிவாக சொல்லுங்கள்.",
    "quiz.didNotHear": "உங்கள் குரல் கேட்கவில்லை. A அல்லது B சொல்லுங்கள்.",
    "quiz.micBlocked": "மைக்ரோஃபோன் அனுமதி தடுக்கப்பட்டுள்ளது. அனுமதி வழங்கவும்.",
    "quiz.tapReplay": "Replay அழுத்தி A அல்லது B சொல்லுங்கள்.",
    "quiz.youSaid": ({ answer }) => `நீங்கள் ${answer} என்றீர்கள்.`,
    "quiz.correct": "சரியான பதில்!",
    "quiz.wrong": ({ answer }) => `தவறான பதில். சரியான பதில் ${answer}.`,
    "quiz.timeUp": ({ answer }) => `நேரம் முடிந்தது! சரியான பதில் ${answer}.`,
    "quiz.listenPrompt": "கேள்வியை கேளுங்கள்.",
    "quiz.answerPrompt": "A அல்லது B சொல்லுங்கள்.",
    "quiz.replay": "மீண்டும் ஒலிக்க",
    "quiz.complete": "வினாடி வினா முடிந்தது",
    "quiz.score": ({ score, total }) => `நீங்கள் ${total}ல் ${score} பெற்றுள்ளீர்கள்`,
    "quiz.saving": "வினாடி வினா முடிவு சேமிக்கப்படுகிறது...",
    "quiz.wonderful": "அருமை. நீங்கள் வீடியோவை நன்றாகப் புரிந்துகொண்டீர்கள்.",
    "quiz.niceTry": "நல்ல முயற்சி. மீண்டும் பார்த்தால் இன்னும் சிறப்பாக செய்வீர்கள்.",
    "quiz.moreVideos": "மேலும் வீடியோக்கள்",
    "quiz.home": "முகப்பு",
    "video.joyStory": ({ number }) => `மகிழ்ச்சி கதை ${number}`,
    "video.sadStory": ({ number }) => `சோக கதை ${number}`,
    "video.captionedStory": ({ number }) => `வசன வரி கதை ${number}`,
    "video.caption": ({ emotion, theme }) => `${theme} ஆதரவுடன் ${emotion} கதை.`,
    "theme.Autism": "ஆட்டிசம்",
    "theme.ADHD": "ADHD",
    "theme.Visual": "காட்சி",
    "theme.Hearing": "கேள்வி",
    "theme.AutismMode": "ஆட்டிசம் முறை",
    "theme.ADHDMode": "ADHD முறை",
    "theme.VisualMode": "காட்சி முறை",
    "theme.HearingMode": "கேள்வி முறை",
    "emotion.Joy": "மகிழ்ச்சி",
    "emotion.Sad": "சோகம்",
    "notFound.title": "பக்கம் கிடைக்கவில்லை",
    "notFound.message": "இந்தப் பக்கம் கிடைக்கவில்லை.",
    "notFound.home": "முகப்புக்கு திரும்பு",
  },
};

const interpolate = (value: string, params?: Record<string, string | number>) => {
  if (!params) return value;
  return value.replace(/\{(\w+)\}/g, (_, key) => String(params[key] ?? ""));
};

export const getLocalizedTheme = (theme: string, language: Language, withMode = false) => {
  const key = `theme.${theme}${withMode ? "Mode" : ""}`;
  const value = translations[language][key];
  return typeof value === "function" ? value({}) : value || theme;
};

export const getLocalizedEmotion = (emotion: string, language: Language) => {
  const key = `emotion.${emotion}`;
  const value = translations[language][key];
  return typeof value === "function" ? value({}) : value || emotion;
};

export const getLocalizedVideoTitle = (title: string, language: Language) => {
  if (language === "en") return title;
  let match = title.match(/^Joy Story (\d+)$/i);
  if (match) return `மகிழ்ச்சி கதை ${match[1]}`;
  match = title.match(/^Sad Story (\d+)$/i);
  if (match) return `சோக கதை ${match[1]}`;
  match = title.match(/^Captioned Story (\d+)$/i);
  if (match) return `வசன வரி கதை ${match[1]}`;
  return title;
};

export const getLocalizedCaption = (emotion: string, theme: string, language: Language) => {
  const value = translations[language]["video.caption"];
  const emotionLabel = getLocalizedEmotion(emotion, language);
  const themeLabel = getLocalizedTheme(theme, language);
  return typeof value === "function" ? value({ emotion: emotionLabel, theme: themeLabel }) : String(value);
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem("language") as Language | null;
    if (saved === "en" || saved === "ta") {
      setLanguageState(saved);
    }
  }, []);

  useEffect(() => {
    if (!language) return;
    sessionStorage.setItem("language", language);
    document.documentElement.lang = language === "ta" ? "ta" : "en";
  }, [language]);

  const setLanguage = (next: Language) => setLanguageState(next);

  const t = useMemo(
    () => (key: string, params?: Record<string, string | number>) => {
      const current = language || "en";
      const value = translations[current][key];
      if (typeof value === "function") {
        return value(params);
      }
      if (typeof value === "string") {
        return interpolate(value, params);
      }
      return key;
    },
    [language]
  );

  const contextValue = useMemo(
    () => ({
      language,
      setLanguage,
      t,
      speechLang: language === "ta" ? "ta-IN" : "en-US",
    }),
    [language, t]
  );

  return <LanguageContext.Provider value={contextValue}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
};

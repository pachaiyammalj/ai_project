import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { Mic, Camera, Sparkles, Volume2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getSmartFriendHelp } from "@/services/api";

const hearingSupportEmbed =
  "https://www.youtube.com/embed/ws6BR741ios?autoplay=1&controls=1&rel=0&modestbranding=1&playsinline=1&cc_load_policy=1";

const SmartFriendPage = () => {
  const { language, speechLang } = useLanguage();
  const activeLanguage = (language || "en") as "en" | "ta";
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const modeOptions =
    activeLanguage === "ta"
      ? [
          { id: "autism", label: "ஆட்டிசம்", hint: "தெளிவான மற்றும் அமைதியான படிகள்" },
          { id: "adhd", label: "ADHD", hint: "குறுகிய செயலில் நிறைந்த படிகள்" },
          { id: "visual", label: "காட்சி", hint: "ஒலி முதன்மை உதவி" },
          { id: "hearing", label: "கேள்வி", hint: "எழுத்து முதன்மை உதவி" },
        ]
      : [
          { id: "autism", label: "Autism", hint: "Clear and calm steps" },
          { id: "adhd", label: "ADHD", hint: "Short active steps" },
          { id: "visual", label: "Visual", hint: "Voice-first help" },
          { id: "hearing", label: "Hearing", hint: "Text-first help" },
        ];
  const samplePrompts =
    activeLanguage === "ta"
      ? [
          "எனக்கு காகித மலர் செய்ய உதவுங்கள்",
          "காகித படகு செய்வது எப்படி என்று காட்டுங்கள்",
          "பென்சில் ஹோல்டர் செய்ய உதவுங்கள்",
        ]
      : [
          "Help me make a paper flower",
          "Show me how to make a paper boat",
          "Help me make a pencil holder",
        ];
  const copy =
    activeLanguage === "ta"
      ? {
          title: "ஸ்மார்ட் நண்பர்",
          subtitle: "இடப்புறத்தில் செயல் உதவி. வலப்புறத்தில் நேரடி கேமரா. ஒலி உதவி படிகளை படித்துக்காட்டும்.",
          cameraError: "கேமரா அனுமதி வழங்கி மீண்டும் முயற்சிக்கவும்.",
          helping: "உதவி செய்கிறது...",
          ask: "ஸ்மார்ட் நண்பரிடம் கேள்",
          voiceOn: "ஒலி இயக்கு",
          voiceOff: "ஒலி நிறுத்து",
          materials: "தேவையான பொருட்கள்",
          steps: "படிகள்",
          readAloud: "ஒலியாக வாசிக்க",
          supportVideo: "கேள்வி உதவி வீடியோ",
          liveWebcam: "நேரடி கேமரா",
          supportVideoText: "இந்த உதவி வீடியோ கேள்வி முறைக்கு வசன வரிகளும் காட்சி உதவிகளும் உடன் காட்டப்படுகிறது.",
          allowCamera: "நேரடி காட்சியை பார்க்க கேமரா அனுமதி வழங்கவும்.",
          startCamera: "கேமரா தொடங்கு",
          webcamInfo: "இந்த கேமரா Smart Friend இல் நேரடி காட்சிக்காக மட்டும். இங்கு scan detection இயங்காது.",
          prompts: "உதாரண கேள்விகள்",
          prompt: "கேள்வி",
          promptPlaceholder: "எனக்கு காகித மலர் செய்ய உதவுங்கள்",
          sourceFallback: "உள்ளூர்",
        }
      : {
          title: "Smart Friend",
          subtitle: "Craft help on the left. Live webcam on the right. Voice help can read the steps aloud.",
          cameraError: "Please allow camera access, then try again.",
          helping: "Helping...",
          ask: "Ask Smart Friend",
          voiceOn: "Voice On",
          voiceOff: "Voice Off",
          materials: "Materials",
          steps: "Steps",
          readAloud: "Read Aloud",
          supportVideo: "Hearing Support Video",
          liveWebcam: "Live Webcam",
          supportVideoText: "This support video is shown for hearing mode with captions and visual learning cues.",
          allowCamera: "Please allow camera access to see the live view.",
          startCamera: "Start Camera",
          webcamInfo: "This webcam is only for live viewing on Smart Friend. It does not run scan detection here.",
          prompts: "Example prompts",
          prompt: "Prompt",
          promptPlaceholder: "Help me make a paper flower",
          sourceFallback: "local",
        };
  const [prompt, setPrompt] = useState(samplePrompts[0]);
  const [mode, setMode] = useState("visual");
  const [voiceOn, setVoiceOn] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  useEffect(() => {
    setPrompt(samplePrompts[0]);
  }, [activeLanguage]);

  const startCamera = async () => {
    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraReady(true);
        setCameraError("");
      }
    } catch {
      setCameraReady(false);
      setCameraError(copy.cameraError);
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      const current = videoRef.current?.srcObject as MediaStream | null;
      current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (!voiceOn || !result?.voice_text || !("speechSynthesis" in window)) return;
    const utterance = new SpeechSynthesisUtterance(result.voice_text);
    utterance.lang = speechLang;
    utterance.rate = 0.9;
    utterance.pitch = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    return () => window.speechSynthesis.cancel();
  }, [result, speechLang, voiceOn]);

  const handleAsk = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const finalPrompt =
        activeLanguage === "ta"
          ? `Respond fully in Tamil. User request: ${prompt}`
          : prompt;
      const response = await getSmartFriendHelp(finalPrompt, mode);
      setResult(response);
    } catch {
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const titleText = useMemo(() => {
    const selected = modeOptions.find((item) => item.id === mode);
    return selected
      ? activeLanguage === "ta"
        ? `${selected.label} ஸ்மார்ட் நண்பர்`
        : `${selected.label} Smart Friend`
      : copy.title;
  }, [activeLanguage, copy.title, mode, modeOptions]);

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-2 font-display text-3xl font-bold text-foreground"
        >
          {copy.title}
        </motion.h1>
        <p className="mb-8 text-muted-foreground">{copy.subtitle}</p>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="glass-card p-6">
            <div className="mb-5 flex items-center gap-2">
              <Sparkles size={18} className="text-primary" />
              <h2 className="font-display text-2xl font-bold text-foreground">{titleText}</h2>
            </div>

            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {modeOptions.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setMode(item.id)}
                  className={`rounded-xl border-2 p-4 text-left transition-colors ${
                    mode === item.id ? "border-primary bg-primary/10" : "border-border bg-card"
                  }`}
                >
                  <p className="font-display text-sm font-bold text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.hint}</p>
                </button>
              ))}
            </div>

            <div className="mb-4">
              <label className="mb-2 block text-sm font-semibold text-foreground">{copy.prompts}</label>
              <div className="flex flex-wrap gap-2">
                {samplePrompts.map((item) => (
                  <button
                    key={item}
                    onClick={() => setPrompt(item)}
                    className="rounded-full bg-muted px-4 py-2 text-sm font-medium text-foreground"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="mb-2 block text-sm font-semibold text-foreground">{copy.prompt}</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={4}
                placeholder={copy.promptPlaceholder}
                className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="mb-6 flex flex-wrap items-center gap-3">
              <button
                onClick={handleAsk}
                disabled={loading || !prompt.trim()}
                className="rounded-2xl bg-primary px-6 py-3 font-bold text-primary-foreground disabled:opacity-50"
              >
                {loading ? copy.helping : copy.ask}
              </button>
              <button
                onClick={() => setVoiceOn((prev) => !prev)}
                className={`flex items-center gap-2 rounded-2xl px-5 py-3 font-bold ${
                  voiceOn ? "bg-accent text-accent-foreground" : "bg-muted text-foreground"
                }`}
              >
                <Volume2 size={18} /> {voiceOn ? copy.voiceOn : copy.voiceOff}
              </button>
            </div>

            {result && (
              <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
                <div>
                  <p className="font-display text-xl font-bold text-foreground">{result.title}</p>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{result.source || copy.sourceFallback}</p>
                </div>

                <div>
                  <p className="mb-2 text-sm font-semibold text-foreground">{copy.materials}</p>
                  <div className="flex flex-wrap gap-2">
                    {result.materials?.map((item: string) => (
                      <span key={item} className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-sm font-semibold text-foreground">{copy.steps}</p>
                  <div className="space-y-2">
                    {result.steps?.map((step: string, index: number) => (
                      <div key={index} className="rounded-xl bg-muted/70 px-4 py-3 text-sm text-foreground">
                        {index + 1}. {step}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-primary/10 px-4 py-3 text-sm font-medium text-foreground">
                  {result.encouragement}
                </div>

                {result.voice_text && (
                  <button
                    onClick={() => {
                      if (!("speechSynthesis" in window)) return;
                      const utterance = new SpeechSynthesisUtterance(result.voice_text);
                      utterance.lang = speechLang;
                      utterance.rate = 0.9;
                      window.speechSynthesis.cancel();
                      window.speechSynthesis.speak(utterance);
                    }}
                    className="flex items-center gap-2 rounded-2xl bg-secondary px-5 py-3 font-bold text-secondary-foreground"
                  >
                    <Mic size={18} /> {copy.readAloud}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="glass-card p-6">
            <div className="mb-5 flex items-center gap-2">
              <Camera size={18} className="text-primary" />
              <h2 className="font-display text-2xl font-bold text-foreground">
                {mode === "hearing" ? copy.supportVideo : copy.liveWebcam}
              </h2>
            </div>
            {mode === "hearing" ? (
              <div className="space-y-4">
                <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
                  <iframe
                    src={hearingSupportEmbed}
                    title={copy.supportVideo}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                  <div className="pointer-events-none absolute bottom-3 right-3 z-10">
                    <div className="rounded-full border border-white/20 bg-black/75 px-4 py-2 text-[10px] font-semibold tracking-[0.3em] text-white shadow-lg backdrop-blur-sm">
                      BRIGHTBRIDGE
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{copy.supportVideoText}</p>
              </div>
            ) : (
              <>
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
                  <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
                  {!cameraReady && (
                    <div className="absolute inset-0 flex items-center justify-center text-center text-sm font-medium text-muted-foreground">
                      {cameraError || copy.allowCamera}
                    </div>
                  )}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    onClick={startCamera}
                    className="rounded-2xl bg-secondary px-5 py-3 font-bold text-secondary-foreground"
                  >
                    {copy.startCamera}
                  </button>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">{copy.webcamInfo}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartFriendPage;

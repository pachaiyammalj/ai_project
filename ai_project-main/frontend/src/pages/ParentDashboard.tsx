import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";

import { useLanguage } from "@/context/LanguageContext";
import { getParentDashboard } from "@/services/api";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement);

type ParentDashboardResponse = Awaited<ReturnType<typeof getParentDashboard>>;

const emptyData: ParentDashboardResponse = {
  emotion_history: {},
  emotion_chart: { labels: ["No Data"], values: [1] },
  attention_chart: { labels: ["No Sessions"], values: [0] },
  story_chart: { labels: ["No Stories"], values: [0] },
  quiz_chart: { labels: ["Correct", "Incorrect"], values: [0, 0] },
  attention_trend_average: 0,
  story_completion_rate: 0,
  quiz_accuracy: 0,
  summary: {
    stories_completed: 0,
    avg_attention: 0,
    sessions_count: 0,
    improvement: 0,
    reward_points: 0,
  },
  recommended_improvements: [],
};

const ParentDashboard = () => {
  const { language } = useLanguage();
  const activeLanguage = (language || "en") as "en" | "ta";
  const [dashboard, setDashboard] = useState<ParentDashboardResponse>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const copy =
    activeLanguage === "ta"
      ? {
          noData: "தரவு இல்லை",
          noSessions: "அமர்வுகள் இல்லை",
          noStories: "கதைகள் இல்லை",
          correct: "சரி",
          incorrect: "தவறு",
          loadError: "டாஷ்போர்டு தரவு இப்போது ஏற்ற முடியவில்லை.",
          title: "பெற்றோர் டாஷ்போர்டு",
          subtitle: "கதை அமர்வுகள், உணர்வுகள், கவனம், மற்றும் வினாடி வினா செயல்திறன் பற்றிய நேரடி புதுப்பிப்புகள்.",
          stats: {
            storiesCompleted: "முடித்த கதைகள்",
            avgAttention: "சராசரி கவனம்",
            sessions: "அமர்வுகள்",
            improvement: "முன்னேற்றம்",
            quizAccuracy: "வினாடி வினா துல்லியம்",
            rewardPoints: "வெகுமதி புள்ளிகள்",
          },
          charts: {
            emotionReadings: "உணர்வு பதிவுகள்",
            attention: "கவனம் %",
            storiesCompleted: "முடித்த கதைகள்",
            emotionHistory: "உணர்வு வரலாறு",
            attentionTrend: "கவன போக்கு",
            quizPerformance: "வினாடி வினா செயல்திறன்",
            storyCompletion: "கதை நிறைவு",
            recommendations: "பரிந்துரைக்கப்பட்ட மேம்பாடுகள்",
          },
          recommendationsFallback: "அடுத்த கதை மற்றும் வினாடி வினாவிற்குப் பிறகு மேலும் அமர்வு தரவு இங்கே தெரியும்.",
          refreshing: "டாஷ்போர்டு தரவு புதுப்பிக்கப்படுகிறது...",
        }
      : {
          noData: "No Data",
          noSessions: "No Sessions",
          noStories: "No Stories",
          correct: "Correct",
          incorrect: "Incorrect",
          loadError: "Dashboard data could not load right now.",
          title: "Parent Dashboard",
          subtitle: "Live progress updates from story sessions, emotions, attention, and quiz performance.",
          stats: {
            storiesCompleted: "Stories Completed",
            avgAttention: "Avg Attention",
            sessions: "Sessions",
            improvement: "Improvement",
            quizAccuracy: "Quiz Accuracy",
            rewardPoints: "Reward Points",
          },
          charts: {
            emotionReadings: "Emotion Readings",
            attention: "Attention %",
            storiesCompleted: "Stories Completed",
            emotionHistory: "Emotion History",
            attentionTrend: "Attention Trend",
            quizPerformance: "Quiz Performance",
            storyCompletion: "Story Completion",
            recommendations: "Recommended Improvements",
          },
          recommendationsFallback: "More session data will appear here after the next story and quiz.",
          refreshing: "Refreshing dashboard data...",
        };

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        setLoading(true);
        const result = await getParentDashboard();
        if (mounted) {
          setDashboard(result);
          setError("");
        }
      } catch {
        if (mounted) {
          setError(copy.loadError);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    load();
    const timer = window.setInterval(load, 12000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [copy.loadError]);

  const translateRecommendation = (tip: string) => {
    if (activeLanguage !== "ta") return tip;
    const map: Record<string, string> = {
      "Use shorter story sessions and add a calming break before the quiz.":
        "குறுகிய கதை அமர்வுகளை பயன்படுத்தி, வினாடி வினாவுக்கு முன் அமைதியான ஓய்வு நேரம் சேர்க்கவும்.",
      "Replay the key message of the story before asking quiz questions.":
        "வினாடி வினா கேள்விகளுக்கு முன் கதையின் முக்கிய செய்தியை மீண்டும் சொல்லிக்கொடுங்கள்.",
      "Choose shorter age-matched videos so the student can finish more stories.":
        "மாணவர் அதிக கதைகளை முடிக்க குறுகிய, வயதுக்கு ஏற்ற வீடியோக்களைத் தேர்வு செய்யுங்கள்.",
      "Progress looks steady. Keep using age-based stories and short quiz review.":
        "முன்னேற்றம் சீராக உள்ளது. வயதுக்கு ஏற்ற கதைகளையும் குறுகிய வினாடி வினா மீள்பார்வையையும் தொடருங்கள்.",
    };
    return map[tip] || tip;
  };

  const emotionData = useMemo(
    () => ({
      labels: dashboard.emotion_chart.labels.map((label) => (label === "No Data" ? copy.noData : label)),
      datasets: [
        {
          label: copy.charts.emotionReadings,
          data: dashboard.emotion_chart.values,
          borderColor: "hsl(272, 82%, 60%)",
          backgroundColor: "hsla(272, 82%, 60%, 0.18)",
          tension: 0.35,
          fill: true,
        },
      ],
    }),
    [copy.charts.emotionReadings, copy.noData, dashboard]
  );

  const attentionData = useMemo(
    () => ({
      labels: dashboard.attention_chart.labels.map((label) =>
        label === "No Sessions" ? copy.noSessions : label
      ),
      datasets: [
        {
          label: copy.charts.attention,
          data: dashboard.attention_chart.values,
          backgroundColor: "hsla(214, 90%, 57%, 0.7)",
          borderRadius: 10,
        },
      ],
    }),
    [copy.charts.attention, copy.noSessions, dashboard]
  );

  const quizData = useMemo(
    () => ({
      labels: dashboard.quiz_chart.labels.map((label) =>
        label === "Correct" ? copy.correct : label === "Incorrect" ? copy.incorrect : label
      ),
      datasets: [
        {
          data: dashboard.quiz_chart.values,
          backgroundColor: ["hsl(142, 71%, 45%)", "hsl(0, 72%, 63%)"],
          borderWidth: 0,
        },
      ],
    }),
    [copy.correct, copy.incorrect, dashboard]
  );

  const storyData = useMemo(
    () => ({
      labels: dashboard.story_chart.labels.map((label) => (label === "No Stories" ? copy.noStories : label)),
      datasets: [
        {
          label: copy.charts.storiesCompleted,
          data: dashboard.story_chart.values,
          backgroundColor: "hsla(38, 92%, 50%, 0.75)",
          borderRadius: 10,
        },
      ],
    }),
    [copy.charts.storiesCompleted, copy.noStories, dashboard]
  );

  const stats = [
    { label: copy.stats.storiesCompleted, value: `${dashboard.summary.stories_completed}`, icon: "📚" },
    { label: copy.stats.avgAttention, value: `${dashboard.summary.avg_attention}%`, icon: "🎯" },
    { label: copy.stats.sessions, value: `${dashboard.summary.sessions_count}`, icon: "🗓️" },
    { label: copy.stats.improvement, value: `${dashboard.summary.improvement}%`, icon: "📈" },
    { label: copy.stats.quizAccuracy, value: `${dashboard.quiz_accuracy}%`, icon: "✅" },
    { label: copy.stats.rewardPoints, value: `${dashboard.summary.reward_points}`, icon: "⭐" },
  ];

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display text-3xl font-bold text-foreground">{copy.title}</h1>
          <p className="mt-2 text-muted-foreground">{copy.subtitle}</p>
        </motion.div>

        {error && <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">{error}</div>}

        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {stats.map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="glass-card p-5"
            >
              <div className="mb-2 text-2xl">{item.icon}</div>
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className="mt-1 font-display text-2xl font-bold text-foreground">{item.value}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <h3 className="mb-4 font-display text-lg font-bold text-card-foreground">{copy.charts.emotionHistory}</h3>
            <Line data={emotionData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <h3 className="mb-4 font-display text-lg font-bold text-card-foreground">{copy.charts.attentionTrend}</h3>
            <Bar data={attentionData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <h3 className="mb-4 font-display text-lg font-bold text-card-foreground">{copy.charts.quizPerformance}</h3>
            <div className="mx-auto max-w-[220px]">
              <Doughnut data={quizData} options={{ plugins: { legend: { position: "bottom" } } }} />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <h3 className="mb-4 font-display text-lg font-bold text-card-foreground">{copy.charts.storyCompletion}</h3>
            <Bar data={storyData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="glass-card mt-6 p-6">
          <h3 className="mb-4 font-display text-lg font-bold text-card-foreground">{copy.charts.recommendations}</h3>
          <div className="space-y-3">
            {(dashboard.recommended_improvements.length
              ? dashboard.recommended_improvements.map(translateRecommendation)
              : [copy.recommendationsFallback]).map((tip) => (
              <div key={tip} className="rounded-2xl bg-background/70 px-4 py-3 text-sm text-foreground">
                {tip}
              </div>
            ))}
          </div>
          {loading && <p className="mt-4 text-sm text-muted-foreground">{copy.refreshing}</p>}
        </motion.div>
      </div>
    </div>
  );
};

export default ParentDashboard;

import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

import VideoGrid from "@/components/VideoGrid";
import { getVideosByAge } from "@/data/sampleVideos";
import { useAge } from "@/context/AgeContext";
import { useLanguage } from "@/context/LanguageContext";

const SuggestedVideos = () => {
  const navigate = useNavigate();
  const { age } = useAge();
  const { language } = useLanguage();
  const activeLanguage = (language || "en") as "en" | "ta";
  const filteredVideos = getVideosByAge(age, (language || "en") as "en" | "ta");
  const copy =
    activeLanguage === "ta"
      ? {
          title: "பரிந்துரைக்கப்பட்ட வீடியோக்கள்",
          subtitle: "உங்களுக்கு உதவும் வகையில் தேர்ந்தெடுக்கப்பட்ட கதை வீடியோக்கள்.",
          available: `${filteredVideos.length} வீடியோக்கள் இப்போது தயாராக உள்ளன`,
          next: "அடுத்து: ஸ்மார்ட் நண்பர்",
        }
      : {
          title: "Suggested Videos",
          subtitle: "A hand-picked library of supportive story videos.",
          available: `${filteredVideos.length} videos available right now`,
          next: "Next: Smart Friend",
        };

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
        <p className="mb-6 text-muted-foreground">{copy.subtitle}</p>

        <p className="mb-8 text-sm text-muted-foreground">{copy.available}</p>

        <div className="mb-8">
          <button
            onClick={() => navigate("/smart-friend")}
            className="rounded-2xl bg-primary px-6 py-3 font-bold text-primary-foreground"
          >
            {copy.next}
          </button>
        </div>

        <VideoGrid videos={filteredVideos} />
      </div>
    </div>
  );
};

export default SuggestedVideos;

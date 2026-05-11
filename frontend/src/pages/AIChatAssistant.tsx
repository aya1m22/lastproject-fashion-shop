import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { ChevronLeft, Loader2, Send, ShoppingBag, X, User, Search } from "lucide-react";
import Navbar from "@/components/Navbar";

type ConversationStep = "greeting" | "gender" | "photo" | "bodyType" | "budget" | "recommendations";

interface Message {
  id: string;
  role: "user" | "ai";
  content: string;
}

interface UserProfile {
  gender?: "men" | "women";
  photo?: string;
  skinTone?: string;
  accessoryMetal?: string;
  colors?: string[];
  watchColors?: string[];
  ringColors?: string[];
  bodyType?: string;
  budget?: number;
}

const BODY_TYPES = [
  { id: "hourglass", label: "Hourglass", description: "Balanced curves" },
  { id: "pear", label: "Pear", description: "Wider hips, narrower shoulders" },
  { id: "apple", label: "Apple", description: "Wider shoulders, fuller midsection" },
  { id: "rectangle", label: "Rectangle", description: "Straight silhouette" },
  { id: "inverted-triangle", label: "Inverted Triangle", description: "Broader shoulders, narrower hips" },
];

export default function AIChatAssistant() {
  const [step, setStep] = useState<ConversationStep>("greeting");
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({});
  const [photoError, setPhotoError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const analyzePhotoMutation = trpc.aiStylist.analyzePhoto.useMutation();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    setMessages([
      {
        id: "1",
        role: "ai",
        content: "Welcome to Aura's AI Concierge. I will help you find the perfect wardrobe based on your unique profile. Shall we begin?",
      },
    ]);
  }, []);

  const appendMessage = (role: "user" | "ai", content: string) => {
    setMessages((prev) => [...prev, { id: String(prev.length + 1), role, content }]);
  };

  const handleStart = () => {
    appendMessage("user", "Yes, let's start.");
    appendMessage("ai", "Are you shopping for Men's or Women's collection today?");
    setStep("gender");
  };

  const handleGenderSelection = (gender: "men" | "women") => {
    setProfile((prev) => ({ ...prev, gender }));
    appendMessage("user", `I am shopping for ${gender === "men" ? "Men" : "Women"}.`);
    appendMessage(
      "ai",
      gender === "men"
        ? "Excellent. For men, I focus on your skin tone to curate the perfect color palette for your apparel and accessories. Please upload a clear photo of your skin or face."
        : "Perfect. Please upload a clear photo of your face or skin so I can analyze your undertones and style direction.",
    );
    setStep("photo");
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!validTypes.includes(file.type)) {
      setPhotoError("Please upload a high-quality JPG or PNG image.");
      return;
    }

    setPhotoError("");
    setLoading(true);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const result = await analyzePhotoMutation.mutateAsync({
        imageUrl: base64,
        gender: profile.gender || "women",
      });

      if (!result.success) {
        setPhotoError(result.error || "Analysis failed. Please try a clearer photo.");
        setLoading(false);
        return;
      }

      const analysis = result.analysis || {};
      const colors: string[] = analysis.colorRecommendations || [];
      const watchColors: string[] = analysis.watchColorRecommendations || [];
      const ringColors: string[] = analysis.ringColorRecommendations || [];

      setProfile((prev) => ({
        ...prev,
        photo: base64,
        skinTone: analysis.skinTone,
        accessoryMetal: analysis.accessoryMetal,
        colors,
        watchColors,
        ringColors,
      }));

      appendMessage("user", "Photo uploaded.");

      if (profile.gender === "men") {
        appendMessage(
          "ai",
          `Analysis complete.\n\nYour Skin Tone: ${analysis.skinTone}\nRecommended Palette: ${colors.join(", ")}\nAccessory Tones: ${watchColors.join(", ")}\n\nYou can now browse the collection with your personalized filters applied.`,
        );
        setStep("recommendations");
      } else {
        appendMessage("ai", "Wonderful. To ensure the perfect fit, please select your body silhouette.");
        setStep("bodyType");
      }
    } catch {
      setPhotoError("Service momentarily unavailable. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleBodyTypeSelection = (bodyType: string) => {
    setProfile((prev) => ({ ...prev, bodyType }));
    appendMessage("user", `My silhouette is ${BODY_TYPES.find((item) => item.id === bodyType)?.label}.`);
    appendMessage("ai", "Lastly, what is your preferred investment for this wardrobe? (Example: 500)");
    setStep("budget");
  };

  const handleBudgetInput = () => {
    const budget = Number.parseFloat(userInput.replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(budget) || budget <= 0) {
      alert("Please enter a valid numeric value.");
      return;
    }

    setProfile((prev) => ({ ...prev, budget }));
    appendMessage("user", `My budget is $${budget}.`);
    appendMessage(
      "ai",
      `Your profile is now complete.\n\nUndertone: ${profile.skinTone}\nSilhouette: ${BODY_TYPES.find((item) => item.id === profile.bodyType)?.label}\nInvestment: $${budget}\n\nI have curated a selection specifically for you.`,
    );
    setUserInput("");
    setStep("recommendations");
  };

  const recommendationLink = profile.gender === "men" ? "/men" : "/women";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />

      <main className="flex-1 container pt-32 pb-12 flex flex-col max-w-3xl">
        <div className="mb-12 text-center">
           <p className="small-caps text-accent mb-4">Aura Concierge</p>
           <h1 className="font-serif text-4xl">AI Stylist Assistant</h1>
        </div>

        {/* Chat Interface */}
        <div className="flex-1 flex flex-col bg-foreground/[0.02] border border-foreground/5 p-8 overflow-hidden">
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-8 pr-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] ${message.role === "user" ? "bg-foreground text-background p-4" : "p-4 border border-foreground/10 bg-background"}`}>
                  <p className="font-sans font-light text-sm leading-relaxed whitespace-pre-wrap">
                    {message.content}
                  </p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="mt-8 pt-8 border-t border-foreground/5">
            {step === "greeting" && (
              <button onClick={handleStart} className="btn-ghost w-full">Begin Consultation</button>
            )}

            {step === "gender" && (
              <div className="grid grid-cols-2 gap-4">
                <button onClick={() => handleGenderSelection("men")} className="btn-ghost">Men</button>
                <button onClick={() => handleGenderSelection("women")} className="btn-ghost">Women</button>
              </div>
            )}

            {step === "photo" && (
              <div className="space-y-4 text-center">
                {photoError && <p className="text-red-500 text-[10px] small-caps mb-4">{photoError}</p>}
                <label className="block">
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} disabled={loading} className="hidden" />
                  <div className="btn-ghost cursor-pointer">
                    {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Upload Portrait"}
                  </div>
                </label>
                <p className="text-[10px] text-foreground/30 small-caps">Privacy Guaranteed &mdash; Images are processed securely</p>
              </div>
            )}

            {step === "bodyType" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {BODY_TYPES.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => handleBodyTypeSelection(type.id)}
                    className="p-4 border border-foreground/10 hover:border-foreground/40 transition-all text-left"
                  >
                    <p className="small-caps mb-1">{type.label}</p>
                    <p className="text-[10px] text-foreground/40 leading-tight">{type.description}</p>
                  </button>
                ))}
              </div>
            )}

            {step === "budget" && (
              <div className="flex gap-4">
                <input
                  type="text"
                  placeholder="Enter Amount"
                  value={userInput}
                  onChange={(event) => setUserInput(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && handleBudgetInput()}
                  className="input-luxury flex-1 h-14 px-4"
                />
                <button onClick={handleBudgetInput} className="btn-ghost aspect-square w-14 p-0">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === "recommendations" && (
              <Link href={recommendationLink} className="btn-filled w-full flex items-center justify-center">
                Explore My Recommendations
              </Link>
            )}
          </div>
        </div>
      </main>

      <footer className="py-8 text-center border-t border-foreground/5">
         <p className="small-caps text-[10px] text-foreground/40">&copy; 2026 Aura Collective AI.</p>
      </footer>
    </div>
  );
}

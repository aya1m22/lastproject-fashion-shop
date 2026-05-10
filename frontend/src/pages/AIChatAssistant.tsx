import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { ChevronLeft, Loader2, Send, ShoppingBag } from "lucide-react";

type ConversationStep = "greeting" | "photo" | "bodyType" | "budget" | "recommendations";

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
        content:
          "Hi! I am your AI fashion assistant. Are you shopping for Men's or Women's clothing?",
      },
    ]);
  }, []);

  const appendMessage = (role: "user" | "ai", content: string) => {
    setMessages((prev) => [...prev, { id: String(prev.length + 1), role, content }]);
  };

  const handleGenderSelection = (gender: "men" | "women") => {
    setProfile((prev) => ({ ...prev, gender }));
    appendMessage("user", `I am shopping for ${gender === "men" ? "Men" : "Women"} clothing.`);
    appendMessage(
      "ai",
      gender === "men"
        ? "Great. For men, I only need a skin photo to recommend the best clothing colors plus watch and ring colors. Please upload a clear skin/face photo."
        : "Perfect. Please upload a clear face/skin photo so I can analyze your tone and style direction.",
    );
    setStep("photo");
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!validTypes.includes(file.type)) {
      setPhotoError("Please upload JPG, PNG, WebP, or GIF.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Maximum file size is 5MB.");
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
        setPhotoError(result.error || "Could not analyze photo.");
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

      appendMessage("user", "Photo uploaded successfully.");

      if (profile.gender === "men") {
        appendMessage(
          "ai",
          `Color analysis complete.\nSkin tone: ${analysis.skinTone}\nClothing colors: ${colors.join(", ")}\nWatch colors: ${watchColors.join(", ")}\nRing colors: ${ringColors.join(", ")}\nOpen Men's collection to see matching products.`,
        );
        setStep("recommendations");
      } else {
        appendMessage("ai", "Great. What is your body type? This helps refine your recommendations.");
        setStep("bodyType");
      }
    } catch {
      setPhotoError("Failed to analyze photo. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleBodyTypeSelection = (bodyType: string) => {
    setProfile((prev) => ({ ...prev, bodyType }));
    appendMessage("user", `My body type is ${BODY_TYPES.find((item) => item.id === bodyType)?.label}.`);
    appendMessage("ai", "Great. What is your budget? (example: 250)");
    setStep("budget");
  };

  const handleBudgetInput = () => {
    const budget = Number.parseFloat(userInput.replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(budget) || budget <= 0) {
      alert("Please enter a valid budget amount.");
      return;
    }

    setProfile((prev) => ({ ...prev, budget }));
    appendMessage("user", `My budget is $${budget}.`);
    appendMessage(
      "ai",
      `Profile saved.\nSkin tone: ${profile.skinTone}\nColors: ${(profile.colors || []).join(", ")}\nBody type: ${BODY_TYPES.find((item) => item.id === profile.bodyType)?.label}\nOpen the ${profile.gender === "men" ? "Men" : "Women"} section to shop recommended items.`,
    );
    setUserInput("");
    setStep("recommendations");
  };

  const recommendationLink = profile.gender === "men" ? "/men" : "/women";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <nav className="border-b border-slate-700 sticky top-0 bg-slate-900/95 backdrop-blur z-50">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="text-2xl font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-8 h-8" style={{ color: "#FFE66D" }} />
            StyleAI
          </Link>
          <Link href="/" className="flex items-center gap-2 text-gray-300 hover:text-white transition">
            <ChevronLeft className="w-4 h-4" />
            Back
          </Link>
        </div>
      </nav>

      <div className="container py-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-slate-800/50 backdrop-blur rounded-lg border border-slate-700 p-6 mb-6 h-96 overflow-y-auto">
            {messages.map((message) => (
              <div key={message.id} className={`mb-4 ${message.role === "user" ? "text-right" : "text-left"}`}>
                <div
                  className={`inline-block max-w-xs px-4 py-2 rounded-lg ${
                    message.role === "user" ? "bg-blue-600 text-white" : "bg-slate-700 text-gray-100"
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {step === "greeting" && (
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => handleGenderSelection("men")} className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition">
                Men
              </button>
              <button onClick={() => handleGenderSelection("women")} className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition">
                Women
              </button>
            </div>
          )}

          {step === "photo" && (
            <div className="space-y-4">
              {photoError && <div className="p-3 bg-red-500/20 text-red-300 rounded-lg text-sm">{photoError}</div>}
              <label className="block">
                <input type="file" accept="image/*" onChange={handlePhotoUpload} disabled={loading} className="hidden" />
                <div className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition cursor-pointer text-center">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Upload Skin Photo"}
                </div>
              </label>
            </div>
          )}

          {step === "bodyType" && (
            <div className="space-y-3">
              {BODY_TYPES.map((type) => (
                <button
                  key={type.id}
                  onClick={() => handleBodyTypeSelection(type.id)}
                  className="w-full px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition text-left"
                >
                  <p className="font-medium">{type.label}</p>
                  <p className="text-sm text-gray-300">{type.description}</p>
                </button>
              ))}
            </div>
          )}

          {step === "budget" && (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter budget (e.g. 300)"
                value={userInput}
                onChange={(event) => setUserInput(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && handleBudgetInput()}
                className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
              />
              <button onClick={handleBudgetInput} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition">
                <Send className="w-5 h-5" />
              </button>
            </div>
          )}

          {step === "recommendations" && (
            <div className="text-center">
              <Link href={recommendationLink} className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition">
                View Matching Products
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

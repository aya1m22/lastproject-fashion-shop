import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { ShoppingBag, Upload, Sparkles, ChevronLeft, Loader2 } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

export default function AIStylist() {
  const { isAuthenticated } = useAuth();
  const [imageUrl, setImageUrl] = useState("");
  const [gender, setGender] = useState<"men" | "women">("women");
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<any>(null);

  const analyzePhotoMutation = trpc.aiStylist.analyzePhoto.useMutation();
  const recommendedItems = recommendations?.recommendations?.flatMap((bundle: any) => bundle.items || []) || [];

  const handleAnalyze = async () => {
    if (!imageUrl) {
      alert("Please enter an image URL");
      return;
    }

    if (!isAuthenticated) {
      alert("Please log in to use the AI Stylist");
      return;
    }

    setIsLoading(true);
    try {
      const result = await analyzePhotoMutation.mutateAsync({ imageUrl, gender });
      setRecommendations(result);
    } catch (error) {
      console.error("Error analyzing photo:", error);
      alert("Failed to analyze photo. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-200 sticky top-0 bg-white z-50">
        <div className="container flex items-center justify-between h-16">
          <Link href="/">
            <a className="text-2xl font-bold text-black flex items-center gap-2">
              <ShoppingBag className="w-8 h-8 text-red-500" />
              StyleAI
            </a>
          </Link>
          <div className="flex items-center gap-8">
            <Link href="/men">
              <a className="text-gray-700 hover:text-black font-medium">Men</a>
            </Link>
            <Link href="/women">
              <a className="text-gray-700 hover:text-black font-medium">Women</a>
            </Link>
            <Link href="/cart">
              <a className="text-gray-700 hover:text-black font-medium">Cart</a>
            </Link>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="bg-gradient-to-r from-red-500 to-red-600 text-white py-12">
        <div className="container">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/">
              <a className="flex items-center gap-2 text-red-100 hover:text-white">
                <ChevronLeft className="w-4 h-4" />
                Back
              </a>
            </Link>
          </div>
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-8 h-8" />
            <h1 className="text-4xl font-bold">AI Stylist</h1>
          </div>
          <p className="text-red-100 text-lg">Upload a photo and let our AI find your perfect style</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-12">
        <div className="max-w-4xl mx-auto">
          {!recommendations ? (
            <div className="bg-gray-50 rounded-lg p-8 md:p-12">
              <h2 className="text-2xl font-bold text-black mb-6">How It Works</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                <div className="text-center">
                  <div className="w-12 h-12 bg-red-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold">1</div>
                  <h3 className="font-semibold text-black mb-2">Upload Photo</h3>
                  <p className="text-gray-600">Share a clear photo of yourself</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-red-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold">2</div>
                  <h3 className="font-semibold text-black mb-2">AI Analysis</h3>
                  <p className="text-gray-600">Our AI analyzes your style and body type</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-red-500 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold">3</div>
                  <h3 className="font-semibold text-black mb-2">Get Recommendations</h3>
                  <p className="text-gray-600">Receive personalized product suggestions</p>
                </div>
              </div>

              <div className="bg-white rounded-lg p-8 border-2 border-dashed border-gray-300">
                <div className="text-center mb-6">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-black mb-2">Upload Your Photo</h3>
                  <p className="text-gray-600 mb-6">Paste the URL of your photo below</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">Section</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as "men" | "women")}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <option value="women">Women</option>
                      <option value="men">Men</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">Image URL</label>
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://example.com/photo.jpg"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                    <p className="text-xs text-gray-500 mt-2">Use a clear photo of yourself for best results</p>
                  </div>

                  {imageUrl && (
                    <div className="mt-4">
                      <img
                        src={imageUrl}
                        alt="Preview"
                        className="w-full h-64 object-cover rounded-lg"
                        onError={() => alert("Failed to load image")}
                      />
                    </div>
                  )}

                  <button
                    onClick={handleAnalyze}
                    disabled={isLoading || !imageUrl}
                    className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        Analyze My Style
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-lg p-8 mb-8">
                <h2 className="text-2xl font-bold text-black mb-6">Your Style Profile</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-lg p-4">
                    <h3 className="font-semibold text-black mb-2">Skin Tone</h3>
                    <p className="text-gray-700 capitalize">{recommendations.analysis.skinTone}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4">
                    <h3 className="font-semibold text-black mb-2">Body Shape</h3>
                    <p className="text-gray-700 capitalize">{recommendations.analysis.bodyShape}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4">
                    <h3 className="font-semibold text-black mb-2">Style Preference</h3>
                    <p className="text-gray-700 capitalize">{recommendations.analysis.stylePreference}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4">
                    <h3 className="font-semibold text-black mb-2">Recommended Colors</h3>
                    <div className="flex flex-wrap gap-2">
                      {recommendations.analysis.colorRecommendations?.map((color: string, idx: number) => (
                        <span key={idx} className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm">
                          {color}
                        </span>
                      ))}
                    </div>
                  </div>
                  {recommendations.analysis.watchColorRecommendations?.length > 0 && (
                    <div className="bg-white rounded-lg p-4">
                      <h3 className="font-semibold text-black mb-2">Watch Colors</h3>
                      <div className="flex flex-wrap gap-2">
                        {recommendations.analysis.watchColorRecommendations?.map((color: string, idx: number) => (
                          <span key={idx} className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm">
                            {color}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {recommendations.analysis.ringColorRecommendations?.length > 0 && (
                    <div className="bg-white rounded-lg p-4">
                      <h3 className="font-semibold text-black mb-2">Ring Colors</h3>
                      <div className="flex flex-wrap gap-2">
                        {recommendations.analysis.ringColorRecommendations?.map((color: string, idx: number) => (
                          <span key={idx} className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm">
                            {color}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-black mb-6">Recommended Products</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recommendedItems.map((product: any, idx: number) => (
                    <Link key={product.id} href={`/product/${product.id}`}>
                      <a className="product-card group">
                        <div className="w-full h-64 bg-gray-200 overflow-hidden">
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <div className="p-4">
                          <h4 className="font-semibold text-black mb-2">{product.name}</h4>
                          <p className="text-gray-600 text-sm mb-4">{product.description?.substring(0, 50)}...</p>
                          <div className="flex items-center justify-between">
                            <span className="text-lg font-bold text-black">${product.price}</span>
                            <span className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded">
                              Perfect Match
                            </span>
                          </div>
                        </div>
                      </a>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="text-center mt-8">
                <button
                  onClick={() => {
                    setRecommendations(null);
                    setImageUrl("");
                  }}
                  className="btn-secondary"
                >
                  Try Another Photo
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

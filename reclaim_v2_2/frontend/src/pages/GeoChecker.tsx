import React, { useState } from "react";
import { api } from "../utils/api";

interface Competitor {
  name: string;
  score: number;
  grade: string;
  notes: string;
}

interface Task {
  title: string;
  description: string;
  impact: "High" | "Medium" | "Low";
  category: string;
}

interface GeoResult {
  overall_score: number;
  grade: string;
  ai_visibility_score: number;
  review_profile_score: number;
  digital_presence_score: number;
  content_authority_score: number;
  citation_coverage_score: number;
  competitors: Competitor[];
  tasks: Task[];
  store_location: string;
}

const CATEGORIES = [
  { key: "ai_visibility_score", label: "AI Visibility", max: 30, color: "#6366F1" },
  { key: "review_profile_score", label: "Review Profile", max: 25, color: "#0EA5E9" },
  { key: "digital_presence_score", label: "Digital Presence", max: 20, color: "#10B981" },
  { key: "content_authority_score", label: "Content Authority", max: 15, color: "#F59E0B" },
  { key: "citation_coverage_score", label: "Citation Coverage", max: 10, color: "#EF4444" },
];

const GRADE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  A: { bg: "#ECFDF5", text: "#065F46", border: "#10B981" },
  B: { bg: "#EFF6FF", text: "#1E3A8A", border: "#3B82F6" },
  C: { bg: "#FFFBEB", text: "#92400E", border: "#F59E0B" },
  D: { bg: "#FFF7ED", text: "#9A3412", border: "#F97316" },
  F: { bg: "#FEF2F2", text: "#991B1B", border: "#EF4444" },
};

const IMPACT_BADGE: Record<string, string> = {
  High: "bg-red-100 text-red-700",
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-slate-100 text-slate-600",
};

export default function GeoChecker() {
  const [form, setForm] = useState({
    store_name: "",
    city: "",
    store_website: "",
    store_phone: "",
    google_reviews_url: "",
  });
  const [result, setResult] = useState<GeoResult | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.store_name.trim() || !form.city.trim()) {
      setError("Store name and city are required.");
      return;
    }
    setError("");
    setRunning(true);
    setResult(null);
    try {
      const data = await api.publicGeoAnalyze({
        store_name: form.store_name.trim(),
        city: form.city.trim(),
        store_website: form.store_website.trim() || undefined,
        store_phone: form.store_phone.trim() || undefined,
        google_reviews_url: form.google_reviews_url.trim() || undefined,
      });
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Analysis failed. Please try again.");
    } finally {
      setRunning(false);
    }
  };

  const gradeStyle = result ? (GRADE_COLORS[result.grade] ?? GRADE_COLORS["F"]) : GRADE_COLORS["F"];

  return (
    <div className="min-h-screen" style={{ background: "#F8FAFC" }}>
      {/* Header */}
      <div style={{ background: "#0B1120" }} className="py-8 px-4 text-center">
        <h1 className="text-3xl font-black tracking-widest text-white mb-1">
          GEO<span style={{ color: "#0EA5E9" }}>.</span>CHECK
        </h1>
        <p className="text-slate-400 text-sm">
          Find out how visible your furniture store is in AI-generated answers
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Form */}
        {!result && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <h2 className="text-xl font-bold text-slate-800 mb-1">Analyze your store</h2>
            <p className="text-slate-500 text-sm mb-6">
              See how you rank when customers ask ChatGPT, Claude, or Perplexity for furniture recommendations — and get a personalized action plan.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Store Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    name="store_name"
                    value={form.store_name}
                    onChange={handleChange}
                    placeholder="e.g. Modern Living Furniture"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    City / Region <span className="text-red-400">*</span>
                  </label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="e.g. Austin, TX"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Website URL <span className="text-slate-400 font-normal">(optional — improves accuracy)</span>
                </label>
                <input
                  name="store_website"
                  value={form.store_website}
                  onChange={handleChange}
                  placeholder="https://yourstore.com"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Phone <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <input
                    name="store_phone"
                    value={form.store_phone}
                    onChange={handleChange}
                    placeholder="(512) 555-0100"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Google Reviews URL <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <input
                    name="google_reviews_url"
                    value={form.google_reviews_url}
                    onChange={handleChange}
                    placeholder="https://maps.google.com/..."
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
              </div>

              {error && <p className="text-sm text-red-500">{error}</p>}

              <button
                type="submit"
                disabled={running}
                className="w-full py-3 rounded-xl text-white font-bold text-sm transition-opacity disabled:opacity-60"
                style={{ background: "#0EA5E9" }}
              >
                {running ? "Analyzing… (15–30 seconds)" : "Analyze My Store →"}
              </button>
            </form>
          </div>
        )}

        {/* Loading */}
        {running && (
          <div className="mt-8 bg-white rounded-2xl shadow-sm border border-slate-100 p-12 text-center">
            <div className="text-5xl mb-4 animate-pulse">🤖</div>
            <h2 className="text-lg font-semibold text-slate-700 mb-2">Analyzing your GEO presence…</h2>
            <p className="text-slate-500 text-sm">
              Scraping your website, evaluating your online footprint, and comparing with local competitors.
            </p>
          </div>
        )}

        {/* Results */}
        {result && !running && (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  GEO Report for <span style={{ color: "#0EA5E9" }}>{form.store_name}</span>
                </h2>
                <p className="text-slate-500 text-sm">{result.store_location}</p>
              </div>
              <button
                onClick={() => setResult(null)}
                className="text-sm px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
              >
                ← New Analysis
              </button>
            </div>

            {/* Grade + Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-5">
              <div
                className="rounded-2xl border-2 p-6 flex flex-col items-center justify-center text-center"
                style={{ background: gradeStyle.bg, borderColor: gradeStyle.border }}
              >
                <div className="text-7xl font-black leading-none mb-2" style={{ color: gradeStyle.border }}>
                  {result.grade}
                </div>
                <div className="text-3xl font-bold mb-0.5" style={{ color: gradeStyle.text }}>
                  {result.overall_score}
                  <span className="text-base font-normal text-slate-400">/100</span>
                </div>
                <div className="text-xs font-medium mt-1" style={{ color: gradeStyle.text }}>
                  GEO Score
                </div>
              </div>

              <div className="sm:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="text-sm font-semibold text-slate-700 mb-4">Score Breakdown</h3>
                <div className="space-y-3">
                  {CATEGORIES.map(({ key, label, max, color }) => {
                    const score = (result as any)[key] as number;
                    const pct = Math.round((score / max) * 100);
                    return (
                      <div key={key}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-slate-600">{label}</span>
                          <span className="text-xs font-semibold text-slate-600">
                            {score}<span className="font-normal text-slate-400">/{max}</span>
                          </span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, background: color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Competitors */}
            {result.competitors.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-5">
                <h3 className="text-sm font-semibold text-slate-700 mb-4">Competitor Comparison</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100">
                        <th className="text-left font-medium text-slate-400 pb-2 pr-4 text-xs">Store</th>
                        <th className="text-center font-medium text-slate-400 pb-2 pr-4 text-xs w-16">Grade</th>
                        <th className="text-center font-medium text-slate-400 pb-2 pr-4 text-xs w-16">Score</th>
                        <th className="text-left font-medium text-slate-400 pb-2 text-xs">Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-50 bg-blue-50/40">
                        <td className="py-2.5 pr-4 font-semibold text-slate-800 text-sm">★ {form.store_name}</td>
                        <td className="py-2.5 pr-4 text-center"><GradeChip grade={result.grade} /></td>
                        <td className="py-2.5 pr-4 text-center font-semibold text-slate-700">{result.overall_score}</td>
                        <td className="py-2.5 text-slate-400 text-xs">Your current GEO score</td>
                      </tr>
                      {result.competitors.map((c, i) => (
                        <tr key={i} className="border-b border-slate-50">
                          <td className="py-2.5 pr-4 font-medium text-slate-700 text-sm">{c.name}</td>
                          <td className="py-2.5 pr-4 text-center"><GradeChip grade={c.grade} /></td>
                          <td className="py-2.5 pr-4 text-center font-semibold text-slate-700">{c.score}</td>
                          <td className="py-2.5 text-slate-500 text-xs">{c.notes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tasks */}
            {result.tasks.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="text-sm font-semibold text-slate-700 mb-1">Your Improvement Plan</h3>
                <p className="text-xs text-slate-400 mb-4">Complete these tasks to raise your GEO score</p>
                <div className="space-y-3">
                  {result.tasks.map((task, i) => (
                    <div key={i} className="flex gap-3 p-4 rounded-xl border border-slate-100 hover:bg-slate-50/50 transition-colors">
                      <span className="text-slate-300 font-bold text-base leading-none mt-0.5 select-none shrink-0">
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-semibold text-slate-800 text-sm">{task.title}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${IMPACT_BADGE[task.impact] ?? IMPACT_BADGE["Low"]}`}>
                            {task.impact} Impact
                          </span>
                          <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                            {task.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">{task.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div className="text-center py-8 text-xs text-slate-400">
        Powered by <span className="font-semibold text-slate-500">Reclaim</span>
      </div>
    </div>
  );
}

function GradeChip({ grade }: { grade: string }) {
  const style = GRADE_COLORS[grade] ?? GRADE_COLORS["F"];
  return (
    <span
      className="inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold"
      style={{ background: style.bg, color: style.border, border: `1.5px solid ${style.border}` }}
    >
      {grade}
    </span>
  );
}

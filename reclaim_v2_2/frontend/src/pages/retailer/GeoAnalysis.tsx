import React, { useEffect, useState } from "react";
import { api } from "../../utils/api";
import toast from "react-hot-toast";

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

interface GeoReport {
  id: number;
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
  created_at: string;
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

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

export default function GeoAnalysis() {
  const [report, setReport] = useState<GeoReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [city, setCity] = useState("");

  useEffect(() => {
    api.getGeoReport()
      .then((data) => {
        if (data) {
          setReport(data);
          setCity(data.store_location || "");
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAnalyze = async () => {
    if (!city.trim()) {
      toast.error("Please enter your city or region first.");
      return;
    }
    setRunning(true);
    try {
      const data = await api.runGeoAnalysis({ city: city.trim() });
      setReport(data);
      toast.success("GEO analysis complete!");
    } catch (err: any) {
      toast.error(err.message || "Analysis failed. Please try again.");
    } finally {
      setRunning(false);
    }
  };

  const gradeStyle = report ? GRADE_COLORS[report.grade] ?? GRADE_COLORS["F"] : GRADE_COLORS["F"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">GEO Score</h1>
          <p className="text-slate-500 text-sm mt-1">
            How visible is your store in AI-generated answers (ChatGPT, Claude, Perplexity)?
          </p>
          {report && (
            <p className="text-xs text-slate-400 mt-0.5">
              Last analyzed {timeAgo(report.created_at)} &middot; {report.store_location}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
            placeholder="City or region (e.g. Austin, TX)"
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 w-56"
            style={{ "--tw-ring-color": "#0EA5E9" } as React.CSSProperties}
          />
          <button
            onClick={handleAnalyze}
            disabled={running}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-opacity disabled:opacity-60"
            style={{ background: "#0EA5E9" }}
          >
            {running ? "Analyzing…" : report ? "Re-analyze" : "Run Analysis"}
          </button>
        </div>
      </div>

      {loading && (
        <div className="text-center py-20 text-slate-400">Loading…</div>
      )}

      {!loading && !report && !running && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-12 text-center">
          <div className="text-5xl mb-4">🔍</div>
          <h2 className="text-lg font-semibold text-slate-700 mb-2">No GEO report yet</h2>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            Enter your city above and click <strong>Run Analysis</strong> to see how your store
            ranks in AI-generated search results and get a personalized improvement plan.
          </p>
        </div>
      )}

      {running && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-12 text-center">
          <div className="text-5xl mb-4 animate-pulse">🤖</div>
          <h2 className="text-lg font-semibold text-slate-700 mb-2">Analyzing your GEO presence…</h2>
          <p className="text-slate-500 text-sm">
            Scraping your website, reviewing your online footprint, and comparing with local competitors.
            This takes 15–30 seconds.
          </p>
        </div>
      )}

      {report && !running && (
        <>
          {/* Score + Category Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Overall Grade */}
            <div
              className="rounded-xl border-2 p-6 flex flex-col items-center justify-center text-center"
              style={{ background: gradeStyle.bg, borderColor: gradeStyle.border }}
            >
              <div
                className="text-7xl font-black leading-none mb-2"
                style={{ color: gradeStyle.border }}
              >
                {report.grade}
              </div>
              <div className="text-4xl font-bold mb-1" style={{ color: gradeStyle.text }}>
                {report.overall_score}
                <span className="text-lg font-normal text-slate-400">/100</span>
              </div>
              <div className="text-sm font-medium mt-1" style={{ color: gradeStyle.text }}>
                Overall GEO Score
              </div>
              <div className="text-xs mt-2 text-slate-400">
                A ≥ 90 &middot; B ≥ 80 &middot; C ≥ 70 &middot; D ≥ 60
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-slate-100 shadow-sm p-6">
              <h2 className="text-base font-semibold text-slate-800 mb-5">Score Breakdown</h2>
              <div className="space-y-4">
                {CATEGORIES.map(({ key, label, max, color }) => {
                  const score = (report as any)[key] as number;
                  const pct = Math.round((score / max) * 100);
                  return (
                    <div key={key}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-slate-700">{label}</span>
                        <span className="text-sm font-semibold text-slate-600">
                          {score}
                          <span className="font-normal text-slate-400">/{max}</span>
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, background: color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Competitor Comparison */}
          {report.competitors.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6 mb-6">
              <h2 className="text-base font-semibold text-slate-800 mb-4">Competitor Comparison</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="text-left font-medium text-slate-500 pb-3 pr-4">Store</th>
                      <th className="text-center font-medium text-slate-500 pb-3 pr-4 w-20">Grade</th>
                      <th className="text-center font-medium text-slate-500 pb-3 pr-4 w-24">Score</th>
                      <th className="text-left font-medium text-slate-500 pb-3">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Current store row */}
                    <tr className="border-b border-slate-50 bg-blue-50/50">
                      <td className="py-3 pr-4 font-semibold text-slate-800">
                        ★ Your Store
                      </td>
                      <td className="py-3 pr-4 text-center">
                        <GradeChip grade={report.grade} />
                      </td>
                      <td className="py-3 pr-4 text-center font-semibold text-slate-700">
                        {report.overall_score}
                      </td>
                      <td className="py-3 text-slate-500 text-xs">Current GEO score</td>
                    </tr>
                    {report.competitors.map((c, i) => (
                      <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/50">
                        <td className="py-3 pr-4 font-medium text-slate-700">{c.name}</td>
                        <td className="py-3 pr-4 text-center">
                          <GradeChip grade={c.grade} />
                        </td>
                        <td className="py-3 pr-4 text-center font-semibold text-slate-700">
                          {c.score}
                        </td>
                        <td className="py-3 text-slate-500 text-xs">{c.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Improvement Tasks */}
          {report.tasks.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
              <h2 className="text-base font-semibold text-slate-800 mb-1">
                Improvement Tasks
              </h2>
              <p className="text-xs text-slate-400 mb-5">
                Sorted by impact — complete these to raise your GEO score
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.tasks.map((task, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-slate-100 p-4 hover:shadow-sm transition-shadow"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-slate-300 font-bold text-lg leading-none mt-0.5 select-none">
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-semibold text-slate-800 text-sm">{task.title}</span>
                        </div>
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${IMPACT_BADGE[task.impact] ?? IMPACT_BADGE["Low"]}`}
                          >
                            {task.impact} Impact
                          </span>
                          <span className="text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">
                            {task.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">{task.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function GradeChip({ grade }: { grade: string }) {
  const style = GRADE_COLORS[grade] ?? GRADE_COLORS["F"];
  return (
    <span
      className="inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold"
      style={{ background: style.bg, color: style.border, border: `1.5px solid ${style.border}` }}
    >
      {grade}
    </span>
  );
}

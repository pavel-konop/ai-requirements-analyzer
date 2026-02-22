'use client';
import { useState } from 'react';

const SAMPLE_BRIEF = `We need a platform where restaurants can upload their menu and customers can chat with an AI assistant to get recommendations, place orders, and track delivery. We want to launch fast with a small budget. Target market is small-to-medium restaurants in the US.`;

interface Analysis {
  projectName: string;
  summary: string;
  mvpScope: { in: string[]; out: string[] };
  userStories: { role: string; action: string; benefit: string }[];
  techStack: { frontend: string; backend: string; ai: string; database: string; hosting: string };
  architecture: { layer: string; component: string; description: string }[];
  sprints: { sprint: number; name: string; goals: string[]; deliverable: string }[];
  estimation: { timeline: string; teamSize: string; roles: string[]; budgetRange: string };
  risks: { risk: string; impact: string; mitigation: string }[];
  aiOpportunities: string[];
}

const impactColor = (impact: string) => {
  if (impact === 'High') return 'bg-red-900 text-red-300 border-red-700';
  if (impact === 'Medium') return 'bg-yellow-900 text-yellow-300 border-yellow-700';
  return 'bg-green-900 text-green-300 border-green-700';
};

export default function Home() {
  const [brief, setBrief] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Analysis | null>(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const handleAnalyze = async () => {
    if (!brief.trim()) { setError('Please enter a project brief'); return; }
    setLoading(true); setError(''); setData(null);
    try {
      const res = await fetch('/api/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ brief }) });
      setData(await res.json());
      setActiveTab('overview');
    } catch { setError('Something went wrong. Please try again.'); }
    setLoading(false);
  };

  const tabs = ['overview', 'scope', 'stories', 'tech', 'sprints', 'risks'];

  return (
    <main className="min-h-screen bg-gray-950 text-white font-sans">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-bold text-white">🧠 AI Requirements Analyzer</h1>
          <p className="text-gray-400 text-sm mt-1">Powered by Claude AI · Paste a client brief → Get full MVP analysis in seconds</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Input */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-8">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-gray-300">Client Project Brief</label>
            <button onClick={() => setBrief(SAMPLE_BRIEF)} className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
              Load sample brief →
            </button>
          </div>
          <textarea
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={6}
            placeholder="Paste your client's project description here. The more detail, the better the analysis..."
            value={brief}
            onChange={e => setBrief(e.target.value)}
          />
          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          <div className="flex items-center justify-between mt-4">
            <span className="text-xs text-gray-500">{brief.length} characters</span>
            <button onClick={handleAnalyze} disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-colors">
              {loading ? '🔍 Analyzing...' : '🔍 Analyze Brief'}
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-20">
            <div className="text-5xl mb-4 animate-bounce">🧠</div>
            <p className="text-gray-400">Claude is analyzing your brief and generating MVP plan...</p>
          </div>
        )}

        {/* Results */}
        {data && !loading && (
          <div>
            {/* Project Header */}
            <div className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl p-6 mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">{data.projectName}</h2>
              <p className="text-blue-100 text-sm">{data.summary}</p>
              <div className="flex gap-4 mt-4 flex-wrap">
                <span className="bg-white bg-opacity-20 text-white text-xs px-3 py-1 rounded-full">⏱ {data.estimation.timeline}</span>
                <span className="bg-white bg-opacity-20 text-white text-xs px-3 py-1 rounded-full">👥 {data.estimation.teamSize}</span>
                <span className="bg-white bg-opacity-20 text-white text-xs px-3 py-1 rounded-full">💰 {data.estimation.budgetRange}</span>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 flex-wrap">
              {tabs.map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${activeTab === tab ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                  <h3 className="font-semibold text-white mb-4">🤖 AI Opportunities</h3>
                  <ul className="space-y-2">
                    {data.aiOpportunities.map((opp, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                        <span className="text-blue-400 mt-0.5">✦</span>{opp}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                  <h3 className="font-semibold text-white mb-4">👥 Team & Roles</h3>
                  <ul className="space-y-2">
                    {data.estimation.roles.map((role, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-gray-300">
                        <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></span>{role}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 md:col-span-2">
                  <h3 className="font-semibold text-white mb-4">🏗 Architecture</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {data.architecture.map((a, i) => (
                      <div key={i} className="bg-gray-800 rounded-xl p-3">
                        <div className="text-xs text-blue-400 uppercase tracking-wider mb-1">{a.layer}</div>
                        <div className="text-sm font-medium text-white mb-1">{a.component}</div>
                        <div className="text-xs text-gray-400">{a.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'scope' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                  <h3 className="font-semibold text-green-400 mb-4">✅ In Scope (MVP)</h3>
                  <ul className="space-y-2">
                    {data.mvpScope.in.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                        <span className="text-green-400 mt-0.5">+</span>{item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                  <h3 className="font-semibold text-red-400 mb-4">❌ Out of Scope</h3>
                  <ul className="space-y-2">
                    {data.mvpScope.out.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                        <span className="text-red-400 mt-0.5">−</span>{item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'stories' && (
              <div className="space-y-4">
                {data.userStories.map((story, i) => (
                  <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="bg-blue-900 text-blue-300 text-xs px-2 py-0.5 rounded-full border border-blue-700">As a {story.role}</span>
                    </div>
                    <p className="text-white text-sm mb-1">I want to <strong>{story.action}</strong></p>
                    <p className="text-gray-400 text-sm">So that {story.benefit}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'tech' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(data.techStack).map(([key, value]) => (
                  <div key={key} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                    <div className="text-xs text-blue-400 uppercase tracking-wider mb-2">{key}</div>
                    <p className="text-white text-sm">{value}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'sprints' && (
              <div className="space-y-4">
                {data.sprints.map((sprint, i) => (
                  <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="bg-blue-600 text-white text-xs font-bold px-2.5 py-1 rounded-lg">Sprint {sprint.sprint}</span>
                      <h4 className="font-semibold text-white">{sprint.name}</h4>
                    </div>
                    <ul className="space-y-1 mb-3">
                      {sprint.goals.map((goal, j) => (
                        <li key={j} className="text-sm text-gray-300 flex items-start gap-2">
                          <span className="text-blue-400 mt-0.5">→</span>{goal}
                        </li>
                      ))}
                    </ul>
                    <div className="bg-gray-800 rounded-lg px-3 py-2 text-xs text-green-400">
                      🚀 Deliverable: {sprint.deliverable}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'risks' && (
              <div className="space-y-4">
                {data.risks.map((risk, i) => (
                  <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <p className="text-white text-sm font-medium">{risk.risk}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full border flex-shrink-0 ${impactColor(risk.impact)}`}>{risk.impact}</span>
                    </div>
                    <p className="text-gray-400 text-sm">🛡 {risk.mitigation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

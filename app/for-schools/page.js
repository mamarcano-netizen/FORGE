'use client'
import { useState } from 'react'
import { ChevronRight, Zap, Users, BookOpen, Trophy, Check, ArrowRight } from 'lucide-react'

const FEATURES = [
  {
    icon: Zap,
    title: 'AI Tutor Built In',
    desc: 'Every student gets instant feedback from an AI coding tutor — not a forum, not a YouTube video, a real response to their exact code.'
  },
  {
    icon: BookOpen,
    title: '5 Learning Tracks',
    desc: 'Python, AI & Machine Learning, Web Dev, Data Science, and Robotics. Every track goes from zero to capstone project.'
  },
  {
    icon: Users,
    title: 'Built for Teenagers',
    desc: 'Short lessons, real projects, game mechanics. Designed to hold the attention span of a 14-year-old who has never written a line of code.'
  },
  {
    icon: Trophy,
    title: 'Real Credentials',
    desc: 'Students earn certificates when they complete a full track. Something they can actually put on a college application or resume.'
  },
]

const TRACKS = [
  { name: 'Python', color: 'text-emerald-400', lessons: 13 },
  { name: 'AI & Machine Learning', color: 'text-violet-400', lessons: 8 },
  { name: 'Web Development', color: 'text-sky-400', lessons: 9 },
  { name: 'Data Science', color: 'text-amber-400', lessons: 9 },
  { name: 'Robotics', color: 'text-rose-400', lessons: 8 },
]

export default function ForSchoolsPage() {
  const [submitted, setSubmitted] = useState(false)
  const [email, setEmail] = useState('')
  const [school, setSchool] = useState('')
  const [role, setRole] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitted(true)
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; font-family: 'Space Grotesk', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        .grid-bg { background-image: linear-gradient(rgba(52,211,153,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,0.03) 1px, transparent 1px); background-size: 40px 40px; }
      `}</style>

      {/* Header */}
      <header className="border-b border-neutral-900 px-6 py-4 flex items-center justify-between max-w-5xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-emerald-400 text-xl font-bold font-mono">⬡ FORGE</span>
          <span className="text-neutral-600 font-mono text-sm">for Schools</span>
        </div>
        <a href="/" className="font-mono text-xs text-neutral-400 hover:text-emerald-400 flex items-center gap-1 transition-colors">
          Open App <ArrowRight size={12} />
        </a>
      </header>

      {/* Hero */}
      <section className="grid-bg px-6 py-20 text-center max-w-3xl mx-auto">
        <div className="inline-block font-mono text-xs text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-3 py-1 mb-6">
          AI-Powered Coding Education
        </div>
        <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
          Your students will actually{' '}
          <span className="text-emerald-400">want to code.</span>
        </h1>
        <p className="text-neutral-400 text-lg max-w-xl mx-auto mb-8 leading-relaxed">
          FORGE pairs every student with an AI tutor that gives instant feedback on their exact code. Five tracks. Real projects. Built to hold the attention span of a teenager.
        </p>
        <a
          href="#waitlist"
          className="inline-flex items-center gap-2 bg-emerald-400 text-neutral-950 font-bold px-8 py-4 rounded-xl hover:bg-emerald-300 transition-colors text-lg"
        >
          Get Early Access <ChevronRight size={20} />
        </a>
      </section>

      {/* Features */}
      <section className="px-6 py-16 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-10">Built different from day one</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-3">
              <f.icon size={24} className="text-emerald-400" />
              <h3 className="font-bold text-lg">{f.title}</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tracks */}
      <section className="px-6 py-16 bg-neutral-900/50 border-y border-neutral-800">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-2">Five Complete Learning Tracks</h2>
          <p className="text-neutral-500 text-center font-mono text-sm mb-8">Each track ends with a real capstone project</p>
          <div className="space-y-3">
            {TRACKS.map((t) => (
              <div key={t.name} className="flex items-center justify-between bg-neutral-950 border border-neutral-800 rounded-xl px-5 py-4">
                <span className={`font-bold ${t.color}`}>{t.name}</span>
                <span className="font-mono text-xs text-neutral-500">{t.lessons} lessons + capstone</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-16 max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-10">How a lesson works</h2>
        <div className="space-y-4">
          {[
            { n: '1', title: 'Student picks a lesson', desc: 'Short, focused, no setup required. Works on any school Chromebook or device with a browser.' },
            { n: '2', title: 'They read, see an example, hear an analogy', desc: '4 learning modes — Explain, Example, Analogy, Quiz. Every concept explained 4 different ways.' },
            { n: '3', title: 'They write their own code', desc: 'A Monaco editor (same as VS Code) right in the browser. Code runs instantly using a cloud runner.' },
            { n: '4', title: 'AI grades it and gives feedback', desc: 'Not just "correct/incorrect." The AI tutor explains what went wrong and how to fix it, in plain English.' },
          ].map((step) => (
            <div key={step.n} className="flex gap-4 p-4 bg-neutral-900 border border-neutral-800 rounded-xl">
              <div className="w-8 h-8 bg-emerald-400/10 border border-emerald-400/30 rounded-full flex items-center justify-center shrink-0">
                <span className="font-mono text-xs text-emerald-400 font-bold">{step.n}</span>
              </div>
              <div>
                <p className="font-bold text-neutral-100 mb-1">{step.title}</p>
                <p className="text-neutral-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Waitlist */}
      <section id="waitlist" className="px-6 py-20 max-w-xl mx-auto">
        <div className="bg-neutral-900 border border-emerald-400/20 rounded-2xl p-8">
          <h2 className="text-2xl font-bold mb-2 text-center">Join the School Waitlist</h2>
          <p className="text-neutral-500 text-sm text-center mb-6">We're onboarding schools for the 2025–2026 school year.</p>

          {submitted ? (
            <div className="text-center space-y-3 py-4">
              <div className="w-12 h-12 bg-emerald-400/10 border border-emerald-400/30 rounded-full flex items-center justify-center mx-auto">
                <Check size={24} className="text-emerald-400" />
              </div>
              <p className="font-bold text-neutral-100">You're on the list!</p>
              <p className="text-neutral-500 text-sm">We'll be in touch before the school year starts.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="font-mono text-xs text-neutral-500 uppercase tracking-wider block mb-1">Your email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="teacher@school.edu"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-3 text-neutral-100 font-mono text-sm focus:outline-none focus:border-emerald-400 transition-colors"
                />
              </div>
              <div>
                <label className="font-mono text-xs text-neutral-500 uppercase tracking-wider block mb-1">School name</label>
                <input
                  type="text"
                  value={school}
                  onChange={e => setSchool(e.target.value)}
                  placeholder="Lincoln High School"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-3 text-neutral-100 font-mono text-sm focus:outline-none focus:border-emerald-400 transition-colors"
                />
              </div>
              <div>
                <label className="font-mono text-xs text-neutral-500 uppercase tracking-wider block mb-1">Your role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-3 text-neutral-100 font-mono text-sm focus:outline-none focus:border-emerald-400 transition-colors"
                >
                  <option value="">Select one</option>
                  <option value="teacher">Teacher / Instructor</option>
                  <option value="admin">School Administrator</option>
                  <option value="district">District Coordinator</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-emerald-400 text-neutral-950 font-bold py-3 rounded-xl hover:bg-emerald-300 transition-colors font-mono text-sm mt-2"
              >
                Request Early Access →
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-900 px-6 py-8 text-center">
        <p className="font-mono text-xs text-neutral-600">
          © 2025 FORGE · AI-powered coding education ·{' '}
          <a href="/" className="text-emerald-400 hover:underline">Open the app</a>
        </p>
      </footer>
    </div>
  )
}

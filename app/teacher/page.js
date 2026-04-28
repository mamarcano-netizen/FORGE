'use client'
import { useState } from 'react'
import { Check, ArrowLeft, BookOpen, BarChart2, MessageSquare, Download } from 'lucide-react'

const TEACHER_FEATURES = [
  {
    icon: BarChart2,
    title: 'Class Dashboard',
    desc: 'See every student\'s progress, XP, streak, and current lesson at a glance. Coming in v2.'
  },
  {
    icon: MessageSquare,
    title: 'Custom Assignments',
    desc: 'Assign specific lessons to your class and set due dates. Students see it in their dashboard.'
  },
  {
    icon: BookOpen,
    title: 'Curriculum Alignment',
    desc: 'FORGE tracks align with CSTA K-12 CS Standards and AP CS Principles.'
  },
  {
    icon: Download,
    title: 'Export Reports',
    desc: 'Download class performance reports as CSV or PDF for gradebooks and parent conferences.'
  },
]

export default function TeacherPage() {
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', school: '', students: '', subject: '' })

  const update = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.email.trim() || !form.name.trim()) return
    setSubmitted(true)
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; font-family: 'Space Grotesk', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
      `}</style>

      <div className="max-w-2xl mx-auto px-6 py-8">
        <a href="/" className="inline-flex items-center gap-1 text-neutral-500 hover:text-emerald-400 font-mono text-sm mb-8 transition-colors">
          <ArrowLeft size={14} /> Back to FORGE
        </a>

        <div className="mb-8">
          <div className="inline-block font-mono text-xs text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-3 py-1 mb-4">
            For Educators
          </div>
          <h1 className="text-4xl font-bold mb-3">
            Bring FORGE to<br /><span className="text-emerald-400">your classroom.</span>
          </h1>
          <p className="text-neutral-400 leading-relaxed">
            Teacher tools are in active development. Join the waitlist and you'll be among the first to get early access — plus your feedback directly shapes what we build.
          </p>
        </div>

        {/* Coming soon features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
          {TEACHER_FEATURES.map((f) => (
            <div key={f.title} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-2">
              <f.icon size={18} className="text-emerald-400" />
              <p className="font-bold text-sm">{f.title}</p>
              <p className="text-neutral-500 text-xs leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
          <h2 className="font-bold text-xl mb-1">Teacher Waitlist</h2>
          <p className="text-neutral-500 text-sm mb-6">Fill this out and we'll reach out before the next school year.</p>

          {submitted ? (
            <div className="text-center py-8 space-y-3">
              <div className="w-14 h-14 bg-emerald-400/10 border border-emerald-400/30 rounded-full flex items-center justify-center mx-auto">
                <Check size={28} className="text-emerald-400" />
              </div>
              <p className="font-bold text-lg">You're on the list, {form.name.split(' ')[0]}!</p>
              <p className="text-neutral-500 text-sm">We'll email you at {form.email} when teacher tools are ready.</p>
              <a href="/" className="inline-block mt-4 font-mono text-sm text-emerald-400 hover:underline">
                Go explore FORGE now →
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-mono text-xs text-neutral-500 uppercase tracking-wider block mb-1">Your name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={update('name')}
                    placeholder="Ms. Johnson"
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-3 text-neutral-100 font-mono text-sm focus:outline-none focus:border-emerald-400 transition-colors"
                  />
                </div>
                <div>
                  <label className="font-mono text-xs text-neutral-500 uppercase tracking-wider block mb-1">Email *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={update('email')}
                    placeholder="you@school.edu"
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-3 text-neutral-100 font-mono text-sm focus:outline-none focus:border-emerald-400 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="font-mono text-xs text-neutral-500 uppercase tracking-wider block mb-1">School</label>
                <input
                  type="text"
                  value={form.school}
                  onChange={update('school')}
                  placeholder="Lincoln High School, New York"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-3 text-neutral-100 font-mono text-sm focus:outline-none focus:border-emerald-400 transition-colors"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-mono text-xs text-neutral-500 uppercase tracking-wider block mb-1">Subject you teach</label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={update('subject')}
                    placeholder="CS / STEM / Math"
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-3 text-neutral-100 font-mono text-sm focus:outline-none focus:border-emerald-400 transition-colors"
                  />
                </div>
                <div>
                  <label className="font-mono text-xs text-neutral-500 uppercase tracking-wider block mb-1">Approx. students</label>
                  <select
                    value={form.students}
                    onChange={update('students')}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-3 text-neutral-100 font-mono text-sm focus:outline-none focus:border-emerald-400 transition-colors"
                  >
                    <option value="">Select range</option>
                    <option value="1-30">1–30</option>
                    <option value="31-100">31–100</option>
                    <option value="101-500">101–500</option>
                    <option value="500+">500+</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-emerald-400 text-neutral-950 font-bold py-3.5 rounded-xl hover:bg-emerald-300 transition-colors font-mono text-sm"
              >
                Join the Teacher Waitlist →
              </button>
              <p className="text-neutral-600 text-xs text-center font-mono">No spam. We only email when teacher tools ship.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

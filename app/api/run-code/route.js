import { NextResponse } from 'next/server'

const PISTON_URL = 'https://emkc.org/api/v2/piston/execute'

const LANG_MAP = {
  python: { language: 'python', version: '3.10.0' },
  ai:     { language: 'python', version: '3.10.0' },
  data:   { language: 'python', version: '3.10.0' },
  robotics: { language: 'python', version: '3.10.0' },
  web:    { language: 'javascript', version: '18.15.0' },
}

export async function POST(request) {
  try {
    const { code, track = 'python' } = await request.json()
    if (!code?.trim()) return NextResponse.json({ output: '', error: 'No code provided' })

    const lang = LANG_MAP[track] || LANG_MAP.python

    const res = await fetch(PISTON_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: lang.language,
        version: lang.version,
        files: [{ name: 'main', content: code }],
        stdin: '',
        args: [],
        compile_timeout: 10000,
        run_timeout: 5000,
      }),
    })

    const data = await res.json()
    const run = data.run || {}

    return NextResponse.json({
      output: run.stdout || '',
      error:  run.stderr || (run.code !== 0 ? `Exit code ${run.code}` : ''),
      code:   run.code ?? 0,
    })
  } catch (err) {
    return NextResponse.json({ output: '', error: `Runner error: ${err.message}` }, { status: 500 })
  }
}

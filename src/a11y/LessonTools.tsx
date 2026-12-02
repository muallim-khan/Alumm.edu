import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Captions, Download, Focus, Pause, Play, SkipBack, SkipForward, Sparkles, Square, Volume2 } from 'lucide-react'
import type { Lesson } from '../types'
import { useA11y } from './A11yProvider'
import { plainFor } from './plain'
import { jumpTTS, nudgeRate, pauseTTS, resumeTTS, splitSentences, startTTS, stopTTS, ttsSupported, useTTS } from './speech'
/** Read-aloud, captions, transcript, plain-words and focus-mode tools for one lesson. */
export default function LessonTools({ lesson, moduleTitle, actions }: { lesson: Lesson; moduleTitle: string; actions: { complete?: () => void; next?: string; prev?: string } }) {
  const nav = useNavigate(), a = useA11y(), tts = useTTS(), [plain, setPlain] = useState(false), [tr, setTr] = useState(false)
  const practice = `Take five minutes to write how “${lesson.title}” applies to something you do each week. Then note one question you still have, and bring it to the study guide or your instructor.`
  const sentences = useMemo(() => [`${lesson.title}.`, 'In this lesson.', ...splitSentences(lesson.summary), 'Key ideas.', ...lesson.points.map((p) => (/[.!?]$/.test(p) ? p : `${p}.`)), 'Practice.', ...splitSentences(practice)], [lesson.id])
  const plainText = plainFor(lesson.id) ?? `${lesson.summary} Remember: ${lesson.points.join('. ')}.`
  const readLesson = useCallback(() => startTTS(sentences, lesson.title), [sentences, lesson.title])
  const { next, prev, complete } = actions
  useEffect(() => { a.registerLesson({ read: readLesson, next: next ? () => nav(next) : undefined, prev: prev ? () => nav(prev) : undefined, complete }); return () => a.registerLesson(null) }, [lesson.id, next, prev, complete, readLesson])
  const mine = tts.label === lesson.title || tts.label === `${lesson.title} (plain words)`, active = mine && tts.status !== 'idle', supported = ttsSupported()
  const toggle = () => (tts.status === 'playing' && mine ? pauseTTS() : tts.status === 'paused' && mine ? resumeTTS() : readLesson())
  const download = () => {
    const text = `${lesson.title}\n${moduleTitle}\n\nIn this lesson\n${lesson.summary}\n\nKey ideas\n${lesson.points.map((p) => `- ${p}`).join('\n')}\n\nIn plain words\n${plainText}\n\nPractice\n${practice}\n`
    const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); l.download = `${lesson.id}-transcript.txt`; l.click(); URL.revokeObjectURL(l.href)
  }
  const chip = (on: boolean) => `btn !min-h-10 !px-3 text-sm ${on ? 'btn-p' : 'btn-g'}`
  return (
    <div className="mt-4">
      <div role="toolbar" aria-label="Lesson accessibility tools" className="flex flex-wrap items-center gap-2">
        <button className={chip(active && tts.status === 'playing')} onClick={toggle} disabled={!supported} aria-pressed={active && tts.status === 'playing'} title={supported ? 'Read this lesson aloud (Alt+Shift+R)' : 'Reading aloud is not available in this browser'}>{active && tts.status === 'playing' ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}{active && tts.status === 'playing' ? 'Pause' : 'Listen'}</button>
        <button className={chip(plain)} aria-pressed={plain} onClick={() => setPlain(!plain)}><Sparkles size={16} aria-hidden />In plain words</button>
        <button className={chip(tr)} aria-pressed={tr} onClick={() => setTr(!tr)}><Captions size={16} aria-hidden />Transcript</button>
        <button className={chip(a.focus)} aria-pressed={a.focus} onClick={() => a.setFocus(!a.focus)}><Focus size={16} aria-hidden />Focus mode</button>
      </div>
      {active && (
        <div className="mt-3 rounded-2xl border border-[var(--line)] bg-[var(--bg2)] p-4" aria-label="Reading controls" role="group">
          <div className="flex flex-wrap items-center gap-2">
            <button className="btn btn-g !min-h-10 w-10 !px-0" aria-label="Previous sentence" onClick={() => jumpTTS(tts.index - 1)}><SkipBack size={16} /></button>
            <button className="btn btn-g !min-h-10 w-10 !px-0" aria-label={tts.status === 'playing' ? 'Pause' : 'Resume'} onClick={toggle}>{tts.status === 'playing' ? <Pause size={16} /> : <Play size={16} />}</button>
            <button className="btn btn-g !min-h-10 w-10 !px-0" aria-label="Next sentence" onClick={() => jumpTTS(tts.index + 1)}><SkipForward size={16} /></button>
            <button className="btn btn-g !min-h-10 w-10 !px-0" aria-label="Stop reading" onClick={stopTTS}><Square size={16} /></button>
            <span className="mut ml-2 flex items-center gap-1 text-sm"><Volume2 size={15} aria-hidden />Sentence {tts.index + 1} of {tts.sentences.length}</span>
            <button className="btn btn-g !min-h-10 ml-auto text-sm" onClick={() => { const r = nudgeRate(0.25); a.update({ rate: r > 2 ? 0.5 : r }) }}>Speed {a.s.rate}×</button>
          </div>
          {a.s.captions && <p className="a11y-cap mt-3 text-xl font-semibold leading-snug" aria-live="off">{tts.sentences[tts.index]}</p>}
        </div>)}
      {plain && <section aria-labelledby="pw" className="mt-3 rounded-2xl border border-[var(--brand)] bg-[var(--bg2)] p-4"><div className="flex items-center justify-between gap-3"><h2 id="pw" className="font-bold">In plain words</h2>{supported && <button className="btn btn-g !min-h-9 text-sm" onClick={() => startTTS(splitSentences(plainText), `${lesson.title} (plain words)`)}><Volume2 size={15} aria-hidden />Read this</button>}</div><p className="mt-2 text-lg leading-relaxed">{plainText}</p></section>}
      {tr && <section aria-labelledby="trs" className="mt-3 rounded-2xl border border-[var(--line)] p-4"><div className="flex items-center justify-between gap-3"><h2 id="trs" className="font-bold">Transcript</h2><button className="btn btn-g !min-h-9 text-sm" onClick={download}><Download size={15} aria-hidden />Download .txt</button></div>
        <ol className="a11y-cap mt-3 space-y-1">{sentences.map((t, i) => <li key={i} className={/^(In this lesson|Key ideas|Practice)\.$/.test(t) ? 'font-bold' : ''}>{active && tts.index === i ? <mark>{t}</mark> : t}</li>)}</ol></section>}
    </div>)
}

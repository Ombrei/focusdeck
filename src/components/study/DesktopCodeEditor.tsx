import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Play,
  RotateCcw,
  Smartphone,
  XCircle,
} from 'lucide-react';
import {
  runJavaScriptChallenge,
  runPythonChallenge,
  type CodeRunResult,
} from '../../lib/codeRunner';
import type { CodeChallenge } from '../../types/study';

interface DesktopCodeEditorProps {
  challenge: CodeChallenge;
  lang: 'javascript' | 'python';
  onChangeLang: (lang: 'javascript' | 'python') => void;
  onAllPassed: () => void;
  onSwitchToTapDrill: () => void;
}

export function DesktopCodeEditor({
  challenge,
  lang,
  onChangeLang,
  onAllPassed,
  onSwitchToTapDrill,
}: DesktopCodeEditorProps) {
  const [code, setCode] = useState(
    lang === 'javascript' ? challenge.starterJs : challenge.starterPy,
  );
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<CodeRunResult | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    setCode(lang === 'javascript' ? challenge.starterJs : challenge.starterPy);
    setResult(null);
    setShowSolution(false);
  }, [challenge, lang]);

  const handleRun = async () => {
    setRunning(true);
    setResult(null);
    try {
      const res =
        lang === 'javascript'
          ? await runJavaScriptChallenge(code, challenge)
          : await runPythonChallenge(code, challenge);
      setResult(res);
      if (res.passedAll) {
        onAllPassed();
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="fd-surface-elevated flex items-center gap-1 p-1">
          {(['javascript', 'python'] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => onChangeLang(l)}
              className="rounded-lg px-3 py-1 text-xs font-semibold transition-colors"
              style={{
                backgroundColor:
                  lang === l ? 'var(--surface)' : 'transparent',
                color: lang === l ? 'var(--text)' : 'var(--muted)',
              }}
            >
              {l === 'javascript' ? 'JavaScript (Instant)' : 'Python (WASM)'}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onSwitchToTapDrill}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium hover:bg-white/5"
          style={{ color: 'var(--muted)' }}
        >
          <Smartphone className="h-3.5 w-3.5" style={{ color: 'var(--accent-blue)' }} />
          <span>Low energy? Switch to Tap Drill</span>
        </button>
      </div>

      <p className="text-sm leading-relaxed">{challenge.prompt}</p>

      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        spellCheck={false}
        rows={10}
        onKeyDown={(e) => {
          if (e.key === 'Tab') {
            e.preventDefault();
            const target = e.currentTarget;
            const start = target.selectionStart;
            const end = target.selectionEnd;
            const indent = lang === 'python' ? '    ' : '  ';
            const next = code.slice(0, start) + indent + code.slice(end);
            setCode(next);
            requestAnimationFrame(() => {
              target.selectionStart = target.selectionEnd = start + indent.length;
            });
          }
        }}
        className="fd-code w-full rounded-xl border p-3.5 text-xs leading-relaxed focus:outline-none sm:text-sm"
        style={{
          borderColor: 'var(--border)',
          backgroundColor: 'var(--code-bg)',
          color: '#EAE6DF',
        }}
      />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={running}
          onClick={handleRun}
          className="fd-btn-touch fd-cta flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50"
        >
          <Play className="h-4 w-4 fill-current" />
          <span>
            {running
              ? lang === 'python'
                ? 'Loading Python & Running...'
                : 'Running Tests...'
              : 'Run Test Cases'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setCode(
              lang === 'javascript' ? challenge.starterJs : challenge.starterPy,
            );
            setResult(null);
          }}
          className="fd-btn-touch fd-surface-elevated flex items-center gap-1.5 px-3 py-2 text-xs font-medium"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>

        <button
          type="button"
          onClick={() => setShowSolution((s) => !s)}
          className="fd-btn-touch fd-surface-elevated flex items-center gap-1.5 px-3 py-2 text-xs font-medium"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{showSolution ? 'Hide Solution' : 'Peek Solution'}</span>
        </button>
      </div>

      {showSolution && (
        <div
          className="fd-pop border-l-2 py-1 pl-3.5"
          style={{ borderColor: 'var(--accent-blue)' }}
        >
          <div
            className="mb-1.5 flex items-center justify-between text-xs font-semibold"
            style={{ color: 'var(--accent-blue)' }}
          >
            <span>Reference Solution ({challenge.bigO})</span>
            <button
              type="button"
              onClick={() =>
                setCode(
                  lang === 'javascript'
                    ? challenge.solutionJs
                    : challenge.solutionPy,
                )
              }
              className="underline"
            >
              Load into Editor
            </button>
          </div>
          <pre
            className="fd-code overflow-x-auto rounded-lg p-3 text-xs leading-relaxed"
            style={{ backgroundColor: 'var(--code-bg)', color: '#EAE6DF' }}
          >
            {lang === 'javascript' ? challenge.solutionJs : challenge.solutionPy}
          </pre>
        </div>
      )}

      {result && (
        <div className="fd-pop fd-surface-elevated flex flex-col gap-2 p-3.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span
              style={{
                color: result.passedAll
                  ? 'var(--accent-sage)'
                  : 'var(--accent-ochre)',
              }}
            >
              {result.passedAll
                ? `All ${result.results.length} test cases passed!`
                : result.fatalError
                  ? 'Execution error'
                  : `${result.results.filter((r) => r.passed).length}/${result.results.length} test cases passed`}
            </span>
            <span className="fd-code" style={{ color: 'var(--muted)' }}>
              {result.runtimeMs} ms
            </span>
          </div>

          {result.fatalError && (
            <pre
              className="fd-code overflow-x-auto rounded-lg p-2.5 text-xs"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--danger) 14%, var(--surface))',
                color: 'var(--danger)',
              }}
            >
              {result.fatalError}
            </pre>
          )}

          {result.results.map((tc, i) => (
            <div
              key={i}
              className="flex flex-col gap-1 rounded-lg border px-3 py-2 text-xs"
              style={{
                borderColor: tc.passed ? 'var(--accent-sage)' : 'var(--danger)',
                backgroundColor: tc.passed
                  ? 'color-mix(in srgb, var(--accent-sage) 10%, var(--surface))'
                  : 'color-mix(in srgb, var(--danger) 10%, var(--surface))',
              }}
            >
              <div className="flex items-center gap-2 font-semibold">
                {tc.passed ? (
                  <CheckCircle2
                    className="h-4 w-4"
                    style={{ color: 'var(--accent-sage)' }}
                  />
                ) : (
                  <XCircle
                    className="h-4 w-4"
                    style={{ color: 'var(--danger)' }}
                  />
                )}
                <span>{tc.label}</span>
              </div>
              {!tc.passed && (
                <div className="fd-code pl-6 text-[11px]" style={{ color: 'var(--muted)' }}>
                  {tc.error
                    ? `Error: ${tc.error}`
                    : `Expected ${JSON.stringify(tc.expected)}, got ${JSON.stringify(tc.actual)}`}
                </div>
              )}
            </div>
          ))}

          {result.logs.length > 0 && (
            <div className="rounded-lg bg-black/25 p-2 text-[11px]">
              <div className="mb-0.5 font-semibold" style={{ color: 'var(--muted)' }}>
                Console output:
              </div>
              <pre className="fd-code whitespace-pre-wrap">
                {result.logs.join('\n')}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

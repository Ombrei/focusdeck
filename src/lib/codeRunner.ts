import type { CodeChallenge } from '../types/study';

export interface TestCaseResult {
  label: string;
  passed: boolean;
  actual: unknown;
  expected: unknown;
  error?: string;
}

export interface CodeRunResult {
  passedAll: boolean;
  results: TestCaseResult[];
  logs: string[];
  runtimeMs: number;
  fatalError?: string;
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, idx) => deepEqual(item, b[idx]));
  }
  if (Array.isArray(a) || Array.isArray(b)) return false;
  if (typeof a === 'object' && typeof b === 'object') {
    const keysA = Object.keys(a as Record<string, unknown>);
    const keysB = Object.keys(b as Record<string, unknown>);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) =>
      deepEqual(
        (a as Record<string, unknown>)[k],
        (b as Record<string, unknown>)[k],
      ),
    );
  }
  return false;
}

export function runJavaScriptChallenge(
  userCode: string,
  challenge: CodeChallenge,
  timeoutMs: number = 2500,
): Promise<CodeRunResult> {
  return new Promise((resolve) => {
    const start = performance.now();
    const workerSource = `
      self.onmessage = function(e) {
        const { userCode, fnName, testCases } = e.data;
        const logs = [];
        const console = {
          log: (...args) => logs.push(args.map(a => typeof a === 'string' ? a : JSON.stringify(a)).join(' '))
        };
        function deepEqual(a, b) {
          if (Object.is(a, b)) return true;
          if (typeof a !== typeof b || a === null || b === null) return false;
          if (Array.isArray(a) && Array.isArray(b)) {
            if (a.length !== b.length) return false;
            return a.every((item, idx) => deepEqual(item, b[idx]));
          }
          if (Array.isArray(a) || Array.isArray(b)) return false;
          if (typeof a === 'object' && typeof b === 'object') {
            const keysA = Object.keys(a);
            const keysB = Object.keys(b);
            if (keysA.length !== keysB.length) return false;
            return keysA.every(k => deepEqual(a[k], b[k]));
          }
          return false;
        }
        try {
          const factory = new Function('console', userCode + '\\nreturn typeof ' + fnName + ' === "function" ? ' + fnName + ' : null;');
          const fn = factory(console);
          if (typeof fn !== 'function') {
            self.postMessage({ fatalError: 'Could not find function "' + fnName + '". Keep the function signature intact.', logs });
            return;
          }
          const results = testCases.map((tc) => {
            try {
              const clonedArgs = JSON.parse(JSON.stringify(tc.args));
              const actual = fn(...clonedArgs);
              const passed = deepEqual(actual, tc.expected);
              return { label: tc.label, passed, actual, expected: tc.expected };
            } catch (err) {
              return { label: tc.label, passed: false, actual: undefined, expected: tc.expected, error: String(err && err.message ? err.message : err) };
            }
          });
          self.postMessage({ results, logs });
        } catch (err) {
          self.postMessage({ fatalError: String(err && err.message ? err.message : err), logs });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const blobUrl = URL.createObjectURL(blob);
    const worker = new Worker(blobUrl);

    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(blobUrl);
      resolve({
        passedAll: false,
        results: [],
        logs: [],
        runtimeMs: Math.round(performance.now() - start),
        fatalError: `Execution timed out after ${timeoutMs}ms (check for infinite loops).`,
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(blobUrl);
      const data = event.data as {
        results?: TestCaseResult[];
        logs?: string[];
        fatalError?: string;
      };
      const results = data.results ?? [];
      resolve({
        passedAll:
          !data.fatalError &&
          results.length > 0 &&
          results.every((r) => r.passed),
        results,
        logs: data.logs ?? [],
        runtimeMs: Math.round(performance.now() - start),
        fatalError: data.fatalError,
      });
    };

    worker.onerror = (err) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(blobUrl);
      resolve({
        passedAll: false,
        results: [],
        logs: [],
        runtimeMs: Math.round(performance.now() - start),
        fatalError: err.message || 'Runtime error in JavaScript sandbox.',
      });
    };

    worker.postMessage({
      userCode,
      fnName: challenge.fnName,
      testCases: challenge.testCases,
    });
  });
}

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: { set: (k: string, v: unknown) => void };
}

declare global {
  interface Window {
    loadPyodide?: (opts?: { indexURL?: string }) => Promise<PyodideInstance>;
  }
}

let pyodidePromise: Promise<PyodideInstance> | null = null;

async function getPyodide(): Promise<PyodideInstance> {
  if (pyodidePromise) return pyodidePromise;

  pyodidePromise = (async () => {
    const cdnBase = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
    if (!window.loadPyodide) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = `${cdnBase}pyodide.js`;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () =>
          reject(
            new Error(
              'Could not load Python runtime (Pyodide) from CDN. Check internet connection or switch to JavaScript.',
            ),
          );
        document.head.appendChild(script);
      });
    }
    if (!window.loadPyodide) {
      throw new Error('Pyodide failed to initialize.');
    }
    return window.loadPyodide({ indexURL: cdnBase });
  })().catch((err) => {
    pyodidePromise = null;
    throw err;
  });

  return pyodidePromise;
}

export async function runPythonChallenge(
  userCode: string,
  challenge: CodeChallenge,
): Promise<CodeRunResult> {
  const start = performance.now();
  try {
    const pyodide = await getPyodide();
    pyodide.globals.set('__fd_user_code', userCode);
    pyodide.globals.set('__fd_fn_name', challenge.fnName);
    pyodide.globals.set(
      '__fd_test_cases_json',
      JSON.stringify(challenge.testCases),
    );

    const rawResult = (await pyodide.runPythonAsync(`
import json, io, contextlib

__fd_stdout = io.StringIO()
__fd_ns = {}
__fd_output = {"results": [], "logs": [], "fatalError": None}

try:
    with contextlib.redirect_stdout(__fd_stdout):
        exec(__fd_user_code, __fd_ns)
    if __fd_fn_name not in __fd_ns or not callable(__fd_ns[__fd_fn_name]):
        __fd_output["fatalError"] = f'Could not find Python function "{__fd_fn_name}".'
    else:
        fn = __fd_ns[__fd_fn_name]
        cases = json.loads(__fd_test_cases_json)
        for tc in cases:
            try:
                args = json.loads(json.dumps(tc["args"]))
                with contextlib.redirect_stdout(__fd_stdout):
                    actual = fn(*args)
                passed = (actual == tc["expected"]) and (type(actual) is type(tc["expected"]) or not isinstance(actual, bool) and not isinstance(tc["expected"], bool))
                __fd_output["results"].append({
                    "label": tc["label"],
                    "passed": bool(passed),
                    "actual": actual,
                    "expected": tc["expected"]
                })
            except Exception as err:
                __fd_output["results"].append({
                    "label": tc["label"],
                    "passed": False,
                    "actual": None,
                    "expected": tc["expected"],
                    "error": str(err)
                })
except Exception as err:
    __fd_output["fatalError"] = str(err)

__fd_logs_text = __fd_stdout.getvalue().strip()
if __fd_logs_text:
    __fd_output["logs"] = __fd_logs_text.splitlines()

json.dumps(__fd_output)
`)) as string;

    const parsed = JSON.parse(rawResult) as {
      results: TestCaseResult[];
      logs: string[];
      fatalError: string | null;
    };

    return {
      passedAll:
        !parsed.fatalError &&
        parsed.results.length > 0 &&
        parsed.results.every((r) => r.passed),
      results: parsed.results,
      logs: parsed.logs,
      runtimeMs: Math.round(performance.now() - start),
      fatalError: parsed.fatalError ?? undefined,
    };
  } catch (err) {
    return {
      passedAll: false,
      results: [],
      logs: [],
      runtimeMs: Math.round(performance.now() - start),
      fatalError: err instanceof Error ? err.message : String(err),
    };
  }
}

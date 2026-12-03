
export interface NativeFailure {
  module: string;
  message: string;
}

const failures = new Map<string, string>();

export function noteNativeFailure(module: string, error: unknown): void {
  if (failures.has(module)) return;
  failures.set(module, error instanceof Error ? error.message : String(error));
}

export function nativeFailures(): NativeFailure[] {
  return [...failures.entries()].map(([module, message]) => ({ module, message }));
}

export async function safeAsync<T>(
  module: string,
  run: () => Promise<T>,
  fallback: T
): Promise<T> {
  try {
    return await run();
  } catch (error) {
    noteNativeFailure(module, error);
    return fallback;
  }
}

export function safeSync<T>(module: string, run: () => T, fallback: T): T {
  try {
    return run();
  } catch (error) {
    noteNativeFailure(module, error);
    return fallback;
  }
}

export function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

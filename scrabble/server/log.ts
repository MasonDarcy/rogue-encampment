const write = (level: string, args: unknown[]) => console.log(`[scrabble] ${level}`, ...args);
export const logger = {
  info: (...args: unknown[]) => write('info', args),
  warn: (...args: unknown[]) => write('warn', args),
  error: (...args: unknown[]) => write('error', args),
  debug: (...args: unknown[]) => { if (process.env.DEBUG) write('debug', args); },
};

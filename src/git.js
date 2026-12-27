import { execFileSync } from 'node:child_process';
export const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', maxBuffer: 256e6, stdio: ['ignore', 'pipe', 'pipe'] });
const soft = (f, or = null) => { try { return f(); } catch { return or; } };
export const lastTag = (cwd, to = 'HEAD') => soft(() => git(cwd, 'describe', '--tags', '--abbrev=0', '--match', '*[0-9]*', to).trim());
export const show = (cwd, ref, file) => soft(() => git(cwd, 'show', `${ref}:${file}`), '');
export const files = (cwd, ref) => git(cwd, 'ls-tree', '-r', '--name-only', '-z', ref).split('\0').filter(Boolean);
export const changed = (cwd, from, to) => git(cwd, 'diff', '--name-status', '-z', '--no-renames', from, to).split('\0').reduce((o, x, i, a) => (i % 2 ? o : x ? [...o, [x[0], a[i + 1]]] : o), []);

const HEAD = /^(\w+)(?:\(([^)]*)\))?(!)?:\s*(.+)$/, TYPES = new Set(['feat', 'fix', 'docs', 'style', 'refactor', 'test', 'chore', 'perf', 'ci', 'build', 'revert', 'deps', 'security']);
/** Commits of a range. Says what each one claims about itself, nothing more. */
export function commits(cwd, from, to = 'HEAD') {
  const raw = git(cwd, 'log', '--no-merges', '--format=%H%x1f%an%x1f%s%x1f%b%x1e', from ? `${from}..${to}` : to), seen = new Set(), out = [];
  for (const r of raw.split('\x1e')) { const [sha, author, subject, body = ''] = r.trim().split('\x1f'); if (!sha || subject === undefined) continue; const k = subject.replace(/\s*\(#\d+\)$/, ''); if (seen.has(k)) continue; seen.add(k); const m = HEAD.exec(subject), known = m && TYPES.has(m[1].toLowerCase()), note = /^BREAKING[ -]CHANGE:\s*([\s\S]+?)(?:\n\n|\n[\w-]+: |$)/m.exec(body)?.[1]?.replace(/\s+/g, ' ').trim(); out.push({ sha: sha.slice(0, 7), author, type: known ? m[1].toLowerCase() : null, scope: known ? m[2] ?? '' : '', text: (known ? m[4] : subject).replace(/\s*\(#\d+\)$/, ''), pr: /\(#(\d+)\)\s*$/.exec(subject)?.[1] ?? /(?:closes|fixes|resolves|pull request)\s+#(\d+)/i.exec(`${subject}\n${body}`)?.[1] ?? null, breaking: !!(known && m[3]) || !!note, note }); }
  return out;
}
export const claimed = (cs) => (cs.some((c) => c.breaking) ? 'major' : cs.some((c) => c.type === 'feat') ? 'minor' : cs.length ? 'patch' : null);

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { git } from './git.js';
import { insert, markdown, release } from './notes.js';
const HELP = `semantic-release-notes - release notes that check the code, not only the commit messages

  semantic-release-notes              notes since the last tag, and the version they call for
  semantic-release-notes check        only the verdict. Exit code 1 if the commits hide a breaking change
  semantic-release-notes changelog    put the notes into CHANGELOG.md

  --from REF --to REF    another range         --version X    choose the version yourself
  --all                  include chores        --json         the same as data

It never tags, pushes or publishes. Nothing leaves your machine.`;
export async function main(argv, { cwd = process.cwd(), env = process.env, out = (s) => process.stdout.write(`${s}\n`) } = {}) {
  const o = { _: [] }; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (['--from', '--to', '--version'].includes(a)) { o[a.slice(2)] = argv[++i]; if (!argv[i]) throw new Error(`${a} needs a value`); } else if (['--all', '--json', '--help', '-h'].includes(a)) o[a.replace(/^-+/, '')] = true; else if (a.startsWith('-')) throw new Error(`Unknown option ${a}`); else o._.push(a); }
  const cmd = o._[0] ?? 'notes'; if (o.help || o.h || cmd === 'help') { out(HELP); return 0; } if (!['notes', 'check', 'changelog'].includes(cmd)) throw new Error(`Unknown command "${cmd}". Try: semantic-release-notes help`);
  let r; try { r = release(cwd, o); } catch (e) { if (/not a git repository/.test(e.message)) throw new Error('This folder is not a git repository'); throw e; } const color = process.stdout.isTTY && !env.NO_COLOR, C = (n) => (s) => (color ? `\x1b[${n}m${s}\x1b[0m` : s), B = C(1), R = C(31), D = C(2);
  if (o.json) { out(JSON.stringify(r, null, 1)); return cmd === 'check' && r.silent ? 1 : 0; } if (!r.commits.length) { out(`Nothing new since ${r.from}.`); return 0; }
  const repo = (() => { try { const u = git(cwd, 'remote', 'get-url', 'origin').trim(), m = /github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?$/.exec(u); return m ? `https://github.com/${m[1]}` : null; } catch { return null; } })();
  const verdict = () => { const L = [r.silent ? R(B(`Your commits say ${r.says}. Your code says ${r.shows}.`)) : B(`${r.need[0].toUpperCase()}${r.need.slice(1)} release${r.says === r.shows ? ', and the code agrees' : ''}.`)]; if (r.next) L.push(`${r.current} → ${B(r.next)}`); if (r.breaks.length) L.push('', ...r.breaks.slice(0, 20).map((b) => `  ${b.sure ? R('breaks') : D('look  ')}  ${b.what}  ${D(b.where)}`)); if (r.breaks.length > 20) L.push(D(`  and ${r.breaks.length - 20} more`)); if (r.adds.length) L.push('', D(`  new: ${r.adds.slice(0, 8).map((a) => a.what).join(', ')}${r.adds.length > 8 ? ` and ${r.adds.length - 8} more` : ''}`)); return L.join('\n'); };
  if (cmd === 'check') { out(verdict()); return r.silent ? 1 : 0; } const md = markdown(r, { all: o.all, repo });
  if (cmd === 'changelog') { const f = join(cwd, 'CHANGELOG.md'); writeFileSync(f, insert(existsSync(f) ? readFileSync(f, 'utf8') : '', md)); out(`${verdict()}\n\nWritten to CHANGELOG.md. Read it before you commit it.`); return 0; } out(`${md}\n${D('─'.repeat(40))}\n${verdict()}`); return 0;
}

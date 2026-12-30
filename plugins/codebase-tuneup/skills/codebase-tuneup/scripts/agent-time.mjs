#!/usr/bin/env node
// Where did the agents' time go in this repository? Reads Claude Code's local transcripts, changes nothing.
//   node agent-time.mjs [repo path] [--days=90] [--top=15]
// Counts each tool call's wall time and groups shell commands by what they run. Read the hours as a ranking, not as a sum:
// they include waits for a permission, and calls sent together are each timed until their answers arrive.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (name, fallback) => Number((args.find(a => a.startsWith(`--${name}=`)) || '').split('=')[1] || fallback);
const repo = path.resolve(args.find(a => !a.startsWith('--')) || '.');
if (!fs.existsSync(repo)) { console.error(`No such folder: ${repo}`); process.exit(1); }
const since = Date.now() - opt('days', 90) * 864e5;
const top = opt('top', 15);
const root = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects');
if (!fs.existsSync(root)) { console.log(`No transcripts at ${root}`); process.exit(0); }

// The repository and its worktrees: each folder's transcripts live under its path with every symbol turned into "-".
const slug = p => path.resolve(p).replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
let places = [repo];
try {
	const list = execFileSync('git', ['-C', repo, 'worktree', 'list', '--porcelain'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
	places = places.concat(list.split('\n').filter(l => l.startsWith('worktree ')).map(l => l.slice(9).trim()));
} catch { /* Not a git repository: the folder alone. */ }
const slugs = [...new Set(places.map(slug))];
// A subfolder's name and a neighbour's ("app" and "app-v2") look the same here, so the folders used are printed.
const mine = name => slugs.some(s => name.toLowerCase() === s || name.toLowerCase().startsWith(s + '-'));

function walk(dir, out = []) {
	for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
		const p = path.join(dir, e.name);
		if (e.isDirectory()) walk(p, out);
		else if (p.endsWith('.jsonl') && fs.statSync(p).mtimeMs >= since) out.push(p);
	}
	return out;
}
const folders = fs.readdirSync(root).filter(mine);
if (!folders.length) { console.log(`No transcripts for this folder: nothing under ${root} starts with ${slugs[0]}`); process.exit(0); }
console.log(`Folders: ${folders.slice(0, 6).join(', ')}${folders.length > 6 ? ` and ${folders.length - 6} more` : ''}`);
const files = folders.flatMap(d => walk(path.join(root, d)));

// "cd x && FOO=1 timeout 60 npm run test -- a" -> "npm run test"
const WITH_SUB = new Set(['git', 'npm', 'pnpm', 'yarn', 'bun', 'cargo', 'go', 'docker', 'kubectl', 'gh', 'dotnet', 'uv', 'poetry', 'make', 'gradle', 'mvn', 'terraform', 'npx']);
const RUNS_FILE = new Set(['bash', 'sh', 'zsh', 'node', 'python', 'python3', 'py', 'ruby', 'php', 'deno', 'powershell', 'pwsh']);
const SKIP = new Set(['cd', 'export', 'set', 'echo', 'mkdir', 'sudo', 'time', 'then', 'do', 'if', 'for', 'while', '{', '(', 'pushd', 'popd', 'source', '.', 'nohup', 'env', 'date', 'true', '[', '[[', 'printf', 'trap', 'function', 'local', 'sleep', 'done', 'fi', 'else', 'elif', 'esac', 'Q']);
function family(command) {
	const seen = [];
	for (const part of command.replace(/<<-?\s*['"]?(\w+)[\s\S]*?\n\1/g, ' ').replace(/'[^']*[|;&\n][^']*'|"[^"]*[|;&\n][^"]*"/g, 'Q').split(/&&|\|\||[;|\n]/)) {
		let words = part.trim().replace(/^[({\s]+/, '').split(/\s+/).filter(Boolean);
		if (/^(until|while)$/.test(words[0])) { seen.push('waiting loop'); continue; }
		if (/^(for|source|\.|function|local)$/.test(words[0]) || /^\w+\(\)/.test(words[0] || '')) continue;
		while (words.length && (/^\w+=/.test(words[0]) || SKIP.has(words[0]) && !['cd', 'echo', 'sleep', 'mkdir', 'export', 'set', 'printf', 'date'].includes(words[0]))) words = words.slice(1);
		if (words[0] === 'timeout') words = words.slice(1).filter((w, i) => i > 0 || !/^[\d.]+[smh]?$/.test(w));
		if (words[0] === 'sleep') { seen.push('sleep'); continue; }
		if (!words.length || SKIP.has(words[0]) || /^[#$'\\<>&!*-]/.test(words[0])) continue;
		const name = path.basename(words[0].replace(/["']/g, '').replace(/\\/g, '/')).replace(/\.(exe|cmd)$/i, '');
		if (!/^[A-Za-z][\w.+-]+$/.test(name)) continue;
		const rest = words.slice(1).filter(w => !w.startsWith('-'));
		if (WITH_SUB.has(name)) seen.push([name, rest[0], rest[0] === 'run' ? rest[1] : ''].filter(Boolean).join(' '));
		else if (RUNS_FILE.has(name)) seen.push(`${name} ${path.basename((rest[0] || 'inline').replace(/["']/g, '').replace(/\\/g, '/')).slice(0, 40)}`);
		else seen.push(name.slice(0, 40));
	}
	const small = new Set(['grep', 'rg', 'sed', 'cat', 'head', 'tail', 'ls', 'wc', 'sort', 'awk', 'cut', 'tr', 'find', 'git status', 'cp', 'rm', 'uniq', 'xargs', 'tee', 'diff']);
	return seen.find(s => !small.has(s)) || seen[0] || 'shell';
}

const WAITS_FOR_PERSON = new Set(['AskUserQuestion', 'ExitPlanMode']);
const groups = new Map(), errors = new Map(), sessions = new Set();
const slow = [], days = new Set();
let calls = 0, seconds = 0;
for (const file of files) {
	const pending = new Map();
	const session = path.relative(root, file).split(path.sep)[1]?.replace(/\.jsonl$/, '') || file;
	for await (const line of readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity })) {
		if (!line.includes('"tool_use"') && !line.includes('"tool_result"')) continue;
		let entry; try { entry = JSON.parse(line); } catch { continue; }
		const content = entry.message?.content, at = Date.parse(entry.timestamp);
		if (!Array.isArray(content) || !(at >= since)) continue;
		for (const block of content) {
			if (block.type === 'tool_use') { pending.set(block.id, { at, tool: block.name, input: block.input || {} }); continue; }
			if (block.type !== 'tool_result') continue;
			const call = pending.get(block.tool_use_id);
			if (!call || WAITS_FOR_PERSON.has(call.tool)) continue;
			pending.delete(block.tool_use_id);
			if (at - call.at > 2 * 36e5) continue; // The session was closed in the middle and opened again later.
			const took = Math.max(0, (at - call.at) / 1000);
			const command = String(call.input.command || '');
			const name = command ? family(command) : call.tool;
			const text = typeof block.content === 'string' ? block.content : (block.content || []).filter(c => c.type === 'text').map(c => c.text).join('\n');
			calls++; seconds += took; sessions.add(session); days.add(entry.timestamp.slice(0, 10));
			const g = groups.get(name) || { calls: 0, seconds: 0, max: 0, failed: 0, sessions: new Set() };
			g.calls++; g.seconds += took; g.max = Math.max(g.max, took); g.failed += block.is_error ? 1 : 0; g.sessions.add(session);
			groups.set(name, g);
			if (took > 60) slow.push({ took, name, command: (command || JSON.stringify(call.input)).replace(/\s+/g, ' ').slice(0, 110) });
			if (block.is_error) {
				const first = text.split('\n').map(l => l.trim()).find(l => /error|not found|denied|cannot|failed|no such|invalid|timed out|refused/i.test(l)) || text.split('\n').map(l => l.trim()).find(l => l && !/^Exit code/.test(l)) || 'no message';
				const key = first.replace(/(["'`]).*?\1/g, '…').replace(/[A-Za-z]:?[\\/][^\s:]+|\/[^\s:]+/g, '<path>').replace(/\d+/g, '#').slice(0, 110);
				const e = errors.get(key) || { count: 0, sessions: new Set(), names: new Set() };
				e.count++; e.sessions.add(session); e.names.add(name); errors.set(key, e);
			}
		}
	}
}

const pad = (v, n) => String(v).padStart(n);
const sorted = [...days].sort();
console.log(`${files.length} transcripts, ${sessions.size} sessions, ${calls} tool calls, ${(seconds / 3600).toFixed(1)} h waiting for tools, ${sorted[0] || '-'} to ${sorted.at(-1) || '-'}`);
if (!calls) process.exit(0);
console.log(`\nWhere the time went\n${pad('hours', 7)}${pad('calls', 8)}${pad('mean s', 8)}${pad('max s', 8)}${pad('failed', 8)}${pad('sess.', 7)}  what`);
for (const [name, g] of [...groups].sort((a, b) => b[1].seconds - a[1].seconds).slice(0, top)) {
	console.log(`${pad((g.seconds / 3600).toFixed(2), 7)}${pad(g.calls, 8)}${pad((g.seconds / g.calls).toFixed(1), 8)}${pad(g.max.toFixed(0), 8)}${pad(g.failed, 8)}${pad(g.sessions.size, 7)}  ${name}`);
}
console.log('\nErrors that came back in more than one session');
for (const [key, e] of [...errors].filter(x => x[1].sessions.size > 1).sort((a, b) => b[1].sessions.size - a[1].sessions.size).slice(0, top)) {
	console.log(`${pad(e.count, 5)} times, ${pad(e.sessions.size, 3)} sessions  [${[...e.names].slice(0, 3).join(', ')}] ${key}`);
}
console.log('\nThe slowest single calls');
for (const s of slow.sort((a, b) => b.took - a.took).slice(0, 8)) console.log(`${pad(s.took.toFixed(0), 6)} s  [${s.name}] ${s.command}`);

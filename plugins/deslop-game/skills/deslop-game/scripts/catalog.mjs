#!/usr/bin/env node
// The catalogue of patterns: read it, keep it current and share what was learned. No dependencies, Node 18 or newer.
//   node catalog.mjs sync                 fetch the newest shared catalogue (a public file on GitHub; sends nothing about you)
//   node catalog.mjs status               how old it is, what to research now, which patterns to confirm again
//   node catalog.mjs list [--area=ui] [--status=watch] [--full]
//   node catalog.mjs find "Name or text"  which patterns a name, a line or a title falls into
//   node catalog.mjs add <file.json>      learn: new or corrected patterns, sources and leads, checked first
//   node catalog.mjs researched           note that today's research was done, also when nothing new turned up
//   node catalog.mjs verdicts <file.json> note how each pattern did in this game (ids and counts only)
//   node catalog.mjs lessons              which patterns cry wolf and what the scan keeps missing
//   node catalog.mjs share [--into=<clone of the repository>]   show, or write into a clone, what this computer learned
//   node catalog.mjs check [file]         validate everything, examples included
//   node catalog.mjs render [file.md]     the catalogue as a page for people
import fs from 'node:fs';
import path from 'node:path';
import { AREAS, HOME, LEARNED, RUNS, SHIPPED, SYNCED, check, days, load, matcher, readJson, today, writeAtomic } from './lib.mjs';

const REPO = 'jvallejoarguez/deslop-game';
const IN_REPO = 'plugins/deslop-game/skills/deslop-game/catalog/patterns.json';
const RAW = process.env.DESLOP_GAME_CATALOG_URL || `https://raw.githubusercontent.com/${REPO}/main/${IN_REPO}`;
const args = process.argv.slice(2);
const command = args[0];
const opt = name => (args.find(a => a.startsWith(`--${name}=`)) || '').split('=').slice(1).join('=');
const flag = name => args.includes(`--${name}`);
const file = args.slice(1).find(a => !a.startsWith('--'));
const stop = message => { console.error(message); process.exit(1); };
const json = value => JSON.stringify(value, null, '\t') + '\n';
const emptyLearned = () => ({ schema: 1, sources: {}, patterns: [], research_leads: [], answered: [] });

async function sync() {
	let text;
	try {
		const answer = await fetch(RAW, { signal: AbortSignal.timeout(10_000), headers: { 'user-agent': 'deslop-game' } });
		if (!answer.ok) throw new Error(`HTTP ${answer.status}`);
		text = await answer.text();
	} catch (e) { return console.log(`Could not reach the shared catalogue (${e.message}). Using ${load().from}, updated ${load().updated}.`); }
	if (text.length > 2_000_000) return console.log('The shared catalogue is larger than expected and was ignored.');
	let next; try { next = JSON.parse(text); } catch { return console.log('The shared catalogue is not valid JSON and was ignored.'); }
	const bad = check(next);
	if (bad.length) return console.log(`The shared catalogue did not pass its own checks and was ignored:\n  ${bad.slice(0, 5).join('\n  ')}`);
	const now = load({ learned: false });
	if (next.updated < now.updated || JSON.stringify(next.patterns) === JSON.stringify(now.patterns)) return console.log(`Already current: ${now.patterns.length} patterns, updated ${now.updated}.`);
	writeAtomic(SYNCED, json(next));
	const before = new Set(now.patterns.map(p => p.id));
	console.log(`Updated from ${now.updated} to ${next.updated}. New: ${next.patterns.filter(p => !before.has(p.id)).map(p => p.id).join(', ') || 'none, some were corrected'}.`);
}

function status() {
	const c = load();
	const age = days(c.researched);
	const old = c.patterns.filter(p => p.status !== 'retired').sort((a, b) => a.confirmed.localeCompare(b.confirmed));
	console.log(`${c.patterns.length} patterns from ${c.from}, updated ${c.updated}. Last research: ${c.researched}, ${age} day${age === 1 ? '' : 's'} ago.`);
	if (c.local.length) console.log(`Learned here and not shared yet: ${c.local.join(', ')}`);
	console.log(age < 7 ? '\nResearch now: a short pass, 3 to 5 searches. The open questions and whatever came out this week.'
		: age < 45 ? '\nResearch now: a normal pass, 6 to 10 searches. New models, the open questions and the oldest patterns below.'
			: '\nResearch now: a full pass, 10 to 15 searches, one for each area at least. The catalogue may be describing models people no longer use.');
	console.log('\nOpen questions');
	for (const l of c.research_leads.slice(0, 8)) console.log(`  - ${l.ask}`);
	if (c.research_leads.length > 8) console.log(`  and ${c.research_leads.length - 8} more in patterns.json, under research_leads`);
	console.log('\nOn watch: they need another independent source, or to be retired');
	console.log('  ' + (c.patterns.filter(p => p.status === 'watch').map(p => p.id).join(', ') || 'none'));
	console.log('\nLongest without being confirmed');
	for (const p of old.slice(0, 6)) console.log(`  ${p.confirmed}  ${p.id}`);
	const thin = AREAS.filter(a => c.patterns.filter(p => p.area === a && p.status === 'active').length < 3);
	if (thin.length) console.log(`\nAreas with few patterns: ${thin.join(', ')}`);
}

function list() {
	const c = load();
	const area = opt('area'), wanted = opt('status');
	if (area && !AREAS.includes(area)) stop(`No area "${area}". Areas: ${AREAS.join(', ')}`);
	for (const a of AREAS.filter(x => !area || x === area)) {
		const found = c.patterns.filter(p => p.area === a && (wanted ? p.status === wanted : p.status !== 'retired'));
		if (found.length) console.log(`\n## ${a}`);
		for (const p of found) {
			console.log(`\n${p.id}${p.status === 'watch' ? ' (watch: not confirmed yet)' : ''}: ${p.title}`);
			console.log(`  Tell: ${p.tell}`);
			if (area || flag('full')) for (const [k, label] of [['why', 'Why'], ['look', 'Look'], ['fine_when', 'Fine when'], ['fix', 'Fix']]) console.log(`  ${label}: ${p[k]}`);
		}
	}
}

function find() {
	if (!file) stop('Give it a name, a line or a title: node catalog.mjs find "Lanternrest"');
	let any = false;
	for (const p of load().patterns) {
		if (!p.detect?.words && !p.detect?.regex || p.status === 'retired') continue;
		const found = matcher(p.detect)(file);
		if (found.length) { any = true; console.log(`${p.id}: "${found[0].text}". ${p.title}\n  Fine when: ${p.fine_when}`); }
	}
	if (!any) console.log('Nothing in the catalogue. That is not proof: search it on the web too.');
}

function add() {
	const news = readJson(file || stop('Which file? See references/research.md for the shape.'));
	const mine = { ...emptyLearned(), ...readJson(LEARNED, {}) };
	Object.assign(mine.sources, news.sources || {});
	const known = load();
	for (const p of news.patterns || []) {
		const old = known.patterns.find(x => x.id === p.id);
		// A correction keeps what it does not mention, and adds its sources to the ones already there.
		const merged = old ? { ...old, ...p, sources: [...new Set([...old.sources, ...(p.sources || [])])] } : { first_seen: today(), ...p };
		merged.confirmed = p.confirmed || today();
		mine.patterns = [...mine.patterns.filter(x => x.id !== p.id), merged];
	}
	for (const l of news.research_leads || []) mine.research_leads.push({ since: today(), ...l });
	mine.answered = [...new Set([...mine.answered, ...(news.answered || [])])];
	mine.researched = today();
	const ids = new Set(mine.patterns.map(p => p.id));
	const bad = check({ ...known, sources: { ...known.sources, ...mine.sources }, research_leads: mine.research_leads, patterns: [...known.patterns.filter(p => !ids.has(p.id)), ...mine.patterns] });
	if (bad.length) stop(`Not saved. Fix this first:\n  ${bad.join('\n  ')}`);
	writeAtomic(LEARNED, json(mine));
	console.log(`Saved in ${LEARNED}: ${(news.patterns || []).map(p => p.id).join(', ') || 'no patterns'}; ${(news.research_leads || []).length} new questions.`);
}

function researched() {
	const mine = { ...emptyLearned(), ...readJson(LEARNED, {}), researched: today() };
	writeAtomic(LEARNED, json(mine));
	console.log(`Noted: researched on ${mine.researched}.`);
}

const runs = () => fs.existsSync(RUNS) ? fs.readFileSync(RUNS, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];

function verdicts() {
	const v = readJson(file || stop('Which file? {"verdicts": {"lanterns": "real"}, "missed": ["ui"]}'));
	const known = new Set(load().patterns.map(p => p.id));
	const out = {};
	for (const [id, what] of Object.entries(v.verdicts || {})) {
		if (!known.has(id)) stop(`Unknown pattern: ${id}`);
		if (!['real', 'chosen', 'wrong', 'asked'].includes(what)) stop(`${id}: the verdict is real, chosen, wrong or asked`);
		out[id] = what;
	}
	const missed = (v.missed || []).map(m => AREAS.includes(m) || known.has(m) ? m : stop(`"missed" takes areas or pattern ids, not text about the game: ${m}`));
	fs.mkdirSync(HOME, { recursive: true });
	fs.appendFileSync(RUNS, JSON.stringify({ date: today(), catalog: load().updated, verdicts: out, missed }) + '\n');
	console.log(`Noted: ${Object.keys(out).length} verdicts, ${missed.length} missed.`);
}

function lessons() {
	const all = runs();
	if (!all.length) return console.log('No runs noted on this computer yet.');
	const score = {}, missed = {};
	for (const r of all) {
		for (const [id, what] of Object.entries(r.verdicts)) (score[id] ||= { real: 0, chosen: 0, wrong: 0, asked: 0 })[what]++;
		for (const m of r.missed) missed[m] = (missed[m] || 0) + 1;
	}
	console.log(`${all.length} run${all.length === 1 ? '' : 's'}, the last on ${all.at(-1).date}.`);
	const loud = Object.entries(score).filter(([, s]) => s.wrong && s.wrong >= s.real);
	console.log('\nWrong at least as often as right: tighten the detector or say it with less confidence');
	console.log(loud.map(([id, s]) => `  ${id}: ${s.real} real, ${s.chosen} chosen, ${s.wrong} wrong`).join('\n') || '  none');
	console.log('\nUsually chosen on purpose: ask before proposing a change');
	console.log(Object.entries(score).filter(([, s]) => s.chosen > s.real).map(([id]) => `  ${id}`).join('\n') || '  none');
	console.log('\nMissed by the scan and seen by eye: a detector could be added');
	console.log(Object.entries(missed).sort((a, b) => b[1] - a[1]).map(([m, n]) => `  ${m}: ${n}`).join('\n') || '  none');
}

function share() {
	const mine = readJson(LEARNED, null);
	const c = load();
	if (!mine || !c.local.length && !mine.research_leads?.length && !mine.answered?.length && mine.researched <= load({ learned: false }).researched) return console.log('Nothing new to share.');
	const into = opt('into');
	if (!into) {
		console.log(`Learned here and not in the shared catalogue: ${c.local.join(', ') || 'only the research date and questions'}\n`);
		for (const id of c.local) {
			const p = c.patterns.find(x => x.id === id);
			console.log(`- ${id} (${p.status}): ${p.title}. ${p.tell}\n  Sources: ${p.sources.map(s => c.sources[s].url).join(' ')}`);
		}
		return console.log(`\nWith write access: clone https://github.com/${REPO}, then node catalog.mjs share --into=<clone>, review the diff, commit and push.\nWithout it: fork, do the same and open a pull request, or open an issue with the text above at https://github.com/${REPO}/issues/new`);
	}
	const target = path.join(into, IN_REPO);
	if (!fs.existsSync(target)) stop(`${target} is not there. Is that a clone of ${REPO}?`);
	const theirs = readJson(target);
	const next = structuredClone(theirs);
	for (const id of c.local) {
		const p = c.patterns.find(x => x.id === id);
		const at = next.patterns.findIndex(x => x.id === id);
		// Somebody may have shared something about the same pattern after this computer learned it: sources add up, the newest text wins.
		if (at < 0) next.patterns.push(p);
		else next.patterns[at] = { ...(p.confirmed >= next.patterns[at].confirmed ? p : next.patterns[at]), sources: [...new Set([...next.patterns[at].sources, ...p.sources])] };
		for (const s of p.sources) next.sources[s] ||= c.sources[s];
	}
	next.patterns.sort((a, b) => AREAS.indexOf(a.area) - AREAS.indexOf(b.area));
	const answered = new Set(mine.answered || []);
	next.research_leads = [...(next.research_leads || []), ...(mine.research_leads || [])].filter((l, i, all) => !answered.has(l.ask) && all.findIndex(x => x.ask === l.ask) === i);
	next.researched = [next.researched, mine.researched || ''].sort().at(-1);
	next.updated = today();
	const bad = check(next);
	if (bad.length) stop(`Not written. Fix this first:\n  ${bad.join('\n  ')}`);
	writeAtomic(target, json(next));
	writeAtomic(path.join(into, 'plugins/deslop-game/PATTERNS.md'), page(next));
	console.log(`Written in ${into}: ${c.local.join(', ') || 'research date and questions'}. Review the diff before you commit.`);
}

function page(c) {
	const names = { names: 'Names', setting: 'Setting', writing: 'Writing', ui: 'Interface', art2d: '2D art', art3d: '3D art', audio: 'Sound', design: 'Design and feel', store: 'Store page and shipping' };
	const cell = s => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');
	let out = `# What gives an AI game away\n\n${c.patterns.length} patterns, updated ${c.updated}, last research ${c.researched}. Written by \`catalog.mjs render\` from [patterns.json](skills/deslop-game/catalog/patterns.json): edit that one.\n\nNone of them proves that a game was made with AI, and none is a fault by itself. They are the places where somebody should have chosen. "On watch" means that it still needs another independent source.\n`;
	for (const a of AREAS) {
		const found = c.patterns.filter(p => p.area === a);
		if (!found.length) continue;
		out += `\n## ${names[a]}\n\n| Pattern | What you see | Fine when | Sources |\n| --- | --- | --- | --- |\n`;
		for (const p of found) out += `| **${cell(p.title)}**${p.status === 'watch' ? '<br>On watch' : p.status === 'retired' ? '<br>No longer a sign' : ''} | ${cell(p.tell)} | ${cell(p.fine_when)} | ${p.sources.map(s => `[${Object.keys(c.sources).indexOf(s) + 1}](${c.sources[s].url})`).join(' ')} |\n`;
	}
	out += '\n## Sources\n\n' + Object.values(c.sources).map((s, i) => `${i + 1}. [${s.by}](${s.url})${s.date ? `, ${s.date}` : ''}. ${s.says}`).join('\n') + '\n';
	return out;
}

function verify() {
	const c = file ? readJson(file) : load();
	const bad = check(c);
	if (bad.length) stop(bad.join('\n'));
	const tried = c.patterns.reduce((n, p) => n + (p.examples?.hits.length || 0) + (p.examples?.misses.length || 0), 0);
	console.log(`Fine: ${c.patterns.length} patterns, ${Object.keys(c.sources).length} sources, ${tried} examples tried.`);
}

const commands = { sync, status, list, find, add, researched, verdicts, lessons, share, check: verify, render: () => { const text = page(readJson(SHIPPED)); file ? writeAtomic(file, text) : console.log(text); } };
if (!commands[command]) stop(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 14).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
try { await commands[command](); } catch (e) { stop(e.message); }

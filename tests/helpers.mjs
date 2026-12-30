import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SKILL = path.join(ROOT, 'plugins/deslop-game/skills/deslop-game');
export const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'deslop-test-'));
export function run(script, args, env = {}) {
	const r = spawnSync(process.execPath, [path.join(SKILL, 'scripts', script), ...args], { encoding: 'utf8', env: { ...process.env, DESLOP_GAME_HOME: path.join(os.tmpdir(), 'deslop-test-empty'), ...env } });
	return { code: r.status, out: r.stdout + r.stderr };
}
export function scan(folder, args = []) {
	const file = path.join(temp(), 'out.json');
	const r = run('scan.mjs', [folder, `--json=${file}`, ...args]);
	if (r.code) throw new Error(r.out);
	const data = JSON.parse(fs.readFileSync(file, 'utf8'));
	return { ...data, out: r.out, hits: id => data.findings.find(f => f.id === id)?.hits || 0, get: id => data.findings.find(f => f.id === id) };
}
export function write(folder, files) {
	for (const [name, body] of Object.entries(files)) { const f = path.join(folder, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); }
	return folder;
}
export function png(w, h, pixel) {
	const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; };
	const part = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8); out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc(body), body.length + 4); return out; };
	const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
	const raw = Buffer.alloc(h * (w * 4 + 1));
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) Buffer.from(pixel(x, y)).copy(raw, y * (w * 4 + 1) + 1 + x * 4);
	return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', zlib.deflateSync(raw)), part('IEND', Buffer.alloc(0))]);
}
export function wav(seconds, sample, rate = 44100) {
	const n = Math.round(seconds * rate), b = Buffer.alloc(44 + n * 2);
	b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
	for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(sample(i / rate) * 32767))), 44 + i * 2);
	return b;
}

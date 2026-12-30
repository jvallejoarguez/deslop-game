import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { SKILL, png, scan, temp, wav, write } from './helpers.mjs';

const game = name => path.join(SKILL, 'evals', name, 'files/game');
const godot = '[application]\nconfig/name="Test"\n';

test('a generic game shows its defaults', () => {
	const r = scan(game('generic-game'));
	assert.equal(r.game, 'Emberfall: The Last Keeper');
	for (const id of ['default-names', 'lanterns', 'lighthouse-keeper', 'bells-as-props', 'embers', 'sea-by-default', 'two-word-places', 'the-capital-noun', 'title-already-taken', 'over-explaining', 'talking-to-the-prompter', 'not-x-but-y', 'controls-everywhere', 'choice-without-decision', 'brochure-copy', 'striped-card']) assert.ok(r.hits(id) > 0, `${id} not found\n${r.out}`);
});

test('a game with choices of its own is left alone', () => {
	const r = scan(game('chosen-game'));
	assert.deepEqual(r.findings.filter(f => f.hits).map(f => f.id), [], r.out);
	assert.ok(r.get('lanterns').declared >= 1);
	assert.match(r.out, /when it goes out, the last one talking wins/);
});

test('a declared choice covers its own words and places only', () => {
	const dir = write(temp(), { 'mine/a.json': '["The lantern burns"]', 'town/b.json': '["A lantern on the door"]', '.deslop-game.json': '{"declared":[{"id":"lanterns","where":["mine/"],"because":"fuel"}]}' });
	const r = scan(dir);
	assert.equal(r.hits('lanterns'), 1); assert.equal(r.get('lanterns').declared, 1);
});

test('code, paths, keys and notes of the team are not text for the player', () => {
	const dir = write(temp(), { 'a.gd': '# The lantern is old\nvar x = "res://art/lantern_glow"\nprint("lantern lit")\nvar k = "lantern_on"\n', 'b.json': '{"note":"A lantern drawn by hand","text":"Good morning"}', 'docs/c.json': '["Light the lantern"]' });
	const r = scan(dir);
	assert.equal(r.hits('lanterns'), 0, r.out);
});

const block = k => png(32, 32, (x, y) => { const i = Math.floor(x / k) * 3 + Math.floor(y / k) * 5; return [(i * 40) % 200 + 20, (i * 25) % 180, (i * 60) % 160, 255]; });
test('sprites with another pixel size and painted sprites stand out', () => {
	const files = { 'project.godot': godot };
	files['art/big.png'] = block(4);
	files['art/soft.png'] = png(32, 32, (x, y) => [x * 8, y * 8, (x * y) % 255, x % 4 ? 255 : 120]);
	const small = png(32, 32, (x, y) => [[20, 20, 20, 255], [90, 60, 40, 255], [200, 180, 90, 255]][(x + y * 2) % 3]);
	for (let i = 0; i < 10; i++) files[`art/a${i}.png`] = small;
	const r = scan(write(temp(), files));
	assert.equal(r.hits('mixels'), 1, r.out); assert.match(r.get('mixels').examples[0].at, /big/);
	assert.equal(r.hits('soft-pixels'), 1, r.out); assert.match(r.get('soft-pixels').examples[0].at, /soft/);
});

test('a teal and orange cover and a magenta background are seen', () => {
	const r = scan(write(temp(), { 'title_screen.png': png(320, 180, x => x < 200 ? [20, 170, 170, 255] : [230, 130, 30, 255]), 'raw.png': png(64, 64, x => x < 40 ? [255, 0, 255, 255] : [10, 10, 10, 255]) }));
	assert.ok(r.hits('teal') === 1 && r.hits('raw-key-colour') === 1, r.out);
});

const bell = (f, fade) => t => 0.6 * Math.exp(-t * fade) * (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.76 * t));
let seed = 7; const noise = () => (seed = seed * 16807 % 2147483647) / 1073741823 - 1;
test('sounds that ring are told from hits, cloth and voices', () => {
	const files = {};
	for (let i = 0; i < 5; i++) files[`bell${i}.wav`] = wav(1.2, bell(600 + i * 170, 4));
	for (let i = 0; i < 5; i++) files[`hit${i}.wav`] = wav(0.4, t => 0.7 * noise() * Math.exp(-t * 25));
	files['thud.wav'] = wav(0.5, t => 0.8 * Math.sin(2 * Math.PI * 70 * t) * Math.exp(-t * 18));
	files['blip.wav'] = wav(0.08, t => 0.5 * Math.sin(2 * Math.PI * 900 * t));
	const r = scan(write(temp(), files));
	assert.equal(r.facts.sounds.ringing, 5, r.out);
	assert.equal(r.hits('bell-sounds'), 5);
});

test('web looks, contrast and the name of a music generator are seen', () => {
	const css = Array.from({ length: 14 }, (_, i) => `.c${i} { border-radius: 12px; }`).join('\n') + '\n.card { border-left: 4px solid #38bdf8; }\nbody { background: linear-gradient(135deg, #667eea, #764ba2); }\n.dim { color: #777777; background: #999999; }\n.ok { color: #111111; background: #ffffff; }\n';
	const r = scan(write(temp(), { 'index.html': '<h1>Hi there</h1>', 'style.css': css, 'song.mp3': 'ID3 comment made with suno', 'other.mp3': 'ID3 consuno' }));
	for (const id of ['web-page-in-a-game', 'one-radius', 'striped-card', 'purple-gradient', 'undisclosed-music']) assert.ok(r.hits(id), `${id}\n${r.out}`);
	assert.equal(r.hits('grey-on-grey'), 1); assert.equal(r.hits('undisclosed-music'), 1);
});

test('damaged files are counted, not hidden', () => {
	const r = scan(write(temp(), { 'a.png': 'not a picture', 'b.wav': 'nor a sound', 'c.json': '{broken "The lantern"' }));
	assert.match(r.out, /1 PNG, 1 WAV/);
});

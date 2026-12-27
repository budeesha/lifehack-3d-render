// One command for every step around a loop. Works in PowerShell, Command Prompt and bash.
//   node tools/loop.mjs day [YYYY-MM-DD]     which loops are still to do (default: tomorrow, US Eastern)
//   node tools/loop.mjs start <episode>      go to the branch claude/<episode>, from the newest main if it is new
//   node tools/loop.mjs send "<message>"     check, commit and push the loop's own files
//   node tools/loop.mjs wait [minutes]       wait for GitHub's result (default 9) and download it to results/
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const REPO = 'https://github.com/budeesha/lifehack-3d-render';
const [cmd, arg] = process.argv.slice(2);
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trimEnd();
const has = (...a) => spawnSync('git', a, { stdio: 'ignore' }).status === 0;
const stop = (text, code = 1) => { console.log(text); process.exit(code); };
const EPISODE = /^[a-z0-9-]{1,40}$/;
const OWN = ['public/loops', 'loops', 'posts', 'used-loops.md', 'loop-request.json'];

async function get(tag, name) {
  const r = await fetch(`${REPO}/releases/download/${tag}/${name}`).catch(() => null);
  return r?.ok ? Buffer.from(await r.arrayBuffer()) : null;
}

if (cmd === 'day') {
  const tomorrow = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(Date.now() + 864e5));
  const day = arg ?? tomorrow;
  if (!/^20\d\d-\d\d-\d\d$/.test(day)) stop('The date must look like 2027-01-05');
  git('fetch', '-q', '--prune', 'origin', '+refs/heads/*:refs/remotes/origin/*');
  for (const n of [1, 2]) {
    const e = `${day}-loop${n}`, branch = `origin/claude/${e}`;
    const state = has('cat-file', '-e', `${branch}:posts/${e}.json`) ? 'HANDED OVER, nothing to do'
      : await get(`video-${e}`, 'status.json') ? 'video finished, hand it over (step 6)'
      : has('rev-parse', '-q', '--verify', branch) ? 'started, continue on its branch' : 'to do';
    console.log(`${e}: ${state}`);
  }
} else if (cmd === 'start') {
  if (!EPISODE.test(arg ?? '')) stop('Give the episode, like 2027-01-05-loop1');
  if (git('status', '--porcelain')) stop('There are changes that are not saved. Send or undo them first:\n' + git('status', '--short'));
  git('config', 'user.name', 'loop maker'); git('config', 'user.email', 'actions@users.noreply.github.com');
  git('fetch', '-q', '--prune', 'origin', '+refs/heads/*:refs/remotes/origin/*');
  const b = `claude/${arg}`, remote = has('rev-parse', '-q', '--verify', `origin/${b}`);
  if (has('rev-parse', '-q', '--verify', `refs/heads/${b}`)) { git('checkout', '-q', b); if (remote) git('merge', '-q', '--ff-only', `origin/${b}`); }
  else git('checkout', '-q', '--no-track', '-b', b, remote ? `origin/${b}` : 'origin/main');
  console.log(`On ${b}. Last commit: ${git('log', '-1', '--format=%s')}`);
} else if (cmd === 'send') {
  const b = git('branch', '--show-current');
  if (!b.startsWith('claude/')) stop('Not on a loop branch. Run: node tools/loop.mjs start <episode>');
  if (!arg) stop('Give a short message in quotes');
  if (!/@users\.noreply\.github\.com$/.test(git('config', 'user.email'))) stop('The commit address is private. Run start again, it sets a public one.');
  git('add', '-A', '--', ...OWN.filter(p => existsSync(p)));
  const files = git('diff', '--cached', '--name-only').split('\n').filter(Boolean);
  for (const f of files.filter(existsSync)) {
    if (f.endsWith('.json')) JSON.parse(readFileSync(f, 'utf8'));
    if (f.endsWith('.js') && spawnSync(process.execPath, ['--check', f], { stdio: 'inherit' }).status) stop(`${f} has a mistake`);
  }
  const other = git('status', '--porcelain').split('\n').filter(l => l && !/^[AMDR] /.test(l));
  if (other.length) console.log('Not sent, because they are not the loop\'s own files:\n' + other.join('\n'));
  if (files.length) git('commit', '-q', '-m', arg);
  git('push', '-q', '-u', 'origin', b);
  console.log(`Sent to ${b}: ${files.join(', ') || 'nothing new'}`);
  if (files.includes('loop-request.json')) console.log('GitHub is working. Now run: node tools/loop.mjs wait');
} else if (cmd === 'wait') {
  const sha = git('rev-parse', 'HEAD'), tag = `run-${sha}`, end = Date.now() + (Number(arg) || 9) * 60e3;
  if (!git('diff', '--name-only', 'HEAD~1', 'HEAD').split('\n').includes('loop-request.json'))
    stop('The last commit did not change loop-request.json, so GitHub is not rendering it. Raise "round" and send.');
  for (;;) {
    const status = await get(tag, 'status.json');
    if (status) {
      rmSync('results', { recursive: true, force: true }); mkdirSync('results');
      writeFileSync('results/status.json', status); console.log(status.toString());
      for (const f of ['log.txt', 'sheet.jpg', 'full.jpg', 'contact.jpg', 'video.mp4']) {
        const data = await get(tag, f);
        if (data) { writeFileSync(`results/${f}`, data); console.log(f === 'video.mp4' ? `VIDEO ${REPO}/releases/download/${tag}/${f}` : `results/${f}`); }
      }
      if (JSON.parse(status).result === 'success') process.exit(0);
      stop('The run FAILED:\n' + (existsSync('results/log.txt') ? readFileSync('results/log.txt', 'utf8').split('\n').slice(-30).join('\n') : 'no log'));
    }
    if (Date.now() > end) stop(`Still waiting for ${tag}. Run this again.`, 2);
    await new Promise(r => setTimeout(r, 15e3));
    console.log('waiting');
  }
} else stop('Use: day, start <episode>, send "<message>" or wait');

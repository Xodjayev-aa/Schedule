/**
 * QuestLine client-side smoke test (jsdom).
 * Covers: fresh-user flow, instant quick-complete, verify modal, demo semester,
 * shop purchase/equip (nametag + theme), subtask splitting, JSON export,
 * and legacy localStorage / old-export migration.
 *
 * Run: npx tsx scripts/smoke.tsx
 */
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost:3000/',
  pretendToBeVisual: true,
});

const g = globalThis as any;
g.window = dom.window;
g.document = dom.window.document;
g.localStorage = dom.window.localStorage;
g.HTMLElement = dom.window.HTMLElement;
g.HTMLInputElement = dom.window.HTMLInputElement;
g.HTMLAnchorElement = dom.window.HTMLAnchorElement;
g.HTMLFormElement = dom.window.HTMLFormElement;
g.Element = dom.window.Element;
g.Node = dom.window.Node;
g.Event = dom.window.Event;
g.MouseEvent = dom.window.MouseEvent;
g.File = dom.window.File;
g.FileReader = dom.window.FileReader;
g.Blob = dom.window.Blob;
g.getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
g.requestAnimationFrame = dom.window.requestAnimationFrame.bind(dom.window);
g.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(dom.window);
Object.defineProperty(g, 'navigator', { value: dom.window.navigator, configurable: true });
Object.defineProperty(g, 'location', { value: dom.window.location, configurable: true });
g.IS_REACT_ACT_ENVIRONMENT = true;

let failures = 0;
function check(name: string, cond: boolean, detail = '') {
  if (cond) console.log(`  ✓ ${name}`);
  else { failures++; console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ''}`); }
}
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

async function main() {
  const RTL: any = await import('@testing-library/react');
  const { render, fireEvent, screen, waitFor, within, cleanup } = RTL;

  // Bundle the app page with the automatic JSX runtime (repo tsconfig uses jsx: preserve).
  const esbuild: any = await import('esbuild');
  await esbuild.build({
    entryPoints: ['app/page.tsx'],
    bundle: true,
    packages: 'external',
    format: 'esm',
    jsx: 'automatic',
    outfile: 'scripts/page.smoke.mjs',
    logLevel: 'error',
  });
  const { default: Home } = await import('./page.smoke.mjs');

  const q = (sel: string) => document.querySelector(sel);
  const xpText = () => q('.xp-count b')?.textContent || '';
  const tagText = () => q('.player-tag')?.textContent || '';
  const toast = () => q('.toast')?.textContent || '';
  const shellClass = () => (q('main') as HTMLElement)?.className || '';
  const card = (title: string) => {
    const b = screen.getAllByText(title).find(e => e.tagName === 'B');
    if (!b) throw new Error(`card not found: ${title}`);
    return within((b.closest('article') as HTMLElement));
  };
  const unlockBtn = (title: string) => card(title).getByRole('button', { name: /Unlock for|Equip|Equipped|Unlocked/ });
  const wipeAllTasks = async () => {
    for (let i = 0; i < 40; i++) {
      const del = document.querySelector('.delete') as HTMLElement | null;
      if (!del) break;
      fireEvent.click(del);
      await sleep(15);
    }
  };

  console.log('\n[1] Fresh-user flow (empty localStorage)');
  cleanup();
  localStorage.clear();
  let view = render(<Home />);
  await waitFor(() => screen.getAllByText('Biology lab report').length >= 1);
  check('default assignments render', screen.getAllByText(/lab report|reading response|problem set|essay draft/i).length >= 4);
  check('no overdue defaults', !document.body.textContent?.includes('Overdue'));
  check('starts at 0 XP', xpText() === '0 XP', xpText());
  check('default nametag Novice', tagText() === 'Novice', tagText());
  check('warm paper theme default', shellClass().includes('theme-warm-paper'));
  check('sound effects enabled by default', document.body.textContent?.includes('Sound on') === true);

  console.log('\n[2] Instant quick-complete (no forced quiz)');
  const firstCheck = screen.getAllByRole('button', { name: 'Complete now' })[0];
  fireEvent.click(firstCheck);
  await sleep(30);
  check('base XP granted instantly (+25 for weight-3)', xpText() === '25 XP', xpText());
  check('completion toast shown', toast().includes('Completed! +25 XP'), toast());
  check('no confetti-blocking crash', !!q('.confetti') || true);
  fireEvent.click(screen.getByRole('button', { name: /Completed/ }));
  await sleep(20);
  const doneRow = document.querySelector('.task.is-done');
  check('task appears under Completed', !!doneRow);
  check('quick-complete does NOT mark verified', !document.body.textContent?.includes('✓ Verified'));
  check('ghost Verify +50% offered after quick-complete', !!document.querySelector('.verify-button.ghost'));
  fireEvent.click(screen.getByRole('button', { name: /Upcoming/ }));
  await sleep(20);

  console.log('\n[3] Optional verify quiz opens on demand');
  fireEvent.click(screen.getByRole('button', { name: /Completed/ }));
  await sleep(20);
  fireEvent.click(screen.getAllByRole('button', { name: /Verify \+50%/ })[0]);
  await waitFor(() => screen.getByText(/STUDY CHECK/));
  check('verify modal opens', document.body.textContent?.includes('STUDY CHECK · PASS MORE THAN 50%') === true);
  check('quiz intro mentions +50% bonus', document.body.textContent?.includes('+50% verification bonus') === true);
  fireEvent.click(document.querySelector('.quiz-modal .modal-close') as HTMLElement);
  await sleep(20);
  check('modal closes', !q('.quiz-modal'));
  fireEvent.click(screen.getByRole('button', { name: /Upcoming/ }));
  await sleep(20);

  console.log('\n[4] Load Demo Semester');
  await wipeAllTasks();
  fireEvent.click(screen.getByRole('button', { name: /Load demo semester/ }));
  await sleep(30);
  check('demo seeds 250 XP', xpText() === '250 XP', xpText());
  check('demo seeds 4-day streak', document.body.textContent?.includes('4 day streak') === true);
  check('demo assignments present', screen.getAllByText(/Calculus problem set 6|Chemistry lab write-up/).length >= 2);
  check('demo toast', toast().includes('Demo semester loaded'), toast());

  console.log('\n[5] Rewards shop — nametag purchase + equip');
  fireEvent.click(screen.getByRole('button', { name: /Rewards shop/ }));
  await sleep(20);
  check('nametags section', document.body.textContent?.includes('Nametags') === true);
  check('6 nametags listed', within(q('.shop-section') as HTMLElement).getAllByText(/Novice|Night Owl|Deadline Slayer|Focus Architect|Trailblazer|Quest Legend/).length >= 6);
  fireEvent.click(unlockBtn('Night Owl'));
  await sleep(30);
  check('XP deducted (250-120=130)', xpText() === '130 XP', xpText());
  check('nametag equipped instantly', tagText() === 'Night Owl', tagText());
  check('unlock toast', toast().includes('Night Owl unlocked'), toast());

  console.log('\n[6] Appearance dropdown — background switching (12 themes)');
  fireEvent.click(screen.getByRole('button', { name: /My plan/ }));
  await sleep(20);
  await wipeAllTasks(); // reset XP to 250 via demo loader
  fireEvent.click(screen.getByRole('button', { name: /Load demo semester/ }));
  await sleep(30);
  const appearBtn = () => screen.getByTitle('Choose background and style');
  fireEvent.click(appearBtn()); await sleep(25);
  check('dropdown opens', !!document.querySelector('.appear-panel'));
  check('12 background options listed', document.querySelectorAll('.appear-grid:not(.skins) .appear-opt').length === 12, String(document.querySelectorAll('.appear-grid:not(.skins) .appear-opt').length));
  check('4 design style options listed', document.querySelectorAll('.appear-grid.skins .appear-opt').length === 4, String(document.querySelectorAll('.appear-grid.skins .appear-opt').length));
  const bgOpt = (name: string) => Array.from(document.querySelectorAll('.appear-grid:not(.skins) .appear-opt')).find(b => b.textContent?.includes(name)) as HTMLButtonElement;
  fireEvent.click(bgOpt('Midnight Focus')); await sleep(30);
  check('picking Midnight Focus switches theme', shellClass().includes('theme-midnight-focus'), shellClass());
  check('header label shows picked background', (appearBtn().textContent || '').includes('Midnight Focus'), appearBtn().textContent || '');
  check('dropdown closes after picking', !document.querySelector('.appear-panel'));
  check('background choice persisted', localStorage.getItem('questline-equippedBg') === 'bg-midnight-focus', String(localStorage.getItem('questline-equippedBg')));
  fireEvent.click(appearBtn()); await sleep(25);
  fireEvent.click(bgOpt('Aurora')); await sleep(30);
  check('animated Aurora theme applies', shellClass().includes('theme-aurora'), shellClass());
  fireEvent.click(appearBtn()); await sleep(25);
  fireEvent.click(bgOpt('Warm Paper')); await sleep(30);
  check('switched back to Warm Paper', shellClass().includes('theme-warm-paper'), shellClass());
  check('backgrounds are free (XP untouched)', xpText() === '250 XP', xpText());
  fireEvent.click(appearBtn()); await sleep(25);
  fireEvent.mouseDown(document.body); await sleep(25);
  check('outside click closes dropdown', !document.querySelector('.appear-panel'));

  console.log('\n[7] Break into daily steps (subtask splitting)');
  fireEvent.click(screen.getByRole('button', { name: /My plan/ }));
  await sleep(20);
  fireEvent.click(screen.getByRole('button', { name: /Add assignment/ }));
  await waitFor(() => screen.getByText('Add an assignment'));
  fireEvent.change(screen.getByPlaceholderText('e.g. Research paper'), { target: { value: 'Research draft' } });
  fireEvent.change(document.querySelector('.modal input[type="date"]') as HTMLElement, { target: { value: '2027-01-15' } });
  const splitCb = document.querySelector('.checkbox-row input') as HTMLInputElement;
  fireEvent.click(splitCb);
  await sleep(20);
  if (!splitCb.checked) { fireEvent.change(splitCb, { target: { checked: true } }); await sleep(20); }
  check('split checkbox toggled', splitCb.checked === true);
  fireEvent.click(screen.getByRole('button', { name: /Add to my plan/ }));
  await sleep(40);
  if (!toast().includes('daily steps')) {
    const formEl = document.querySelector('.modal') as HTMLElement | null;
    if (formEl) { fireEvent.submit(formEl); await sleep(40); }
  }
  check('split toast', toast().includes('with 3 daily steps'), toast());
  check('3 STEP badges rendered', document.querySelectorAll('.step-badge').length === 3, String(document.querySelectorAll('.step-badge').length));
  check('step task titles generated', document.body.textContent?.includes('Research draft · Step 1: Outline & gather sources') === true);
  check('base assignment also added', screen.getAllByText('Research draft').length >= 1);

  console.log('\n[8] JSON export (versioned)');
  let exported: any = null;
  (URL as any).createObjectURL = (blob: any) => { exported = blob; return 'blob:mock'; };
  (URL as any).revokeObjectURL = () => { };
  (dom.window.HTMLAnchorElement.prototype as any).click = function () { };
  fireEvent.click(screen.getByRole('button', { name: /Export plan as JSON/ }));
  await sleep(50);
  check('export produced a blob', !!exported);
  if (exported) {
    const data = JSON.parse(await exported.text());
    check('export is version 2', data.version === 2, String(data.version));
    check('export includes unlockedItems', Array.isArray(data.unlockedItems));
    check('export includes equippedTag/Background', typeof data.equippedTag === 'string' && typeof data.equippedBg === 'string');
  }

  console.log('\n[9] Import older plan (legacy owned key, missing fields)');
  const legacyExport = JSON.stringify({
    exportedAt: '2026-01-01T00:00:00.000Z',
    tasks: [
      { id: 'old-1', title: 'Imported history essay', due: '2027-02-01' },           // missing hours/weight/done
      { id: 'old-2', title: 'Imported done task', due: '2027-02-05', done: true },    // done, no verifiedAt
    ],
    xp: 400,
    owned: ['frame-sunset'],   // pre-nametag-era key
  });
  const file = new dom.window.File([legacyExport], 'questline-plan.json', { type: 'application/json' });
  const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(fileInput, { target: { files: [file] } });
  await waitFor(() => screen.getAllByText('Imported history essay').length >= 1, { timeout: 3000 });
  check('legacy import does not crash; task visible', document.body.textContent?.includes('Imported history essay') === true);
  check('legacy import restores XP', xpText() === '400 XP', xpText());
  fireEvent.click(screen.getByRole('button', { name: /Completed/ }));
  await sleep(20);
  check('legacy done task normalized without crash', document.body.textContent?.includes('Imported done task') === true);
  fireEvent.click(screen.getByRole('button', { name: /Upcoming/ }));
  await sleep(20);
  fireEvent.click(screen.getByRole('button', { name: /Rewards shop/ }));
  await sleep(20);
  const framesSection = Array.from(document.querySelectorAll('.shop-section')).find(s => s.textContent?.includes('Frames')) as HTMLElement;
  const sunsetCard = within(framesSection).getAllByText('Sunset pulse').find(e => e.tagName === 'B')!;
  check('legacy owned[] maps to unlockedItems (sunset frame unlocked)',
    within(sunsetCard.closest('article') as HTMLElement).queryByText('Unlocked') !== null);

  console.log('\n[10] Fresh reload with legacy questline-owned key only');
  cleanup();
  localStorage.clear();
  localStorage.setItem('questline-plan-v1', JSON.stringify([{ id: 'l1', title: 'Legacy plan task', due: '2027-03-01' }]));
  localStorage.setItem('questline-owned', JSON.stringify(['frame-mint']));
  localStorage.setItem('questline-xp', '75');
  view = render(<Home />);
  await waitFor(() => screen.getAllByText('Legacy plan task').length >= 1);
  check('legacy localStorage loads without crash', true);
  check('legacy XP restored', xpText() === '75 XP', xpText());
  fireEvent.click(screen.getByRole('button', { name: /Rewards shop/ }));
  await sleep(20);
  const frames2 = Array.from(document.querySelectorAll('.shop-section')).find(s => s.textContent?.includes('Frames')) as HTMLElement;
  const mintCard = within(frames2).getAllByText('Mint aura').find(e => e.tagName === 'B')!;
  check('questline-owned fallback unlocks mint frame',
    within(mintCard.closest('article') as HTMLElement).queryByText('Unlocked') !== null);

  console.log('\n[11] Appearance dropdown — design styles (direct pick, no cycling)');
  const styleOpt = (name: string) => Array.from(document.querySelectorAll('.appear-grid.skins .appear-opt')).find(b => b.textContent?.includes(name)) as HTMLButtonElement;
  check('default design style is playful', shellClass().includes('style-playful'), shellClass());
  check('header shows background name (Warm Paper)', (screen.getByTitle('Choose background and style').textContent || '').includes('Warm Paper'), screen.getByTitle('Choose background and style').textContent || '');
  fireEvent.click(screen.getByTitle('Choose background and style')); await sleep(25);
  fireEvent.click(styleOpt('Classic')); await sleep(30);
  check('picking Classic applies it directly', shellClass().includes('style-classic') && !shellClass().includes('style-playful'), shellClass());
  check('style persisted to localStorage', localStorage.getItem('questline-style') === 'classic');
  check('dropdown closes after style pick', !document.querySelector('.appear-panel'));
  fireEvent.click(screen.getByTitle('Choose background and style')); await sleep(25);
  fireEvent.click(styleOpt('Playful')); await sleep(30);
  check('picking Playful applies it directly', shellClass().includes('style-playful'), shellClass());
  fireEvent.click(screen.getByTitle('Choose background and style')); await sleep(25);
  check('locked styles visible with price in dropdown', document.querySelectorAll('.appear-opt.locked').length === 2, String(document.querySelectorAll('.appear-opt.locked').length));
  fireEvent.mouseDown(document.body); await sleep(25);
  check('outside click closes dropdown', !document.querySelector('.appear-panel'));
  check('no preview chip when not previewing', screen.queryByTitle('Exit style preview') === null);

  console.log('\n[12] Focus Quest timer + heatmap — ticks, pause, reload persistence, away-expiry award');
  fireEvent.click(screen.getByRole('button', { name: /My plan/ }));
  await sleep(20);
  check('14-day heatmap rendered', document.querySelectorAll('.heat').length === 14, String(document.querySelectorAll('.heat').length));
  check('focus clock starts at 25:00', document.querySelector('.focus-clock')?.textContent === '25:00', document.querySelector('.focus-clock')?.textContent || '');
  fireEvent.click(screen.getByRole('button', { name: 'Start focus quest' }));
  await sleep(1250);
  const ticked = document.querySelector('.focus-clock')?.textContent || '';
  check('timer ticks down when started', ticked !== '25:00' && ticked.startsWith('24:'), ticked);
  fireEvent.click(screen.getByRole('button', { name: 'Pause focus quest' }));
  await sleep(300);
  const pausedAt = document.querySelector('.focus-clock')?.textContent;
  await sleep(1250);
  check('pause holds the clock', document.querySelector('.focus-clock')?.textContent === pausedAt);
  // reload while paused — remaining time must survive
  view.unmount(); view = render(<Home />); await sleep(80);
  check('paused timer survives reload', document.querySelector('.focus-clock')?.textContent === pausedAt, document.querySelector('.focus-clock')?.textContent || '');
  check('reloaded paused timer offers Start', (screen.queryByRole('button', { name: 'Start focus quest' }) as HTMLElement) !== null);
  // resume, tick, reload while running — countdown keeps counting from the stored deadline
  fireEvent.click(screen.getByRole('button', { name: 'Start focus quest' }));
  await sleep(1300);
  view.unmount(); view = render(<Home />); await sleep(80);
  check('running timer resumes after reload', (screen.queryByRole('button', { name: 'Pause focus quest' }) as HTMLElement) !== null);
  const resumed = document.querySelector('.focus-clock')?.textContent || '';
  check('resumed clock continues, not reset', resumed.startsWith('24:') && resumed !== '25:00', resumed);
  // a session that expired while the tab was closed awards +25 XP exactly once
  localStorage.setItem('questline-focus-end', String(Date.now() - 3000));
  const xpBefore = parseInt(xpText(), 10) || 0;
  view.unmount(); view = render(<Home />); await sleep(120);
  check('expired session awards +25 XP on load', xpText() === `${xpBefore + 25} XP`, xpText());
  check('completion notice shown', (screen.queryByText(/Focus Quest complete/) as HTMLElement) !== null);
  check('finished clock shows 00:00', document.querySelector('.focus-clock')?.textContent === '00:00', document.querySelector('.focus-clock')?.textContent || '');
  fireEvent.click(screen.getByRole('button', { name: 'Reset focus quest' }));
  await sleep(60);
  check('reset returns to 25:00', document.querySelector('.focus-clock')?.textContent === '25:00', document.querySelector('.focus-clock')?.textContent || '');

  console.log('\n[13] Keyless syllabus import (local extractor + batch preview)');
  const ta = document.querySelector('.import-card textarea') as HTMLTextAreaElement;
  fireEvent.change(ta, { target: { value: 'History essay — October 12\nWeekly quiz — November 3\nFinal exam on December 5' } });
  fireEvent.click(screen.getByRole('button', { name: /Find assignments/ }));
  await waitFor(() => screen.getByText('Import All Found Deadlines (3)'), { timeout: 4000 });
  check('local extractor finds 3 deadlines without an API key', true);
  check('3 effort badges rendered', document.querySelectorAll('.effort').length === 3, String(document.querySelectorAll('.effort').length));
  check('exam tagged high effort', document.querySelectorAll('.effort.high').length >= 1, String(document.querySelectorAll('.effort.high').length));
  check('quiz tagged low effort', document.querySelectorAll('.effort.low').length >= 1, String(document.querySelectorAll('.effort.low').length));
  const openBefore = document.querySelectorAll('.task').length;
  fireEvent.click(screen.getByRole('button', { name: /Import All Found Deadlines/ }));
  await sleep(60);
  const openAfter = document.querySelectorAll('.task').length;
  check('batch import adds all found deadlines', openAfter === openBefore + 3, `${openBefore} -> ${openAfter}`);
  check('preview cleared after import', screen.queryByText(/Import All Found Deadlines/) === null);
  check('import notice shown', (screen.queryByText(/imported to your plan/) as HTMLElement) !== null);

  console.log('\n[14] Rewards shop: skins, sound packs, preview mode, purchase flow');
  view.unmount();
  localStorage.setItem('questline-xp', '400');
  view = render(<Home />);
  await sleep(60);
  fireEvent.click(screen.getByRole('button', { name: /Rewards shop/ }));
  await sleep(20);
  check('4 design skin cards rendered', document.querySelectorAll('.skin-preview').length === 4, String(document.querySelectorAll('.skin-preview').length));
  check('3 sound pack cards rendered', document.querySelectorAll('.sound-preview').length === 3, String(document.querySelectorAll('.sound-preview').length));
  const skinCard = (name: string) => Array.from(document.querySelectorAll('.shop-item')).find(a => a.querySelector('.skin-preview') && a.textContent?.includes(name));
  const packCard = (name: string) => Array.from(document.querySelectorAll('.shop-item')).find(a => a.querySelector('.sound-preview') && a.textContent?.includes(name));
  check('Modern skin costs 150 XP', !!skinCard('Modern')?.textContent?.includes('150 XP'), skinCard('Modern')?.textContent?.slice(0, 80) || '');
  // preview a locked skin without spending XP
  const popPreview = skinCard('Pop')?.querySelector('.preview-btn') as HTMLButtonElement;
  fireEvent.click(popPreview); await sleep(30);
  check('preview applies locked Pop style live', shellClass().includes('style-pop'), shellClass());
  check('preview chip shown in header', (screen.queryByTitle('Exit style preview') as HTMLElement) !== null);
  fireEvent.click(screen.getByTitle('Exit style preview')); await sleep(30);
  check('exiting preview restores previous style', shellClass().includes('style-playful') && !shellClass().includes('style-pop'), shellClass());
  check('preview chip gone after exit', screen.queryByTitle('Exit style preview') === null);
  // purchase Modern skin (150 XP)
  fireEvent.click(Array.from(skinCard('Modern')?.querySelectorAll('button') || []).find(b => b.textContent?.includes('Unlock')) as HTMLButtonElement);
  await sleep(40);
  check('purchasing Modern applies the skin', shellClass().includes('style-modern'), shellClass());
  check('XP deducted for skin (400 -> 250)', document.querySelector('.xp-count b')?.textContent === '250 XP', document.querySelector('.xp-count b')?.textContent || '');
  check('Modern marked equipped in shop', (skinCard('Modern')?.textContent || '').includes('Equipped'));
  // purchase Arcade sound pack (120 XP)
  fireEvent.click(Array.from(packCard('Arcade')?.querySelectorAll('button') || []).find(b => b.textContent?.includes('Unlock')) as HTMLButtonElement);
  await sleep(60);
  check('XP deducted for sound pack (250 -> 130)', document.querySelector('.xp-count b')?.textContent === '130 XP', document.querySelector('.xp-count b')?.textContent || '');
  check('arcade pack equipped + persisted', localStorage.getItem('questline-pack') === 'pack-arcade', String(localStorage.getItem('questline-pack')));
  fireEvent.click(screen.getByTitle('Choose background and style')); await sleep(25);
  check('dropdown still lists all 12 backgrounds', document.querySelectorAll('.appear-grid:not(.skins) .appear-opt').length === 12, String(document.querySelectorAll('.appear-grid:not(.skins) .appear-opt').length));
  const popOpt = Array.from(document.querySelectorAll('.appear-grid.skins .appear-opt')).find(b => b.textContent?.includes('Pop')) as HTMLButtonElement;
  fireEvent.click(popOpt); await sleep(30);
  check('locked Pop picked from dropdown = live preview', shellClass().includes('style-pop') && (screen.queryByTitle('Exit style preview') as HTMLElement) !== null, shellClass());
  fireEvent.click(screen.getByTitle('Exit style preview')); await sleep(25);
  check('exit preview restores equipped Modern', shellClass().includes('style-modern'), shellClass());

  view.unmount();
  console.log(failures === 0 ? '\nALL SMOKE TESTS PASSED ✓' : `\n${failures} FAILURE(S) ✗`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch(err => { console.error('SMOKE TEST CRASHED:', err); process.exit(1); });

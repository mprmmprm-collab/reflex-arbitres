import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('app.js', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');

const failures = [];
const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) failures.push('Duplicate HTML ids: ' + [...new Set(duplicates)].join(', '));

const idSet = new Set(ids);
const referencedIds = new Set([
  ...[...js.matchAll(/\$\(['"]#([A-Za-z][\w:-]*)['"]\)/g)].map(match => match[1]),
  ...[...js.matchAll(/\$id\(['"]([A-Za-z][\w:-]*)['"]\)/g)].map(match => match[1]),
  ...[...js.matchAll(/getElementById\(['"]([A-Za-z][\w:-]*)['"]\)/g)].map(match => match[1])
]);
const missing = [...referencedIds].filter(id => !idSet.has(id));
if (missing.length) failures.push('JavaScript references missing HTML ids: ' + missing.join(', '));

const pages = [...html.matchAll(/<section\b[^>]*id=["']page-([^"']+)["'][^>]*>/g)].map(match => match[1]);
for (const page of pages) {
  if (!html.includes('data-page="' + page + '"') && !html.includes("data-page='" + page + "'")) {
    failures.push('Page has no navigation data-page target: ' + page);
  }
}
if (!html.includes('id="refLogForm"') || !js.includes('initRefereeLog();')) failures.push('Arbitration log is not wired.');
if (!html.includes('id="feedResults"') || !js.includes('initAutomaticFeed();')) failures.push('Automatic feed is not wired.');
if (!html.includes('id="feedRegionFilter"') || !js.includes('reflexRegionForDepartment(c.department)')) failures.push('Regional club filter is not wired.');
if (!/app\.js\?v=29/.test(html) || !/style\.css\?v=25/.test(html)) failures.push('Asset cache-busting versions are not aligned.');
if (!/reflex-handball-v30/.test(sw)) failures.push('Service worker cache version is not V30.');
if (!css.includes('.ref-log-layout')) failures.push('Arbitration log styles are missing.');
if (!html.includes('id="dataSectionMenu"') || !js.includes('initDataSectionMenu();') || !/id="dataMenuToggle"[^>]*aria-controls="dataMenuPanel"/.test(html) || !/id="dataMenuPanel"[^>]*hidden/.test(html)) failures.push('Data Lab dropdown controls are not wired.');
if (!js.includes("toggle.addEventListener('click'") || !js.includes("event.key==='Escape'") || !js.includes("document.addEventListener('click'")) failures.push('Data Lab dropdown open, close or keyboard handlers are missing.');
const menuLinks = [...html.matchAll(/<a\b([^>]*data-data-target="([^"]+)"[^>]*)>/g)];
for (const match of menuLinks) {
  const attrs = match[1], target = match[2];
  if (!idSet.has(target)) failures.push('Data menu target does not exist: ' + target);
  if (!attrs.includes('href="#' + target + '"')) failures.push('Data menu href does not match target: ' + target);
}
if (!html.includes('data-menu-action="downloadTemplate"') || !html.includes('data-menu-action="exportData"')) failures.push('Data menu actions are missing.');
if ((html.match(/class="data-menu-column"/g)||[]).length !== 4) failures.push('Data Lab navigation must contain four columns.');
if ((html.match(/class="data-menu-column"/g)||[]).length !== 4) failures.push('Data Lab navigation must contain four FFHandball-style columns.');
if (!html.includes('data-menu-column') || !css.includes('grid-template-columns:repeat(4,minmax(0,1fr))')) failures.push('Four-column mega-menu layout is missing.');
if (!html.includes('id="decisionScenario"') || !js.includes('initDecisionLab();')) failures.push('Decision Lab is not wired.');
if (!html.includes('id="refLogTrend"') || !js.includes('refLogTrend')) failures.push('Arbitration competency trends are not wired.');
if (!js.includes('function showAutomaticRecord') || !js.includes('RENCONTRES DU CLUB DANS LE FLUX')) failures.push('Relational club and competition profiles are missing.');

if (failures.length) {
  console.error('REFLEX validation failed:');
  for (const failure of failures) console.error(' - ' + failure);
  process.exit(1);
}
console.log('REFLEX validation passed: ' + ids.length + ' unique ids, ' + referencedIds.size + ' JS id references, ' + pages.length + ' pages.');

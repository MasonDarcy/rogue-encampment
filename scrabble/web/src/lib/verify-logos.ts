/**
 * Checks for the team marks.
 *
 * The art is plain data, so it can be validated and previewed in a terminal
 * rather than guessed at in a browser: every club present, every grid the right
 * shape, nothing accidentally blank, and no cell referring to a colour the logo
 * never defined.
 *
 *   npx tsx packages/web/src/lib/verify-logos.ts [ABBR ...]
 */
import { LOGO_SIZE, hasTeamLogo, logoAbbreviations, teamLogo } from './team-logos.js';
const MLB = ['ARI','ATH','ATL','BAL','BOS','CHC','CIN','CLE','COL','CWS','DET','HOU','KC','LAA','LAD','MIA','MIL','MIN','NYM','NYY','PHI','PIT','SD','SEA','SF','STL','TB','TEX','TOR','WSH'];
let bad = 0;
for (const t of MLB) {
  if (!hasTeamLogo(t)) { console.log(`  MISSING ${t}`); bad++; continue; }
  const l = teamLogo(t);
  if (l.art.length !== LOGO_SIZE) { console.log(`  ${t}: ${l.art.length} rows, expected ${LOGO_SIZE}`); bad++; }
  const wrong = l.art.filter((r) => r.length !== LOGO_SIZE);
  if (wrong.length) { console.log(`  ${t}: ${wrong.length} rows are not ${LOGO_SIZE} wide (e.g. ${wrong[0]!.length})`); bad++; }
  const lit = l.art.join('').split('').filter((c) => c === '#' || c === '+').length;
  const density = lit / (LOGO_SIZE * LOGO_SIZE);
  if (density < 0.06) { console.log(`  ${t}: nearly blank (${(density*100).toFixed(0)}% lit)`); bad++; }
  const usesAccent = l.art.join('').includes('+');
  if (usesAccent && !l.accent) { console.log(`  ${t}: uses '+' but has no accent colour`); bad++; }
}
// Preview: the marks are plain data, so they can be shown as text art — the
// cheapest way to tell a recognisable letterform from a smudge.
const preview = process.argv.slice(2).length
  ? process.argv.slice(2).map((a) => a.toUpperCase())
  : ['NYY', 'DET', 'SF', 'TOR'];

for (const t of preview) {
  const l = teamLogo(t);
  console.log(
    `\n  ${t}  field ${l.background}  mark ${l.mark}${l.accent ? `  accent ${l.accent}` : ''}`,
  );
  for (const row of l.art) {
    console.log('    ' + row.split('.').join(' '));
  }
}

console.log(`\n${logoAbbreviations().length} logos defined, ${MLB.length} clubs required`);
console.log(bad === 0 ? 'all logos are well-formed' : `${bad} problem(s)`);
if (bad) process.exit(1);

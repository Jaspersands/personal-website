// Pages that are not articles: the real history, red-link pages, all pages, recent changes, log in, search.
export const PICK = `Say full-time roles from July 2027
Link ftalgo on PyPI and its Zenodo DOI (#2)
Light theme by default on both pages; keep the hero caption's arrow with its link
Hero: drop the zoom row, replay button and hotkey list
Fabric: do not start the scheduler while the document is hidden
Add the fabric: live surface-code patches that zoom out on scroll
Host the compression project at jaspersands.com/llmcompression
Fix a scrambled PDF text layer that hid every bullet from parsers
Label the LLM compression PDF a write-up, not a paper
Sharpen the threshold numbers with larger codes and more shots
Re-measure the threshold with exact MWPM and sanity-check it
Drop drafts/ from gitignore now that the folder is removed
Remove AI-generated placeholder images
Scope WashU campus photo margin to washu-photo-wrapper to fix triathlon photo spacing
Increase washu-photo desktop margin-top to 52rem to align it next to WashU card
Add responsive margin-top of 30rem to washu-photo-wrapper to push it next to WashU card on desktop
Reposition Columbia MS Thesis Research to the top of Columbia's card and remove 'physically'
Relocate Columbia MS Thesis Research to the Education section under Columbia University
Add Columbia MS Thesis Research, change Lego builds to Legos, and remove Training from Lake Placid Ironman
style: reduce hero height and section top padding
Initial commit of custom website`.split('\n');
// The revisions that are shown anywhere on the site: these, and everything that happened to CNAME.
export const listed = c => /CNAME/.test(c.message) || PICK.includes(c.message.split('\n')[0]);
const COMPARE = { old: '3083f07', new: '590f574' }; // what "Compare selected revisions" starts with: one minute of the CNAME affair
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const stamp = d => { const [day, time] = d.split(' '), [y, m, dd] = day.split('-').map(Number); return `${time}, ${dd} ${MONTHS[m - 1]} ${y}`; };

export function special(ctx) {
  const { pages, commits, tabs, smart, site, MISSING, missingId, esc, Page, icon } = ctx;
  const out = [];
  const head = (title, sub = '') => `<header class="page-head"><div class="title-row"><h1>${title}</h1></div>${sub}</header>`;
  const wrap = (id, title, body, { cls = '', desc = '', tab = '<nav class="tabs" aria-label="Page tools"><ul class="tabs-ns"><li class="on"><a href="#' + id + '" aria-current="page">Special page</a></li></ul></nav>' } = {}) => `<article class="article is-special ${cls}" id="${id}" data-title="${esc(title.replace(/<[^>]+>/g, ''))}" data-full="${esc(title.replace(/<[^>]+>/g, ''))}" data-desc="${esc(desc)}" data-img="" tabindex="-1">
<div class="page">
  ${head(title.replace(/^(Special|User|Talk|Jasperpedia):/, '<span class="ns">$1:</span>'), '\n    ' + tab)}
  <div class="body">
${body}
  </div>
</div>
</article>`;

  /* page history: real commits of the real website */
  const chosen = commits.filter(listed);
  const lost = PICK.filter(m => !commits.some(c => c.message.split('\n')[0] === m)); if (lost.length) throw new Error('not real commits: ' + lost.join(' / '));
  for (const id of Object.values(COMPARE)) if (!chosen.some(c => c.id.startsWith(id))) throw new Error('not listed: ' + id);
  const row = c => { const id = c.id.slice(0, 7), m = c.message.split('\n')[0], war = /(Create|Delete) CNAME/.test(m); return `<li${war ? ' class="war"' : ''}><span class="cmp"><input type="radio" name="old" value="${id}" aria-label="Compare from ${stamp(c.date)}"${id === COMPARE.old ? ' checked' : ''}><input type="radio" name="new" value="${id}" aria-label="Compare to ${stamp(c.date)}"${id === COMPARE.new ? ' checked' : ''}></span> <time datetime="${c.date.replace(' ', 'T')}">${stamp(c.date)}</time> <code>${id}</code> <span class="msg">(${esc(m)})</span>${war ? ' <span class="tag">(Tag: <a href="#talk-jasper-sands-edit-warring-on-cname">Edit war</a>)</span>' : ''}</li>`; };
  out.push(wrap('history-jasper-sands', 'Jasper Sands: Revision history', `
<div class="history" data-figure="history">
<p>This history is real. It is taken from the code of Sands's website, which was revised 108 times between 23 June and 14 December 2026. Of these, ${chosen.length} are listed here, word for word. The letters and numbers after each date are the revision's own.</p>
<p class="compare"><span class="compare-out" aria-live="polite"></span></p>
<ol class="revs">
${chosen.map(row).join('\n')}
</ol>
<p>None of the 108 edit summaries mentions food. See also the <a href="#talk-jasper-sands-edit-warring-on-cname">discussion of the events of 23 June</a>.</p>
</div>`, { desc: 'Real commits from the real website', tab: tabs({ slug: 'jasper-sands' }, 'history') }).replace(/<section[^>]*>/g, ''));

  /* red links */
  for (const [title, text] of Object.entries(MISSING)) {
    const p = new Page({ slug: missingId(title) }, site);
    out.push(wrap(missingId(title), title, `<div class="ambox notice nothing" role="note">${icon('info')}<div class="ambox-text"><b>Jasperpedia does not have an article with this exact name.</b><br>${p.fill(p.inline(text))}</div></div>
<p>If you would like to create the page <i>${esc(title)}</i>, you can't. New pages can be started by one person.</p>
<ul><li><a href="#special-all-pages">See what Jasperpedia does have</a></li><li><a href="#special-all-pages" data-route="links-${missingId(title)}">See which pages link here</a></li></ul>`, { cls: 'is-missing', desc: 'This page does not exist' }));
  }
  out.push(wrap('missing-talk', 'Talk', `<div class="ambox notice nothing" role="note">${icon('talk')}<div class="ambox-text"><b>Nobody has argued about this article yet.</b><br>The arguments on Jasperpedia take place at <a href="#talk-jasper-sands">Talk:Jasper Sands</a>, where there is currently room for more.</div></div>`, { cls: 'is-missing', desc: 'An empty talk page' }));
  out.push(wrap('missing-page', 'Bad title', `<div class="ambox notice nothing" role="note">${icon('info')}<div class="ambox-text"><b>Jasperpedia does not have an article with this exact name.</b><br>It covers one person, and nobody has connected that person with <span class="asked">the title you asked for</span>.</div></div>
<ul><li><a href="#main-page">Go to the Main Page</a></li><li><a href="#special-all-pages">See what Jasperpedia does have</a></li></ul>`, { cls: 'is-missing', desc: 'This page does not exist' }));

  /* lists */
  const list = pages.filter(x => !['main', 'project', 'talk', 'user'].includes(x.a.kind)).sort((x, y) => x.a.title.toLowerCase() < y.a.title.toLowerCase() ? -1 : 1);
  const other = pages.filter(x => ['project', 'talk', 'user'].includes(x.a.kind));
  const li = x => `<li><a href="#${x.a.slug}">${esc(x.a.title)}</a> <span class="desc">${esc(x.p.desc)}</span></li>`;
  out.push(wrap('special-all-pages', 'All pages', `<p>This is all of them.</p>
<ul class="all">
${list.map(li).join('\n')}
</ul>
<h2 id="special-all-pages-outside">Outside the encyclopedia</h2>
<ul class="all">
${other.map(li).join('\n')}
<li><a href="#main-page">Main Page</a> <span class="desc">Front page of Jasperpedia</span></li>
<li><a href="#history-jasper-sands">Page history</a> <span class="desc">Real commits from the real website</span></li>
</ul>
<h2 id="special-all-pages-wanted">Wanted pages</h2>
<ul class="all">
${Object.entries(MISSING).filter(([k]) => !/^User:/.test(k)).map(([k]) => `<li><a class="new" href="#${missingId(k)}">${esc(k)}</a></li>`).join('\n')}
</ul>`, { desc: 'Every article, in alphabetical order' }));
  out.push(wrap('special-recent-changes', 'Recent changes', `<div class="recent" data-figure="recent">
<p>Changes to Jasperpedia, the latest first.</p>
<h2 id="special-recent-changes-today">Today</h2>
<ul class="mine"><li>Nothing has been broken yet. <a href="#surface-code">Figure 1</a> is open.</li></ul>
<h2 id="special-recent-changes-earlier">Earlier</h2>
<ul>
${chosen.slice(0, 8).map(c => `<li><time datetime="${c.date.replace(' ', 'T')}">${stamp(c.date)}</time> <span class="msg">(${esc(c.message.split('\n')[0])})</span></li>`).join('\n')}
</ul>
<p><a href="#history-jasper-sands">Older changes</a></p></div>`, { desc: 'What has been broken lately' }));
  out.push(wrap('special-login', 'Log in', `<div class="login"><p><b>There is one account, and it is taken.</b></p>
<p>Accounts on Jasperpedia are limited to the subject. The limit was reached on the first day.</p>
<h2 id="special-login-forgotten">Forgotten your password?</h2><p>It wasn't yours.</p>
<h2 id="special-login-create">Create account</h2><p>Creating an account would let you edit articles, watch pages, and be Jasper Sands. It is not available at this time. If you would like Jasper Sands to have an account with <i>you</i>, see the <a href="#appeal">personal appeal</a>.</p></div>`, { desc: 'There is one account' }));
  out.push(wrap('special-search', 'Search results', `<div class="results" data-figure="search"><p>Searching needs JavaScript. There are few enough articles to <a href="#special-all-pages">look through by hand</a>.</p></div>`, { desc: 'Search Jasperpedia' }));
  return out.map(smart);
}

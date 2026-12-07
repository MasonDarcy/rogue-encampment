/*
 * Campfire's tidy-up of the Showdown main menu: the everyday actions up front, everything
 * else under "More". Showdown rebuilds the menu now and then, so this re-applies itself.
 * Buttons are only moved, never replaced, so Showdown's own click handling keeps working.
 */
(function () {
  var open = false;

  function tidy() {
    var menu = document.querySelector('.mainmenuwrapper .mainmenu');
    if (!menu || menu.querySelector('.cf-more')) return;
    var groups = menu.querySelectorAll(':scope > .menugroup');
    var pick = function (sel) { var b = menu.querySelector(sel); return b ? b.closest('p') : null; };
    var team = pick('button[value="teambuilder"]');
    var find = pick('button[name="finduser"]');
    var watch = pick('button[value="battles"]');
    if (!team || !find || groups.length < 3) return; // not the normal menu (e.g. offline notice)
    var findBtn = find.querySelector('button');
    findBtn.innerHTML = 'Challenge a friend';
    findBtn.title = 'Find someone by name to battle or message them';

    var main = document.createElement('div');
    main.className = 'menugroup cf-main';
    [team, find, watch].forEach(function (p) { if (p) main.appendChild(p); });

    var list = document.createElement('div');
    list.className = 'cf-more-list';
    list.hidden = !open;
    ['button[value="ladder"]', 'button[value="/smogtours"]', 'button[value="/friends"]', 'button[value="resources"]'].forEach(function (sel) {
      var p = pick(sel);
      if (p) list.appendChild(p);
    });
    var links = document.createElement('p');
    links.className = 'cf-links';
    links.innerHTML = '<a href="//dex.pokemonshowdown.com/" target="_blank" rel="noopener">Pokédex</a> · <a href="//replay.pokemonshowdown.com/" target="_blank" rel="noopener">Replays</a> · <a href="https://www.smogon.com/dex/" target="_blank" rel="noopener">Smogon guides</a>';
    list.appendChild(links);

    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'cf-more-toggle';
    var label = function () { toggle.textContent = open ? 'Less ▴' : 'More ▾ (ladder, tournaments, friends, info)'; };
    label();
    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      open = !open;
      list.hidden = !open;
      label();
    });
    var more = document.createElement('div');
    more.className = 'menugroup cf-more';
    more.appendChild(toggle);
    more.appendChild(list);

    // The battle form stays first and untouched; then ours. Drop the old, now empty, groups.
    for (var i = 1; i < groups.length; i++) groups[i].remove();
    menu.appendChild(main);
    menu.appendChild(more);
  }

  // The main menu's element is replaced when the app starts and re-rendered later: watch the
  // page and tidy whenever a fresh, untidied menu shows up (cheap when there's nothing to do).
  var queued = false;
  function soon() { if (queued) return; queued = true; setTimeout(function () { queued = false; tidy(); }, 30); }
  function watchMenu() {
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
    tidy();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchMenu); else watchMenu();
})();

/* On-site search assistant for soccer.nepaliboy.com
   Vanilla JS, no backend/API key. Index is hand-maintained from the
   match pages + homepage sections; add an entry here when a new
   match page is published. */
(function () {
  'use strict';

  var POPULAR_SEARCHES = ['Seattle', 'LA Galaxy', 'Houston', 'Vancouver', 'Dreyer', 'playoff'];
  var MAX_RESULTS = 8;

  var SEARCH_INDEX = [
    {
      title: "A Flat Farewell: Sporting KC Spoil SDFC's Home Finale 1–0",
      description: "San Diego FC lost 1–0 to Sporting Kansas City in the home finale: André Luiz's 76th-minute penalty settled a game SDFC dominated in possession but could not finish, closing the season at 9-14-11.",
      url: 'sdfc-kansas-city-0-1.html',
      category: 'Match Analysis',
      date: 'Nov 7, 2026',
      tags: ['Sporting Kansas City', 'Kansas City', 'KC', '0-1', 'home finale', 'Snapdragon Stadium', 'Andre Luiz', 'penalty']
    },
    {
      title: "Winless No More: Dreyer and Sisniega End SDFC's 10-Game Drought at St. Louis",
      description: "San Diego FC beat St. Louis CITY SC 1–0: Anders Dreyer's 39th-minute strike, six saves from Pablo Sisniega, a goal-line clearance at the death, and the end of a 10-match winless run.",
      url: 'sdfc-st-louis-1-0.html',
      category: 'Match Analysis',
      date: 'Oct 31, 2026',
      tags: ['St. Louis', 'St Louis CITY', '1-0', 'Dreyer', 'Sisniega', 'win', 'Energizer Park']
    },
    {
      title: "The Night the Math Ran Out: Vancouver 4–1 SDFC Ends the Playoff Dream",
      description: "San Diego FC's 4–1 loss at Vancouver ended their playoff hopes: a 10-game winless run and a season that started with so much promise.",
      url: 'sdfc-vancouver-1-4.html',
      category: 'Match Analysis',
      date: 'Oct 28, 2026',
      tags: ['Vancouver Whitecaps', 'Vancouver', '4-1', '1-4', 'playoff', 'BC Place', 'loss']
    },
    {
      title: "Two Down, Not Done: Watching SDFC Snatch a 2–2 From Seattle",
      description: "A fan's first-person account of San Diego FC's 2–2 draw with Seattle on Fan Appreciation Night at Snapdragon Stadium: down 2–0, a Bakambu brace, and a stoppage-time penalty that shook the stadium.",
      url: 'sdfc-seattle-2-2.html',
      category: 'From the Stands',
      date: 'Oct 24, 2026',
      tags: ['Seattle', '2-2', 'draw', 'Bakambu', 'Fan Appreciation Night', 'Snapdragon Stadium', 'poster', 'autograph']
    },
    {
      title: "Twice Down, Twice Back: SDFC's 2–2 at LA Galaxy Keeps the Flicker Alive",
      description: "Analyst's take on San Diego FC's 2–2 draw at LA Galaxy: four first-half goals, the unbeaten rivalry record intact, the same old flaws — and the playoff math with four games left.",
      url: 'sdfc-la-galaxy-2-2.html',
      category: 'Match Analysis',
      date: 'Oct 17, 2026',
      tags: ['LA Galaxy', 'Los Angeles', 'Galaxy', '2-2', 'draw', 'rivalry', 'Dignity Health Sports Park', 'Carson']
    },
    {
      title: "Chaos at Snapdragon: SDFC's 3–3 Draw With Houston Was Thrilling — and Telling",
      description: "Analyst's take on San Diego FC's 3–3 draw with Houston Dynamo: the collapse, the flaws, David Mimbang's breakout, and what the playoff chase demands.",
      url: 'sdfc-houston-3-3.html',
      category: 'Match Analysis',
      date: 'Oct 14, 2026',
      tags: ['Houston Dynamo', 'Houston', '3-3', 'draw', 'Snapdragon Stadium', 'Mimbang', 'bicycle kick']
    },
    {
      title: 'Recent News — San Diego Soccer',
      description: 'Latest San Diego FC and San Diego Wave headlines, match reports, and local soccer news.',
      url: 'index.html#recent-news',
      category: 'Homepage',
      tags: ['news', 'headlines', 'San Diego FC', 'SDFC', 'Wave FC', 'latest']
    },
    {
      title: 'Analysis — Match Stories',
      description: 'In-depth San Diego FC match analysis: Kansas City, St. Louis, Vancouver, Seattle, LA Galaxy, and Houston.',
      url: 'index.html#analysis',
      category: 'Homepage',
      tags: ['analysis', 'match reports', 'stories', 'SDFC']
    },
    {
      title: 'Picture of the Week',
      description: 'Poster night at the tunnel — Fan Appreciation Night, SDFC 2–2 Seattle, October 24, 2026.',
      url: 'index.html#picture-of-the-week',
      category: 'Homepage',
      tags: ['photo', 'picture', 'poster', 'autograph', 'Seattle']
    },
    {
      title: 'Recent Gallery',
      description: 'Matchday photos from Snapdragon Stadium and youth soccer in San Diego — fans, autographs, and stadium nights.',
      url: 'index.html#gallery',
      category: 'Homepage',
      tags: ['gallery', 'photos', 'pictures', 'Snapdragon', 'youth soccer', 'upload']
    },
    {
      title: 'Transfer News',
      description: 'San Diego FC transfer talk and moves, including De Bruyne, Sam Vines, and Luca Bombino, plus global transfer rumours.',
      url: 'index.html#transfer-news',
      category: 'Homepage',
      tags: ['transfers', 'De Bruyne', 'Sam Vines', 'Bombino', 'Haaland', 'rumours']
    },
    {
      title: 'Global Soccer News',
      description: 'Premier League and world soccer headlines: Man City, Liverpool, Arsenal, Man United, and more.',
      url: 'index.html#global-news',
      category: 'Homepage',
      tags: ['global', 'Premier League', 'Arsenal', 'Man City', 'Liverpool', 'world']
    }
  ];

  function normalize(value) {
    return String(value)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function isSubsequence(needle, haystack) {
    var i = 0;
    for (var j = 0; j < haystack.length; j += 1) {
      if (haystack[j] === needle[i]) i += 1;
      if (i === needle.length) return true;
    }
    return needle.length === 0;
  }

  function withinOneEdit(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, edits = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i += 1; j += 1; }
      else {
        edits += 1;
        if (edits > 1) return false;
        if (a.length > b.length) i += 1;
        else if (b.length > a.length) j += 1;
        else { i += 1; j += 1; }
      }
    }
    return edits + (a.length - i) + (b.length - j) <= 1;
  }

  function tokenScore(token, item) {
    var title = normalize(item.title);
    var tags = item.tags.map(normalize);
    var meta = normalize(item.category + ' ' + (item.date || ''));
    var description = normalize(item.description);
    var titleWords = title.split(' ');
    var tagWords = [];
    tags.forEach(function (tag) { tagWords = tagWords.concat(tag.split(' ')); });

    if (title === token) return 120;
    if (titleWords.indexOf(token) !== -1) return 90;
    if (title.indexOf(token) === 0) return 80;
    if (titleWords.some(function (w) { return w.indexOf(token) === 0; })) return 70;
    if (title.indexOf(token) !== -1) return 60;
    if (tags.some(function (t) { return t === token; })) return 55;
    if (tagWords.some(function (w) { return w.indexOf(token) === 0; })) return 45;
    if (meta.split(' ').indexOf(token) !== -1) return 35;
    if (description.indexOf(token) !== -1) return 25;
    if (token.length >= 4 &&
        titleWords.concat(tagWords).some(function (w) { return withinOneEdit(token, w); })) {
      return 30;
    }
    if (token.length >= 3 && isSubsequence(token, title.replace(/ /g, ''))) return 15;
    return 0;
  }

  function search(query) {
    var normalizedQuery = normalize(query);
    if (!normalizedQuery) return [];
    var tokens = normalizedQuery.split(' ');
    return SEARCH_INDEX.map(function (item) {
      var scores = tokens.map(function (token) { return tokenScore(token, item); });
      if (scores.some(function (s) { return s === 0; })) return null;
      var score = scores.reduce(function (sum, v) { return sum + v; }, 0);
      if (normalize(item.title).indexOf(normalizedQuery) !== -1) score += 50;
      if (normalize(item.description).indexOf(normalizedQuery) !== -1) score += 10;
      return { item: item, score: score };
    }).filter(Boolean)
      .sort(function (a, b) {
        return b.score - a.score || a.item.title.localeCompare(b.item.title);
      })
      .slice(0, MAX_RESULTS)
      .map(function (entry) { return entry.item; });
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function init() {
    var header = document.querySelector('.hero-header');
    if (!header || document.querySelector('.site-search')) return;

    var root = document.createElement('div');
    root.className = 'site-search';
    root.innerHTML =
      '<span class="site-search-icon" aria-hidden="true">🔍</span>' +
      '<input class="site-search-input" type="search" ' +
      'placeholder="Search Seattle, Galaxy, Dreyer…" aria-label="Search San Diego Soccer" ' +
      'role="combobox" aria-expanded="false" aria-controls="site-search-listbox" autocomplete="off">' +
      '<button type="button" class="site-search-clear" aria-label="Clear search" hidden>×</button>' +
      '<div class="site-search-panel" hidden></div>';
    header.appendChild(root);

    var input = root.querySelector('.site-search-input');
    var clearBtn = root.querySelector('.site-search-clear');
    var panel = root.querySelector('.site-search-panel');
    var results = [];
    var activeIndex = 0;
    var isOpen = false;

    function chipsHtml() {
      return '<div class="site-search-chips">' + POPULAR_SEARCHES.map(function (term) {
        return '<button type="button" class="site-search-chip" data-term="' +
          escapeHtml(term) + '">' + escapeHtml(term) + '</button>';
      }).join('') + '</div>';
    }

    function render() {
      var query = input.value;
      var hasQuery = query.trim().length > 0;
      results = hasQuery ? search(query) : [];
      if (activeIndex >= results.length) activeIndex = 0;
      clearBtn.hidden = !hasQuery;
      input.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      panel.hidden = !isOpen;
      if (!isOpen) { panel.innerHTML = ''; return; }

      if (!hasQuery) {
        panel.innerHTML = '<div class="site-search-empty"><p>Popular searches</p>' + chipsHtml() + '</div>';
      } else if (results.length === 0) {
        panel.innerHTML = '<div class="site-search-empty"><p>No results for “' +
          escapeHtml(query.trim()) + '”. Try one of these:</p>' + chipsHtml() + '</div>';
      } else {
        panel.innerHTML = '<ul class="site-search-results" role="listbox" id="site-search-listbox">' +
          results.map(function (item, index) {
            return '<li role="presentation"><a role="option" aria-selected="' +
              (index === activeIndex) + '" class="site-search-result' +
              (index === activeIndex ? ' is-active' : '') + '" data-index="' + index +
              '" href="' + escapeHtml(item.url) + '">' +
              '<span class="site-search-result-title">⚽ ' + escapeHtml(item.title) + '</span>' +
              '<span class="site-search-result-meta">' + escapeHtml(item.category) +
              (item.date ? ' · ' + escapeHtml(item.date) : '') + '</span>' +
              '<span class="site-search-result-description">' + escapeHtml(item.description) + '</span>' +
              '</a></li>';
          }).join('') + '</ul>';
      }

      panel.querySelectorAll('.site-search-chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          input.value = chip.getAttribute('data-term');
          activeIndex = 0;
          isOpen = true;
          render();
          input.focus();
        });
      });
      panel.querySelectorAll('.site-search-result').forEach(function (link) {
        link.addEventListener('mouseenter', function () {
          activeIndex = Number(link.getAttribute('data-index'));
          render();
        });
        link.addEventListener('click', function () { isOpen = false; render(); });
      });
    }

    input.addEventListener('input', function () {
      activeIndex = 0;
      isOpen = true;
      render();
    });
    input.addEventListener('focus', function () { isOpen = true; render(); });
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        isOpen = false;
        render();
        input.blur();
      } else if (event.key === 'Enter') {
        var target = results[activeIndex] || results[0];
        if (target) {
          event.preventDefault();
          window.location.assign(target.url);
        }
      } else if (event.key === 'ArrowDown' && results.length > 0) {
        event.preventDefault();
        isOpen = true;
        activeIndex = (activeIndex + 1) % results.length;
        render();
      } else if (event.key === 'ArrowUp' && results.length > 0) {
        event.preventDefault();
        activeIndex = (activeIndex - 1 + results.length) % results.length;
        render();
      }
    });
    clearBtn.addEventListener('click', function () {
      input.value = '';
      activeIndex = 0;
      isOpen = true;
      render();
      input.focus();
    });
    document.addEventListener('mousedown', function (event) {
      if (!root.contains(event.target)) {
        isOpen = false;
        render();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

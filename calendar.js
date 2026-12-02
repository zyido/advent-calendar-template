/* 24-door Advent calendar — no backend, no dependencies.
 *
 * notes.json is the whole data model: one entry per day, 1 to 24. Doors unlock
 * on their December date; ?today=YYYY-MM-DD fakes the date and ?preview=1 opens
 * everything, so the layout can be checked in November.
 */
(function () {
  'use strict';

  var board = document.getElementById('board');
  var panel = document.getElementById('panel');
  var panelTitle = document.getElementById('panel-title');
  var panelText = document.getElementById('panel-text');
  var panelFrom = document.getElementById('panel-from');
  var panelSticker = document.getElementById('panel-sticker');
  var panelClose = document.getElementById('panel-close');
  var statusEl = document.getElementById('status');

  var notes = [];
  var byDay = {};
  var today = null;
  var preview = false;
  var dateFixed = false;
  var currentDoor = null;
  var STORE = 'advent-opened';
  var opened = {};

  /* Which notes have been read is nobody's business but this browser's, so it
     stays in localStorage. Private mode and a full quota both throw on write;
     the calendar is still usable when they do. */
  function loadOpened() {
    try {
      var raw = window.localStorage.getItem(STORE);
      var days = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(days)) return {};
      return days.reduce(function (acc, day) {
        if (day >= 1 && day <= 24) acc[day] = true;
        return acc;
      }, {});
    } catch (error) {
      return {};
    }
  }

  function saveOpened() {
    try {
      window.localStorage.setItem(STORE, JSON.stringify(Object.keys(opened).map(Number)));
    } catch (error) {
      /* storage unavailable: the session still works, it just will not be remembered */
    }
  }

  function parseDate(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
    if (!match) return null;
    var date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return isNaN(date.getTime()) ? null : date;
  }

  /* December 1-24 unlock one door a day. Before December nothing is open; from
     December 25 the season is over and the whole calendar stays readable until
     the year turns. */
  function dayState(day, when) {
    if (preview) return 'open';
    var month = when.getMonth() + 1;
    var date = when.getDate();
    if (month < 12) return 'locked';
    if (date > 24) return 'open';
    return day <= date ? 'open' : 'locked';
  }

  function doorCount() {
    var open = 0;
    notes.forEach(function (note) {
      if (dayState(note.day, today) === 'open') open++;
    });
    return open;
  }

  function say(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function describeSeason() {
    if (preview) {
      say('Preview: all 24 doors are open.');
      return;
    }
    var open = doorCount();
    if (open === 0) {
      var daysLeft = Math.ceil((new Date(today.getFullYear(), 11, 1) - today) / 86400000);
      say(daysLeft > 0
        ? 'All 24 doors are shut. The first one opens in ' + daysLeft + ' day' + (daysLeft === 1 ? '' : 's') + '.'
        : 'All 24 doors are shut.');
      return;
    }
    if (open >= 24) {
      say('All 24 doors are open.');
      return;
    }
    say(open + ' of 24 doors are open. The next one opens on December ' + (open + 1) + '.');
  }

  function fillPanel(note) {
    if (!panel) return;
    panelTitle.textContent = 'Door ' + note.day;
    panelText.textContent = note.text;
    panelFrom.textContent = note.from
      ? (note.from.toLowerCase() === 'anonymous' ? 'From: Anonymous' : 'From: ' + note.from)
      : 'From: Anonymous';
    panelSticker.textContent = note.sticker || '✶';
    panel.hidden = false;
  }

  function closePanel() {
    if (!panel) return;
    panel.hidden = true;
    if (currentDoor) {
      currentDoor.focus();
      currentDoor = null;
    }
  }

  function openDoor(day, button) {
    var note = byDay[day];
    if (!note) return false;
    if (dayState(day, today) !== 'open') {
      say('Door ' + day + ' opens on December ' + day + '.');
      if (button) {
        button.classList.remove('is-rattled');
        // Restart the shake animation on repeat clicks.
        void button.offsetWidth;
        button.classList.add('is-rattled');
      }
      return false;
    }
    currentDoor = button || null;
    opened[day] = true;
    saveOpened();
    fillPanel(note);
    if (button) button.classList.add('is-opened');
    return true;
  }

  function render() {
    if (!board) return;
    board.textContent = '';
    var sorted = notes.slice().sort(function (a, b) { return a.day - b.day; });
    sorted.forEach(function (note) {
      var item = document.createElement('li');
      var button = document.createElement('button');
      var state = dayState(note.day, today);

      button.type = 'button';
      button.className = 'door';
      button.setAttribute('data-day', String(note.day));
      button.setAttribute('data-state', state);
      button.setAttribute('aria-label', 'Door ' + note.day + (state === 'open' ? '' : ', opens on December ' + note.day));
      if (opened[note.day]) button.classList.add('is-opened');

      var num = document.createElement('span');
      num.className = 'door__num';
      num.textContent = String(note.day);
      button.appendChild(num);

      var face = document.createElement('span');
      face.className = 'door__face';
      face.setAttribute('aria-hidden', 'true');
      button.appendChild(face);

      button.addEventListener('click', function () { openDoor(note.day, button); });

      item.appendChild(button);
      board.appendChild(item);
    });
    describeSeason();
  }

  function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear()
      && a.getMonth() === b.getMonth()
      && a.getDate() === b.getDate();
  }

  /* A tab left open overnight used to keep yesterday's calendar: the doors were
     drawn once at load, so December 14 stayed shut until someone reloaded. */
  function setNow(date) {
    today = date;
    render();
  }

  function tick() {
    if (dateFixed || preview) return;
    var now = new Date();
    if (!sameDay(now, today)) setNow(now);
  }

  function boot(data) {
    notes = (data && data.notes) || [];
    opened = loadOpened();
    byDay = {};
    notes.forEach(function (note) { byDay[note.day] = note; });

    var params = new URLSearchParams(location.search);
    preview = params.get('preview') === '1';
    var fixed = parseDate(params.get('today'));
    dateFixed = Boolean(fixed);
    today = fixed || new Date();

    render();
  }

  if (panelClose) panelClose.addEventListener('click', closePanel);
  window.setInterval(tick, 30000);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closePanel();
  });

  fetch('notes.json', { cache: 'no-cache' })
    .then(function (response) {
      if (!response.ok) throw new Error('notes.json: HTTP ' + response.status);
      return response.json();
    })
    .then(boot)
    .catch(function (error) {
      say('The calendar could not be loaded (' + error.message + '). Serve this folder over HTTP, e.g. python3 -m http.server 8000.');
      if (window.console) console.error(error);
    });

  window.__calendar = {
    notes: function () { return notes; },
    today: function () { return today; },
    dayState: dayState,
    setNow: setNow,
    opened: function () { return opened; },
    tick: tick,
    openDoor: openDoor,
    render: render,
    boot: boot
  };
})();

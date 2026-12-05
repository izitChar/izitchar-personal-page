(() => {
    'use strict';

    /* ======================================================================
       Config: edit these to change what shows up on the page
       ====================================================================== */
    const GITHUB_USER = 'izitChar';

    // Repos owned by someone else that I've contributed to, written as 'owner/repo'.
    // They show up under "Contributions" in the Projects window and the terminal.
    const CONTRIBUTIONS = [
        'alvnmee/SKEPTIMAIL',
    ];

    // Playlists for the Music app. url is the Spotify playlist link.
    // title and cover show right away; when the Music app opens they get refreshed
    // from Spotify, so a renamed playlist or new cover shows up on its own.
    const PLAYLISTS = [
        {
            url: 'https://open.spotify.com/playlist/3Tj4tD02G2G56YgtVZs43z',
            title: 'yippie',
            cover: 'https://image-cdn-fa.spotifycdn.com/image/ab67706c0000da847c2c00efe04d0a2d31ffd8eb',
        },
        {
            url: 'https://open.spotify.com/playlist/1Pyokn1usZCQcmTN3uW3ev',
            title: 'terserah hipdut',
            cover: 'https://image-cdn-fa.spotifycdn.com/image/ab67706c0000da84327afde5f9fcf453808d89d4',
        },
        {
            url: 'https://open.spotify.com/playlist/3n3VTdxgGqA8ytGxyYWT6d',
            title: 'sherlock wannabe',
            cover: 'https://image-cdn-fa.spotifycdn.com/image/ab67706c0000da84931bfaa012d2cb002f0063fc',
        },
        {
            url: 'https://open.spotify.com/playlist/6M92RQWReqShSG7z0kcjNJ',
            title: 'W̶3̶3̶',
            cover: 'https://image-cdn-fa.spotifycdn.com/image/ab67706c0000da846e6bdb79b46b1c3c61745ad2',
        },
    ];

    const SOCIALS = [
        { name: 'github', label: 'github.com/izitChar', url: 'https://github.com/izitChar' },
        { name: 'discord', label: 'anjaayaa', url: null },
        { name: 'instagram', label: '@charis_surijakko', url: 'https://instagram.com/charis_surijakko' },
        { name: 'tiktok', label: '@typechar0', url: 'https://tiktok.com/@typechar0' },
        { name: 'spotify', label: 'open.spotify.com', url: 'https://open.spotify.com/user/21vpt5kbpkgvtr7jlbm5nkapq' },
    ];

    /* ======================================================================
       Helpers
       ====================================================================== */
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
    const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

    const panelHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--panel-h')) || 40;
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const TERMINAL_SHORTCUT = isMac ? '⌃⌥T' : 'Ctrl+Alt+T';
    const mobileQuery = window.matchMedia('(max-width: 640px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isMobile = () => mobileQuery.matches;

    const store = {
        get(key) {
            try { return localStorage.getItem(key); } catch { return null; }
        },
        set(key, value) {
            try { localStorage.setItem(key, value); } catch { /* storage blocked */ }
        },
    };

    function el(tag, props = {}, ...children) {
        const node = document.createElement(tag);
        for (const [key, value] of Object.entries(props)) {
            if (key === 'class') node.className = value;
            else if (key === 'text') node.textContent = value;
            else if (key === 'style') node.style.cssText = value;
            else node.setAttribute(key, value);
        }
        for (const child of children) {
            if (child == null || child === false) continue;
            node.append(child instanceof Node ? child : document.createTextNode(String(child)));
        }
        return node;
    }

    function animateOnce(node, className, fallbackMs = 320) {
        return new Promise((resolve) => {
            if (reducedMotion.matches) {
                resolve();
                return;
            }
            let done = false;
            const finish = () => {
                if (done) return;
                done = true;
                node.removeEventListener('animationend', finish);
                resolve();
            };
            node.classList.add(className);
            node.addEventListener('animationend', finish);
            setTimeout(finish, fallbackMs);
        }).then(() => node.classList.remove(className));
    }

    /* ======================================================================
       Sound
       ====================================================================== */
    const sounds = {
        click: new Audio('assets/zapsplat_multimedia_button_click_bright_002_92099.mp3'),
        close: new Audio('assets/zapsplat_multimedia_button_click_fast_short_001_79285.mp3'),
    };
    Object.values(sounds).forEach((audio) => {
        audio.volume = 0.4;
        audio.preload = 'auto';
    });

    let muted = store.get('muted') === '1';

    function play(name) {
        if (muted) return;
        const audio = sounds[name];
        audio.currentTime = 0;
        audio.play().catch(() => {});
    }

    const muteButton = $('#mute-button');

    function renderMute() {
        $('img', muteButton).src = muted ? 'assets/sound-off.svg' : 'assets/sound-on.svg';
        muteButton.setAttribute('aria-pressed', String(muted));
        const label = muted ? 'Unmute sounds' : 'Mute sounds';
        muteButton.setAttribute('aria-label', label);
        muteButton.dataset.tip = label;
    }

    muteButton.addEventListener('click', () => {
        muted = !muted;
        store.set('muted', muted ? '1' : '0');
        renderMute();
        play('click');
    });
    renderMute();

    // One place for click sounds so nothing plays twice
    document.addEventListener('click', (e) => {
        const target = e.target.closest('button, a, .launcher-item');
        if (!target) return;
        if (target === muteButton || target.dataset.action === 'close') return;
        if (target.classList.contains('desktop-icon')) return; // plays when the app actually opens
        play('click');
    });

    /* ======================================================================
       Toasts
       ====================================================================== */
    const toastRegion = $('#toast-region');

    function toast(message, ms = 2600) {
        const node = el('div', { class: 'toast', text: message });
        toastRegion.append(node);
        setTimeout(() => {
            node.classList.add('is-leaving');
            setTimeout(() => node.remove(), 250);
        }, ms);
    }

    async function copyText(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            const area = el('textarea', { style: 'position:fixed;opacity:0' });
            area.value = text;
            document.body.append(area);
            area.select();
            let ok = false;
            try { ok = document.execCommand('copy'); } catch { ok = false; }
            area.remove();
            return ok;
        }
    }

    /* ======================================================================
       Clock
       ====================================================================== */
    const clock = $('#panel-clock');
    const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    function tick() {
        const d = new Date();
        const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        clock.textContent = isMobile() ? time : `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}  ${time}`;
        clock.dateTime = d.toISOString();
    }
    tick();
    setInterval(tick, 10_000);

    /* ======================================================================
       Window manager
       ====================================================================== */
    const windows = new Map();
    const stack = [];
    let activeApp = null;
    let cascade = 0;

    const panelButtons = $$('.panel-app');
    panelButtons.forEach((btn) => { btn.dataset.name = btn.getAttribute('aria-label'); });
    const appHooks = {};

    // window controls get a tooltip that matches their accessible name
    $$('.control-btn').forEach((btn) => { btn.dataset.tip = btn.getAttribute('aria-label'); });

    $$('.window').forEach((node) => {
        node.tabIndex = -1;
        windows.set(node.dataset.app, { node, placed: false, closeToken: 0 });
    });

    const isOpen = (app) => {
        const win = windows.get(app);
        return !win.node.hidden && !win.node.classList.contains('is-closing');
    };
    const isMinimized = (app) => windows.get(app).node.classList.contains('is-minimized');

    function topVisibleApp() {
        for (let i = stack.length - 1; i >= 0; i--) {
            if (!isMinimized(stack[i])) return stack[i];
        }
        return null;
    }

    function syncState() {
        windows.forEach((win, app) => {
            win.node.classList.toggle('is-active', app === activeApp);
        });
        panelButtons.forEach((btn) => {
            const app = btn.dataset.app;
            const open = windows.has(app) && isOpen(app);
            const active = app === activeApp;
            btn.classList.toggle('is-open', open);
            btn.classList.toggle('is-active', active);

            // the label says what a click will do right now
            const { name } = btn.dataset;
            let label = `Open ${name}`;
            if (open) label = active ? `Minimize ${name}` : `Show ${name}`;
            btn.setAttribute('aria-label', label);
            btn.dataset.tip = app === 'terminal' && !open ? `${label} (${TERMINAL_SHORTCUT})` : label;
        });
    }

    function focusApp(app) {
        const index = stack.indexOf(app);
        if (index !== -1) stack.splice(index, 1);
        stack.push(app);
        stack.forEach((name, i) => {
            windows.get(name).node.style.zIndex = String(100 + i);
        });
        activeApp = app;
        syncState();
    }

    function placeWindow(win) {
        win.placed = true;
        if (isMobile()) return;

        const { node } = win;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const PANEL_H = panelHeight();
        const areaLeft = vw > 900 ? 110 : 0;

        let w = node.offsetWidth;
        let h = node.offsetHeight;
        if (w > vw - areaLeft - 16) {
            w = Math.max(300, vw - areaLeft - 16);
            node.style.width = `${w}px`;
        }
        if (h > vh - PANEL_H - 16) {
            h = Math.max(200, vh - PANEL_H - 16);
            node.style.height = `${h}px`;
        }

        const offset = (cascade % 5) * 32 - 48;
        cascade++;
        const x = areaLeft + (vw - areaLeft - w) / 2 + offset;
        const y = PANEL_H + (vh - PANEL_H - h) / 2 + offset * 0.75;
        node.style.left = `${Math.round(clamp(x, areaLeft, vw - w))}px`;
        node.style.top = `${Math.round(clamp(y, PANEL_H + 8, vh - h))}px`;
    }

    function keepInView(node) {
        if (isMobile() || node.classList.contains('is-maximized')) return;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const PANEL_H = panelHeight();
        const w = node.offsetWidth;
        const x = clamp(node.offsetLeft, 120 - w, vw - 120);
        const y = clamp(node.offsetTop, PANEL_H, Math.max(PANEL_H, vh - 40));
        node.style.left = `${x}px`;
        node.style.top = `${y}px`;
    }

    function openApp(app, { focusContent = true } = {}) {
        const win = windows.get(app);
        if (!win) return;
        closeLauncher();

        const { node } = win;
        if (node.classList.contains('is-closing')) {
            win.closeToken++;
            node.classList.remove('is-closing');
        }

        const wasHidden = node.hidden;
        if (wasHidden) {
            node.hidden = false;
            if (!win.placed) placeWindow(win);
            animateOnce(node, 'is-opening');
        }
        if (node.classList.contains('is-minimized')) {
            node.classList.remove('is-minimized');
            animateOnce(node, 'is-opening');
        }

        focusApp(app);
        if (wasHidden && appHooks[app]?.open) appHooks[app].open();
        if (focusContent) focusWindow(app);
    }

    function focusWindow(app) {
        if (appHooks[app]?.focus) appHooks[app].focus();
        else windows.get(app).node.focus({ preventScroll: true });
    }

    function minimizeApp(app) {
        const { node } = windows.get(app);
        node.classList.add('is-minimized');
        if (activeApp === app) activeApp = topVisibleApp();
        syncState();
    }

    function closeApp(app) {
        const win = windows.get(app);
        const { node } = win;
        if (!isOpen(app)) return;
        play('close');

        const index = stack.indexOf(app);
        if (index !== -1) stack.splice(index, 1);
        if (activeApp === app) activeApp = topVisibleApp();

        const token = ++win.closeToken;
        node.classList.add('is-closing');
        syncState();

        const finish = () => {
            if (token !== win.closeToken) return;
            node.hidden = true;
            node.classList.remove('is-closing', 'is-minimized');
            if (appHooks[app]?.close) appHooks[app].close();
        };
        if (reducedMotion.matches) finish();
        else setTimeout(finish, 150);
    }

    function toggleMaximize(app) {
        const { node } = windows.get(app);
        const maximized = node.classList.toggle('is-maximized');
        const btn = $('[data-action="maximize"]', node);
        btn.setAttribute('aria-label', maximized ? 'Restore' : 'Maximize');
        btn.dataset.tip = maximized ? 'Restore' : 'Maximize';
        btn.innerHTML = maximized
            ? '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="4" width="6" height="6" rx="1"/><path d="M4.5 4V3a1 1 0 0 1 1-1H9a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1H8"/></svg>'
            : '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="2" width="8" height="8" rx="1"/></svg>';
        if (!maximized) keepInView(node);
        focusApp(app);
    }

    // Taskbar behaviour: open, restore, focus, or minimize when it's already in front
    function onPanelApp(app) {
        if (!isOpen(app)) openApp(app);
        else if (isMinimized(app)) openApp(app);
        else if (activeApp === app) minimizeApp(app);
        else {
            focusApp(app);
            focusWindow(app);
        }
    }

    panelButtons.forEach((btn) => {
        btn.addEventListener('click', () => onPanelApp(btn.dataset.app));
    });

    windows.forEach((win, app) => {
        const { node } = win;
        const bar = $('.title-bar', node);

        node.addEventListener('pointerdown', () => {
            if (activeApp !== app) focusApp(app);
        }, true);

        $$('.control-btn', node).forEach((btn) => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                if (action === 'close') closeApp(app);
                else if (action === 'minimize') minimizeApp(app);
                else if (action === 'maximize') toggleMaximize(app);
            });
        });

        bar.addEventListener('dblclick', (e) => {
            if (e.target.closest('.control-btn') || isMobile()) return;
            toggleMaximize(app);
        });

        // Drag by the title bar (mouse, pen and touch)
        bar.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 || e.target.closest('.control-btn')) return;
            if (isMobile() || node.classList.contains('is-maximized')) return;

            const startX = e.clientX;
            const startY = e.clientY;
            const originLeft = node.offsetLeft;
            const originTop = node.offsetTop;
            const PANEL_H = panelHeight();
            let dragging = false;

            try { bar.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }

            const onMove = (ev) => {
                const dx = ev.clientX - startX;
                const dy = ev.clientY - startY;
                if (!dragging) {
                    if (Math.hypot(dx, dy) < 3) return;
                    dragging = true;
                    node.classList.add('is-dragging');
                }
                const w = node.offsetWidth;
                node.style.left = `${clamp(originLeft + dx, 120 - w, window.innerWidth - 120)}px`;
                node.style.top = `${clamp(originTop + dy, PANEL_H, window.innerHeight - 40)}px`;
            };
            const onUp = () => {
                node.classList.remove('is-dragging');
                bar.removeEventListener('pointermove', onMove);
                bar.removeEventListener('pointerup', onUp);
                bar.removeEventListener('pointercancel', onUp);
            };
            bar.addEventListener('pointermove', onMove);
            bar.addEventListener('pointerup', onUp);
            bar.addEventListener('pointercancel', onUp);
        });
    });

    window.addEventListener('resize', () => {
        windows.forEach(({ node }) => {
            if (!node.hidden) keepInView(node);
        });
        tick();
    });

    // Any element with data-open="app" opens that app
    document.addEventListener('click', (e) => {
        const opener = e.target.closest('[data-open]');
        if (opener) openApp(opener.dataset.open);
    });

    /* ======================================================================
       Desktop icons
       ====================================================================== */
    const desktopIcons = $$('.desktop-icon');
    let lastPointerType = 'mouse';
    document.addEventListener('pointerdown', (e) => { lastPointerType = e.pointerType; }, true);

    function selectIcon(icon) {
        desktopIcons.forEach((i) => i.classList.toggle('is-selected', i === icon));
    }

    function openFromIcon(icon) {
        selectIcon(null);
        play('click');
        openApp(icon.dataset.app);
    }

    desktopIcons.forEach((icon) => {
        icon.addEventListener('click', (e) => {
            // keyboard (detail 0), touch and small screens open on a single tap
            if (e.detail === 0 || lastPointerType !== 'mouse' || isMobile()) openFromIcon(icon);
            else if (e.detail === 1) selectIcon(icon);
        });
        icon.addEventListener('dblclick', () => openFromIcon(icon));
    });

    $('#desktop').addEventListener('pointerdown', (e) => {
        if (!e.target.closest('.desktop-icon')) selectIcon(null);
    });

    /* ======================================================================
       Launcher
       ====================================================================== */
    const launcher = $('#launcher');
    const launcherButton = $('#launcher-button');
    const launcherSearch = $('#launcher-search');
    const launcherItems = $$('.launcher-item');
    const launcherEmpty = $('#launcher-empty');
    const launcherClear = $('#launcher-clear');
    let launcherIndex = 0;

    function syncLauncherButton() {
        const open = !launcher.hidden;
        const label = open ? 'Close applications menu' : 'Open applications menu';
        launcherButton.setAttribute('aria-expanded', String(open));
        launcherButton.setAttribute('aria-label', label);
        launcherButton.dataset.tip = label;
    }

    launcherSearch.setAttribute('role', 'combobox');
    launcherSearch.setAttribute('aria-controls', 'launcher-list');
    launcherSearch.setAttribute('aria-expanded', 'true');
    launcherSearch.setAttribute('aria-autocomplete', 'list');
    launcherItems.forEach((item) => { item.id = `launch-${item.dataset.app}`; });

    const visibleLauncherItems = () => launcherItems.filter((item) => !item.hidden);

    function selectLauncherItem(index) {
        const visible = visibleLauncherItems();
        launcherItems.forEach((item) => {
            item.classList.remove('is-selected');
            item.setAttribute('aria-selected', 'false');
        });
        if (!visible.length) {
            launcherSearch.removeAttribute('aria-activedescendant');
            return;
        }
        launcherIndex = (index + visible.length) % visible.length;
        const item = visible[launcherIndex];
        item.classList.add('is-selected');
        item.setAttribute('aria-selected', 'true');
        item.scrollIntoView({ block: 'nearest' });
        launcherSearch.setAttribute('aria-activedescendant', item.id);
    }

    function filterLauncher(term) {
        const query = term.trim().toLowerCase();
        launcherItems.forEach((item) => {
            const haystack = `${item.textContent} ${item.dataset.keywords || ''}`.toLowerCase();
            item.hidden = Boolean(query) && !haystack.includes(query);
        });
        launcherEmpty.hidden = visibleLauncherItems().length > 0;
        selectLauncherItem(0);
    }

    function openLauncher() {
        launcher.hidden = false;
        syncLauncherButton();
        launcherSearch.value = '';
        filterLauncher('');
        if (!isMobile()) launcherSearch.focus({ preventScroll: true });
    }

    function closeLauncher(restoreFocus = false) {
        if (launcher.hidden) return;
        launcher.hidden = true;
        syncLauncherButton();
        if (restoreFocus) launcherButton.focus();
    }
    syncLauncherButton();

    launcherClear.addEventListener('click', () => {
        launcherSearch.value = '';
        filterLauncher('');
        launcherSearch.focus({ preventScroll: true });
    });

    // keyboard users tabbing out of the menu close it, like any other menu
    launcher.addEventListener('focusout', (e) => {
        const next = e.relatedTarget;
        if (next && !launcher.contains(next) && next !== launcherButton) closeLauncher();
    });

    launcherButton.addEventListener('click', () => {
        if (launcher.hidden) openLauncher();
        else closeLauncher();
    });

    launcherSearch.addEventListener('input', () => filterLauncher(launcherSearch.value));

    launcherSearch.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            selectLauncherItem(launcherIndex + 1);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            selectLauncherItem(launcherIndex - 1);
        } else if (e.key === 'Enter') {
            const item = visibleLauncherItems()[launcherIndex];
            if (item) {
                play('click');
                openApp(item.dataset.app);
            }
        }
    });

    launcherItems.forEach((item) => {
        item.addEventListener('pointermove', () => {
            const index = visibleLauncherItems().indexOf(item);
            if (index !== launcherIndex) selectLauncherItem(index);
        });
        item.addEventListener('click', () => openApp(item.dataset.app));
    });

    document.addEventListener('pointerdown', (e) => {
        if (launcher.hidden) return;
        if (launcher.contains(e.target) || launcherButton.contains(e.target)) return;
        closeLauncher();
    });

    /* ======================================================================
       Global shortcuts
       ====================================================================== */
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !launcher.hidden) {
            e.preventDefault();
            closeLauncher(true);
            return;
        }
        // Ctrl+Alt+T, the usual "open a terminal" shortcut on Linux desktops
        if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 't') {
            e.preventDefault();
            openApp('terminal');
        }
    });

    /* ======================================================================
       GitHub repos (shared by the Projects window and the terminal)
       ====================================================================== */
    const LANG_COLORS = {
        JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572a5', HTML: '#e34c26',
        CSS: '#663399', C: '#555555', 'C++': '#f34b7d', 'C#': '#178600', Java: '#b07219',
        Go: '#00add8', Rust: '#dea584', Shell: '#89e051', PHP: '#4f5d95', Kotlin: '#a97bff',
        Dart: '#00b4ab', Ruby: '#701516', Lua: '#000080', Vue: '#41b883', 'Jupyter Notebook': '#da5b0b',
        PowerShell: '#012456', Assembly: '#6e4c13', Svelte: '#ff3e00',
    };

    let reposPromise = null;
    let contribPromise = null;

    const toRepo = (r) => ({
        name: r.name,
        owner: r.owner?.login || '',
        description: r.description,
        url: r.html_url,
        homepage: r.homepage,
        language: r.language,
    });

    // Never rejects: if GitHub can't be reached, each repo still shows with its name and link
    function loadContributions() {
        if (contribPromise) return contribPromise;
        const cacheKey = `gh-contrib:${CONTRIBUTIONS.join(',')}`;

        try {
            const cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
            if (cached && Date.now() - cached.at < 10 * 60 * 1000) {
                contribPromise = Promise.resolve(cached.repos);
                return contribPromise;
            }
        } catch { /* ignore broken cache */ }

        contribPromise = Promise.all(CONTRIBUTIONS.map((full) => {
            const [owner, name] = full.split('/');
            const fallback = {
                name, owner, description: null, url: `https://github.com/${full}`,
                homepage: null, language: null, offline: true,
            };
            return fetch(`https://api.github.com/repos/${full}`, { headers: { Accept: 'application/vnd.github+json' } })
                .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
                .then(toRepo)
                .catch(() => fallback);
        })).then((repos) => {
            if (repos.some((r) => r.offline)) {
                contribPromise = null; // try again next time
            } else {
                try {
                    sessionStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), repos }));
                } catch { /* storage blocked */ }
            }
            return repos;
        });
        return contribPromise;
    }

    function loadRepos() {
        if (reposPromise) return reposPromise;

        try {
            const cached = JSON.parse(sessionStorage.getItem('gh-repos') || 'null');
            if (cached && Date.now() - cached.at < 10 * 60 * 1000) {
                reposPromise = Promise.resolve(cached.repos);
                return reposPromise;
            }
        } catch { /* ignore broken cache */ }

        reposPromise = fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`, {
            headers: { Accept: 'application/vnd.github+json' },
        })
            .then((res) => {
                if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
                return res.json();
            })
            .then((list) => {
                const repos = list
                    .filter((r) => !r.fork && r.name.toLowerCase() !== GITHUB_USER.toLowerCase())
                    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
                    .map(toRepo);
                try {
                    sessionStorage.setItem('gh-repos', JSON.stringify({ at: Date.now(), repos }));
                } catch { /* storage blocked */ }
                return repos;
            })
            .catch((err) => {
                reposPromise = null;
                throw err;
            });
        return reposPromise;
    }


    /* ======================================================================
       Projects window
       ====================================================================== */
    const projectList = $('#project-list');
    const contribList = $('#contrib-list');
    const countPersonal = $('#count-personal');
    const countContrib = $('#count-contrib');
    let personalRendered = false;
    let contribRendered = false;

    function arrowIcon() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'link-arrow');
        svg.setAttribute('viewBox', '0 0 16 16');
        svg.setAttribute('aria-hidden', 'true');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M6 3h7v7M13 3L4 12');
        svg.append(path);
        return svg;
    }

    function renderLoading(list, rows) {
        list.replaceChildren(
            ...Array.from({ length: rows }, () => el('li', { class: 'skeleton', 'aria-hidden': 'true' },
                el('span', { style: 'width: 40%' }),
                el('span', { style: 'width: 75%' }),
            )),
        );
    }

    function renderProjectsState(title, message, withRetry) {
        const box = el('li', { class: 'empty-state' },
            el('img', { src: 'assets/project.svg', alt: '' }),
            el('strong', { text: title }),
            el('span', { text: message }),
        );
        const actions = el('span', { class: 'empty-actions' });
        if (withRetry) {
            const retry = el('button', { class: 'btn', type: 'button', text: 'Try again' });
            retry.addEventListener('click', () => showPersonal(true));
            actions.append(retry);
        }
        actions.append(el('a', {
            class: 'btn btn-primary',
            href: `https://github.com/${GITHUB_USER}?tab=repositories`,
            target: '_blank',
            rel: 'noopener noreferrer',
            text: 'Open GitHub',
        }));
        box.append(actions);
        projectList.replaceChildren(box);
    }

    function repoRow(repo, { showOwner = false } = {}) {
        const meta = el('span', { class: 'project-meta' });
        if (repo.language) {
            meta.append(el('span', {
                class: 'lang',
                style: `--lang: ${LANG_COLORS[repo.language] || '#8b949e'}`,
                text: repo.language,
            }));
        }

        const name = el('span', { class: 'project-name' });
        if (showOwner && repo.owner) name.append(el('span', { class: 'project-owner', text: `${repo.owner}/` }));
        name.append(repo.name);

        let description = repo.description || 'No description yet.';
        if (repo.offline) description = 'Open it on GitHub to see what it is about.';

        return el('li', {},
            el('a', { class: 'project', href: repo.url, target: '_blank', rel: 'noopener noreferrer' },
                el('img', { class: 'project-icon', src: 'assets/project.svg', alt: '' }),
                name,
                arrowIcon(),
                el('span', { class: 'project-desc', text: description }),
                meta.childElementCount ? meta : null,
            ),
        );
    }

    function showPersonal(force = false) {
        if (personalRendered && !force) return;
        projectList.setAttribute('aria-busy', 'true');
        const loadingTimer = setTimeout(() => renderLoading(projectList, 3), 150);

        loadRepos()
            .then((repos) => {
                personalRendered = true;
                countPersonal.textContent = repos.length ? `· ${repos.length}` : '';
                if (!repos.length) {
                    renderProjectsState('Nothing public yet', 'New projects land here as soon as they hit GitHub.', false);
                    return;
                }
                projectList.replaceChildren(...repos.map((repo) => repoRow(repo)));
            })
            .catch(() => {
                countPersonal.textContent = '';
                renderProjectsState("Couldn't reach GitHub", 'The API might be rate limited. Give it a minute, or open my profile directly.', true);
            })
            .finally(() => {
                clearTimeout(loadingTimer);
                projectList.setAttribute('aria-busy', 'false');
            });
    }

    function showContributions() {
        const group = contribList.closest('.project-group');
        if (!CONTRIBUTIONS.length) {
            group.hidden = true;
            return;
        }
        if (contribRendered) return;
        contribList.setAttribute('aria-busy', 'true');
        const loadingTimer = setTimeout(() => renderLoading(contribList, CONTRIBUTIONS.length), 150);

        loadContributions()
            .then((repos) => {
                contribRendered = !repos.some((r) => r.offline);
                countContrib.textContent = `· ${repos.length}`;
                contribList.replaceChildren(...repos.map((repo) => repoRow(repo, { showOwner: true })));
            })
            .finally(() => {
                clearTimeout(loadingTimer);
                contribList.setAttribute('aria-busy', 'false');
            });
    }

    appHooks.projects = {
        open: () => {
            showPersonal();
            showContributions();
        },
    };

    /* ======================================================================
       Links window
       ====================================================================== */
    $$('[data-copy]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const ok = await copyText(btn.dataset.copy);
            toast(ok ? `${btn.dataset.copyLabel} copied: ${btn.dataset.copy}` : `${btn.dataset.copyLabel}: ${btn.dataset.copy}`);
        });
    });

    /* ======================================================================
       Music window
       ====================================================================== */
    const playlistList = $('#playlist-list');
    const musicPlayer = $('#music-player');
    const playlistRows = new Map();
    let playlistsRefreshed = false;

    const playlistId = (url) => (url.match(/playlist\/([A-Za-z0-9]+)/) || [])[1];

    $('#music-sub').textContent = `${PLAYLISTS.length} playlist${PLAYLISTS.length === 1 ? '' : 's'} on Spotify`;

    function playlistRow(playlist) {
        const id = playlistId(playlist.url);
        const row = {
            data: playlist,
            cover: el('img', { class: 'playlist-cover', alt: '', width: '48', height: '48', ...(playlist.cover && { src: playlist.cover }) }),
            title: el('strong', { text: playlist.title }),
            hint: el('span', { class: 'playlist-hint', 'aria-hidden': 'true', text: 'Listen' }),
            open: el('a', {
                class: 'playlist-open',
                href: playlist.url,
                target: '_blank',
                rel: 'noopener noreferrer',
                'aria-label': `Open ${playlist.title} in Spotify`,
                'data-tip': 'Open in Spotify',
            }, arrowIcon()),
        };
        row.main = el('button', {
            class: 'playlist-main',
            type: 'button',
            'aria-expanded': 'false',
            'aria-controls': 'music-player',
        },
            row.cover,
            el('span', { class: 'playlist-text' }, row.title, el('small', { text: 'Playlist' })),
            row.hint,
        );
        row.main.addEventListener('click', () => showPlayer(row.li.classList.contains('is-open') ? null : id));
        row.li = el('li', { class: 'playlist' }, row.main, row.open);
        playlistRows.set(id, row);
        return row.li;
    }

    // loads one playlist into the Spotify player above the list; null hides it
    function showPlayer(id) {
        playlistRows.forEach((row, rowId) => {
            const on = rowId === id;
            row.li.classList.toggle('is-open', on);
            row.main.setAttribute('aria-expanded', String(on));
            row.hint.textContent = on ? 'Hide' : 'Listen';
        });
        if (!id) {
            musicPlayer.replaceChildren();
            musicPlayer.hidden = true;
            return;
        }
        musicPlayer.replaceChildren(el('iframe', {
            src: `https://open.spotify.com/embed/playlist/${id}?utm_source=generator&theme=0`,
            title: `Spotify player: ${playlistRows.get(id).data.title}`,
            allow: 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture',
        }));
        musicPlayer.hidden = false;
    }

    function refreshPlaylists() {
        if (playlistsRefreshed) return;
        playlistsRefreshed = true;
        playlistRows.forEach((row) => {
            fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(row.data.url)}`)
                .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.status))))
                .then((info) => {
                    if (info.title) {
                        row.data.title = info.title;
                        row.title.textContent = info.title;
                        row.open.setAttribute('aria-label', `Open ${info.title} in Spotify`);
                    }
                    if (info.thumbnail_url) row.cover.src = info.thumbnail_url;
                })
                .catch(() => { /* Spotify didn't answer, keep the title and cover from the config */ });
        });
    }

    playlistList.replaceChildren(...PLAYLISTS.filter((p) => playlistId(p.url)).map(playlistRow));

    appHooks.music = {
        open: refreshPlaylists,
        close: () => showPlayer(null),
    };

    /* ======================================================================
       Calculator
       ====================================================================== */
    const calcExpr = $('#calc-expr');
    const calcResult = $('#calc-result');
    const calc = { expr: '', history: '', fresh: false, error: false };
    const OPS = ['+', '-', '*', '/'];

    const prettyExpr = (s) => s
        .replace(/(\d)([+\-*/])/g, '$1 $2 ')
        .replace(/\*/g, '×')
        .replace(/\//g, '÷')
        .replace(/-/g, '−');

    function tokenize(expr) {
        const tokens = [];
        let i = 0;
        while (i < expr.length) {
            const ch = expr[i];
            const prev = tokens[tokens.length - 1];
            const unary = ch === '-' && (prev === undefined || OPS.includes(prev));
            if (/[\d.]/.test(ch) || unary) {
                let num = unary ? '-' : '';
                if (unary) i++;
                while (i < expr.length && /[\d.]/.test(expr[i])) num += expr[i++];
                if (num === '-' || num === '.' || num === '-.') throw new Error('bad number');
                tokens.push(num);
            } else if (OPS.includes(ch)) {
                tokens.push(ch);
                i++;
            } else {
                throw new Error('bad char');
            }
        }
        return tokens;
    }

    // Shunting-yard, so 2+3*4 is 14 and nothing goes near eval()
    function evaluate(expr) {
        const tokens = tokenize(expr);
        const prec = { '+': 1, '-': 1, '*': 2, '/': 2 };
        const out = [];
        const ops = [];
        const apply = () => {
            const op = ops.pop();
            const b = out.pop();
            const a = out.pop();
            if (a === undefined || b === undefined) throw new Error('syntax');
            if (op === '/' && b === 0) throw new Error('div0');
            out.push(op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b);
        };
        for (const t of tokens) {
            if (OPS.includes(t)) {
                while (ops.length && prec[ops[ops.length - 1]] >= prec[t]) apply();
                ops.push(t);
            } else {
                out.push(parseFloat(t));
            }
        }
        while (ops.length) apply();
        if (out.length !== 1 || !Number.isFinite(out[0])) throw new Error('syntax');
        return out[0];
    }

    function formatNumber(n) {
        if (Object.is(n, -0)) n = 0;
        const abs = Math.abs(n);
        if (abs !== 0 && (abs >= 1e15 || abs < 1e-9)) return n.toExponential(6).replace(/\.?0+e/, 'e');
        return String(parseFloat(n.toPrecision(12)));
    }

    function currentNumber() {
        const match = calc.expr.match(/-?[\d.]*$/);
        return match ? match[0] : '';
    }

    function fitResult() {
        let size = 40;
        calcResult.style.setProperty('--calc-size', `${size}px`);
        while (calcResult.scrollWidth > calcResult.clientWidth && size > 16) {
            size -= 2;
            calcResult.style.setProperty('--calc-size', `${size}px`);
        }
    }

    function renderCalc(errorText) {
        calcExpr.textContent = calc.history;
        calcResult.textContent = errorText || prettyExpr(calc.expr) || '0';
        fitResult();
    }

    function calcInput(key) {
        if (calc.error) {
            calc.error = false;
            calc.expr = '';
        }

        if (key === 'clear') {
            calc.expr = '';
            calc.history = '';
            calc.fresh = false;
        } else if (key === 'back') {
            calc.expr = calc.fresh ? '' : calc.expr.slice(0, -1);
            calc.fresh = false;
        } else if (key === '=') {
            let expr = calc.expr.replace(/[+\-*/.]+$/, '');
            if (!expr) return;
            try {
                const value = formatNumber(evaluate(expr));
                calc.history = `${prettyExpr(expr)} =`;
                calc.expr = value;
                calc.fresh = true;
            } catch (err) {
                calc.history = `${prettyExpr(expr)} =`;
                calc.error = true;
                renderCalc(err.message === 'div0' ? "Can't divide by 0" : 'Error');
                return;
            }
        } else if (OPS.includes(key)) {
            calc.fresh = false;
            const last = calc.expr.slice(-1);
            if (!calc.expr) {
                if (key === '-') calc.expr = '-';
                else calc.expr = `0${key}`;
            } else if (OPS.includes(last)) {
                // allow a negative number right after * or /, otherwise swap the operator
                if (key === '-' && (last === '*' || last === '/')) calc.expr += key;
                else calc.expr = calc.expr.replace(/[+\-*/]+$/, '') + key;
                if (calc.expr === key) calc.expr = key === '-' ? '-' : '';
            } else {
                calc.expr = calc.expr.replace(/\.$/, '') + key;
            }
        } else if (key === '%') {
            const num = currentNumber();
            if (num && num !== '-') {
                const value = formatNumber(parseFloat(num) / 100);
                calc.expr = calc.expr.slice(0, -num.length) + value;
                calc.fresh = false;
            }
        } else if (key === '.') {
            if (calc.fresh) {
                calc.expr = '';
                calc.fresh = false;
            }
            const num = currentNumber();
            if (num.includes('.')) return;
            calc.expr += /\d$/.test(calc.expr) ? '.' : '0.';
        } else if (/^\d$/.test(key)) {
            if (calc.fresh) {
                calc.expr = '';
                calc.fresh = false;
            }
            const num = currentNumber();
            if (num === '0' || num === '-0') calc.expr = calc.expr.slice(0, -1) + key;
            else if (calc.expr.length < 40) calc.expr += key;
        }
        renderCalc();
    }

    $$('.calc-btn').forEach((btn) => {
        btn.addEventListener('click', () => calcInput(btn.dataset.key));
    });

    const CALC_KEYS = {
        Enter: '=', '=': '=', Backspace: 'back', Escape: 'clear', Delete: 'clear',
        '+': '+', '-': '-', '*': '*', x: '*', X: '*', '/': '/', '%': '%', '.': '.', ',': '.',
    };

    document.addEventListener('keydown', (e) => {
        if (activeApp !== 'calculator' || !isOpen('calculator') || isMinimized('calculator')) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.target.closest('input, textarea')) return;
        if (e.key === 'Escape' && !launcher.hidden) return;
        const key = /^\d$/.test(e.key) ? e.key : CALC_KEYS[e.key];
        if (!key) return;
        e.preventDefault();
        calcInput(key);
        const btn = $(`.calc-btn[data-key="${CSS.escape(key)}"]`);
        if (btn) {
            btn.classList.add('is-pressed');
            setTimeout(() => btn.classList.remove('is-pressed'), 90);
        }
    });

    appHooks.calculator = {
        close: () => {
            calc.expr = '';
            calc.history = '';
            calc.fresh = false;
            calc.error = false;
            renderCalc();
        },
    };
    renderCalc();

    /* ======================================================================
       Terminal
       ====================================================================== */
    const term = {
        root: $('#terminal'),
        out: $('#terminal-output'),
        input: $('#terminal-input'),
        promptTemplate: $('#terminal-prompt-line .prompt').cloneNode(true),
        history: [],
        historyIndex: 0,
        draft: '',
        greeted: false,
    };

    const span = (text, cls) => el('span', cls ? { class: cls, text } : { text });
    const link = (href, text) => el('a', { href, target: '_blank', rel: 'noopener noreferrer', text });

    function print(...parts) {
        term.out.append(el('div', {}, ...parts));
    }

    function scrollTerminal() {
        term.root.scrollTop = term.root.scrollHeight;
    }

    const APPS = ['home', 'terminal', 'projects', 'links', 'music', 'calculator'];
    const FILES = { 'README.md': 'file', 'links.txt': 'file', 'projects/': 'dir', 'music/': 'dir' };

    function printReadme() {
        print(span('# izitchar', 't-bold'));
        print("Hellooo, i'm izitchar.");
        print('Currently majoring in Cybersecurity at Binus University.');
        print('Into security, ethical hacking and the hacking mindset (the good kind).');
        print('Also building personal projects, contributing to open source and making content.');
    }

    function printSocials() {
        const rows = el('div', { class: 't-table' });
        SOCIALS.forEach((s) => {
            rows.append(span(s.name, 't-accent'), s.url ? link(s.url, s.label) : span(s.label));
        });
        term.out.append(rows);
    }

    function printNeofetch() {
        const rows = [
            ['OS', 'Kali Linux (in your browser)'],
            ['Host', 'izitchar personal page'],
            ['Major', 'Cybersecurity'],
            ['Campus', 'Binus University'],
            ['Into', 'security, ethical hacking'],
            ['Shell', 'zsh, sort of'],
        ];
        print(span('izitchar', 'c-accent t-bold'), '@', span('kali', 'c-accent t-bold'));
        print(span('-------------', 't-muted'));
        rows.forEach(([k, v]) => print(span(`${k}: `, 't-accent'), v));
        const blocks = el('div', { class: 'neofetch-colors', style: 'margin-top:6px' });
        for (let i = 0; i < 8; i++) blocks.append(el('span'));
        term.out.append(blocks);
    }

    function printHelp() {
        const cmds = [
            ['help', 'show this list'],
            ['whoami', "who's behind the keyboard"],
            ['neofetch', 'quick intro'],
            ['ls', 'list files'],
            ['cat <file>', 'print a file, try README.md'],
            ['cd <dir>', 'open a folder'],
            ['open <app>', `open an app: ${APPS.filter((a) => a !== 'terminal').join(', ')}`],
            ['projects', 'list my GitHub repos'],
            ['playlists', 'list my Spotify playlists'],
            ['socials', 'where to find me'],
            ['history', "commands you've typed"],
            ['date', 'current date and time'],
            ['echo <text>', 'print some text'],
            ['clear', 'clear the screen (Ctrl+L)'],
            ['exit', 'close the terminal'],
        ];
        const table = el('div', { class: 't-table' });
        cmds.forEach(([c, d]) => table.append(span(c, 't-accent'), span(d)));
        term.out.append(table);
        const tip = isMobile()
            ? 'Tab autocompletes, ↑/↓ goes through history.'
            : `Tab autocompletes, ↑/↓ goes through history, ${TERMINAL_SHORTCUT} opens a terminal from anywhere.`;
        term.out.append(el('div', { class: 't-muted', style: 'margin-top:8px', text: tip }));
    }

    async function printProjects() {
        print(span(`fetching github.com/${GITHUB_USER} ...`, 't-muted'));
        scrollTerminal();
        const [personal, contrib] = await Promise.allSettled([loadRepos(), loadContributions()]);

        const repoTable = (repos, withOwner) => {
            const table = el('div', { class: 't-table', style: 'margin-left:2ch' });
            repos.forEach((repo) => {
                const label = withOwner && repo.owner ? `${repo.owner}/${repo.name}` : repo.name;
                table.append(
                    link(repo.url, label),
                    span(`${repo.language ? `[${repo.language}] ` : ''}${repo.description || ''}`, 't-muted'),
                );
            });
            term.out.append(table);
        };

        print(span('personal/', 'c-accent t-bold'));
        if (personal.status === 'rejected') print(span("  couldn't reach GitHub right now, try again in a bit.", 't-err'));
        else if (!personal.value.length) print('  no public repos yet.');
        else repoTable(personal.value, false);

        if (CONTRIBUTIONS.length && contrib.status === 'fulfilled') {
            term.out.append(el('div', { style: 'margin-top:8px' }, span('contributions/', 'c-accent t-bold')));
            repoTable(contrib.value, true);
        }

        term.out.append(el('div', { class: 't-muted', style: 'margin-top:8px', text: "run 'open projects' for the window version." }));
    }

    const COMMANDS = {
        help: printHelp,
        whoami: () => print('izitchar'),
        neofetch: printNeofetch,
        about: printReadme,
        ls: (args) => {
            const target = args.filter((a) => !a.startsWith('-'))[0];
            if (target) {
                const dir = target.replace(/^\.\//, '').replace(/^~\//, '').replace(/\/$/, '');
                if (dir === 'projects') {
                    const row = el('div', {}, span('personal/', 'c-accent t-bold'));
                    if (CONTRIBUTIONS.length) row.append('  ', span('contributions/', 'c-accent t-bold'));
                    term.out.append(row);
                    return undefined;
                }
                if (dir === 'music') {
                    if (!PLAYLISTS.length) return undefined;
                    const row = el('div');
                    PLAYLISTS.forEach((p, i) => {
                        if (i) row.append('  ');
                        row.append(link(p.url, /\s/.test(p.title) ? `'${p.title}'` : p.title));
                    });
                    term.out.append(row);
                    return undefined;
                }
                if (!Object.hasOwn(FILES, target) && !Object.hasOwn(FILES, `${dir}/`) && dir !== '~' && dir !== '.') {
                    return print(span(`ls: cannot access '${target}': No such file or directory`, 't-err'));
                }
                if (FILES[target] === 'file' || FILES[dir] === 'file') return print(target);
            }
            const row = el('div');
            Object.entries(FILES).forEach(([name, type], i) => {
                if (i) row.append('  ');
                row.append(span(name, type === 'dir' ? 'c-accent t-bold' : ''));
            });
            term.out.append(row);
        },
        cat: (args) => {
            const file = args[0];
            if (!file) return print(span('cat: missing file operand', 't-err'));
            const key = file.replace(/^\.\//, '').replace(/^~\//, '');
            if (key === 'README.md') return printReadme();
            if (key === 'links.txt') return printSocials();
            if (FILES[`${key.replace(/\/$/, '')}/`]) return print(span(`cat: ${file}: Is a directory`, 't-err'));
            return print(span(`cat: ${file}: No such file or directory`, 't-err'));
        },
        cd: (args) => {
            const dir = (args[0] || '~').replace(/^\.\//, '').replace(/^~\//, '').replace(/\/$/, '');
            if (dir === '~' || dir === '' || dir === '.') return undefined;
            if (dir === 'projects' || dir === 'music') {
                print(span(`opening ~/${dir} ...`, 't-muted'));
                openApp(dir, { focusContent: false });
                return undefined;
            }
            return print(span(`cd: no such file or directory: ${args[0]}`, 't-err'));
        },
        open: (args) => {
            const app = (args[0] || '').toLowerCase();
            if (app === 'readme' || app === 'readme.md') return openApp('home', { focusContent: false });
            if (!APPS.includes(app)) {
                return print(span(`open: unknown app '${args[0] || ''}'. try: ${APPS.join(', ')}`, 't-err'));
            }
            if (app === 'terminal') return print("you're already in it ;)");
            return openApp(app, { focusContent: false });
        },
        projects: printProjects,
        playlists: () => {
            if (!PLAYLISTS.length) return print('no playlists yet.');
            PLAYLISTS.forEach((p) => print(span('♪ ', 't-accent'), link(p.url, p.title)));
            term.out.append(el('div', { class: 't-muted', style: 'margin-top:8px', text: "run 'open music' to play them here." }));
            return undefined;
        },
        socials: printSocials,
        links: printSocials,
        history: () => {
            term.history.forEach((cmd, i) => print(span(String(i + 1).padStart(4, ' '), 't-muted'), `  ${cmd}`));
        },
        date: () => print(new Date().toString()),
        echo: (args, raw) => print(raw.replace(/^\S+\s?/, '').replace(/^(['"])(.*)\1$/, '$2')),
        clear: () => term.out.replaceChildren(),
        exit: () => closeApp('terminal'),
        pwd: () => print('/home/izitchar'),
        hostname: () => print('kali'),
        uname: (args) => print(args.includes('-a') ? 'Linux kali 6.12.0-kali1-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux' : 'Linux'),
        sudo: () => print(span('izitchar is not in the sudoers file. This incident will be reported.', 't-err')),
    };

    const COMPLETE_ARGS = {
        cat: Object.keys(FILES),
        cd: Object.keys(FILES).filter((f) => f.endsWith('/')),
        ls: Object.keys(FILES).filter((f) => f.endsWith('/')),
        open: APPS,
    };

    function echoCommand(text) {
        const row = el('div', { class: 't-cmd' }, term.promptTemplate.cloneNode(true), span(text, 't-cmd-text'));
        term.out.append(row);
    }

    async function runCommand(raw) {
        const line = raw.trim();
        echoCommand(raw);
        if (!line) return;

        term.history.push(line);
        const [name, ...args] = line.split(/\s+/);
        const key = name.toLowerCase();
        const command = Object.hasOwn(COMMANDS, key) ? COMMANDS[key] : null;
        if (command) await command(args, line);
        else print(span(`zsh: command not found: ${name}`, 't-err'));
    }

    function complete() {
        const value = term.input.value;
        const parts = value.split(/\s+/);
        let options;
        let partial;
        if (parts.length <= 1) {
            partial = parts[0] || '';
            options = Object.keys(COMMANDS).filter((c) => c.startsWith(partial.toLowerCase()));
        } else {
            partial = parts[parts.length - 1];
            const cmd = parts[0].toLowerCase();
            options = (Object.hasOwn(COMPLETE_ARGS, cmd) ? COMPLETE_ARGS[cmd] : []).filter((o) => o.startsWith(partial));
        }
        if (!options.length) return;
        if (options.length === 1) {
            const done = options[0] + (options[0].endsWith('/') || parts.length > 1 ? '' : ' ');
            parts[parts.length - 1] = done;
            term.input.value = parts.join(' ');
            return;
        }
        // several matches: show them like zsh does
        echoCommand(value);
        print(options.join('  '));
        scrollTerminal();
    }

    term.input.addEventListener('keydown', async (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const value = term.input.value;
            term.input.value = '';
            term.historyIndex = term.history.length + (value.trim() ? 1 : 0);
            term.draft = '';
            await runCommand(value);
            term.historyIndex = term.history.length;
            scrollTerminal();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (!term.history.length) return;
            if (term.historyIndex === term.history.length) term.draft = term.input.value;
            term.historyIndex = Math.max(0, term.historyIndex - 1);
            term.input.value = term.history[term.historyIndex];
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (term.historyIndex >= term.history.length) return;
            term.historyIndex++;
            term.input.value = term.historyIndex === term.history.length ? term.draft : term.history[term.historyIndex];
        } else if (e.key === 'Tab') {
            e.preventDefault();
            complete();
        } else if (e.key.toLowerCase() === 'l' && e.ctrlKey) {
            e.preventDefault();
            term.out.replaceChildren();
        } else if (e.key.toLowerCase() === 'c' && e.ctrlKey && !window.getSelection().toString()) {
            e.preventDefault();
            echoCommand(`${term.input.value}^C`);
            term.input.value = '';
            scrollTerminal();
        }
    });

    term.root.addEventListener('click', () => {
        if (!window.getSelection().toString()) term.input.focus({ preventScroll: true });
    });

    function greet() {
        if (term.greeted) return;
        term.greeted = true;
        const first = el('div');
        const second = el('div', { class: 't-muted' });
        term.out.append(first, second);
        const lines = [
            [first, 'Welcome to izitchar@kali'],
            [second, "Type 'help' to see what you can do here, or 'neofetch' for a quick intro."],
        ];
        if (reducedMotion.matches) {
            lines.forEach(([node, text]) => { node.textContent = text; });
            return;
        }
        let lineIndex = 0;
        let charIndex = 0;
        const step = () => {
            const [node, text] = lines[lineIndex];
            charIndex = Math.min(text.length, charIndex + 2);
            node.textContent = text.slice(0, charIndex);
            if (charIndex >= text.length) {
                lineIndex++;
                charIndex = 0;
            }
            if (lineIndex < lines.length) setTimeout(step, 12);
        };
        step();
    }

    appHooks.terminal = {
        open: greet,
        focus: () => term.input.focus({ preventScroll: true }),
    };

    /* ======================================================================
       Start
       ====================================================================== */
    openApp('home', { focusContent: false });
})();

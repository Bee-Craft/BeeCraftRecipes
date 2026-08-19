const SERVER_IP = "play.cursormc.ru";
const DISCORD_URL = "https://discord.gg/ТВОЯ_ССЫЛКА";
const HOTMC_URL = "https://hotmc.ru/ТВОЯ_ССЫЛКА_НА_СЕРВЕР";

initFrameBuster();

const teamMembers = [
    {
        name: "Xviizyk",
        role: "Владелец, кодер, главный няшка всего сервера",
        bio: "Пишет ядро мода с нуля, балансирует экономику и следит, чтобы новая фича не сломала чей-то дом.",
        tags: ["Java", "Бэкенд", "Баланс"]
    },
    {
        name: "Yoteto",
        role: "Совладелец, дизайнер",
        bio: "Придумывает визуальный стиль сервера — от текстур до интерфейсов — и следит за атмосферой лора.",
        tags: ["UI/UX", "Текстуры", "Лор"]
    },
    {
        name: "Neadapter",
        role: "Совладелец, кодер, пиар-агент",
        bio: "Держит связь с игроками, разбирает баг-репорты и запускает ивенты, о которых потом долго вспоминают.",
        tags: ["Комьюнити", "Ивенты", "QA"]
    }
];

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.addEventListener("DOMContentLoaded", () => {
    safeRun(setLinks);
    safeRun(initReveal);
    safeRun(renderTeam);
    safeRun(renderNews);
    safeRun(initNewsFilters);
    safeRun(initServerStatus);
    safeRun(initPages);
    safeRun(initCopyIP);
    safeRun(initSoundToggle);
    safeRun(initDayNight);
    safeRun(initMagnetic);
    safeRun(initTilt);
    safeRun(initBlock);
    safeRun(initClickerAuth);
    safeRun(initKonami);
    safeRun(initShortcuts);
    safeRun(initEmberTrail);
    safeRun(initCopyProtection);
    safeRun(initRecipesBook);
    safeRun(initClickerRoadmap);
    safeRun(initClickerReset);
    safeRun(updateClickerDisplay);
    safeRun(initWiki);

    safeRun(() => initLoader(() => {
        safeRun(initHeroTyping);
        safeRun(initEmberField);
    }));
});

function safeRun(fn) {
    try {
        fn();
    } catch (err) {
        console.error(`CursorMC: ошибка в ${fn.name}`, err);
    }
}

function setLinks() {
    document.querySelectorAll("[data-discord]").forEach(el => el.href = DISCORD_URL);
    document.querySelectorAll("[data-hotmc]").forEach(el => el.href = HOTMC_URL);
    document.querySelectorAll("[data-ip]").forEach(el => el.textContent = SERVER_IP);
}

function renderTeam() {
    const container = document.getElementById("team-container");
    if (!container) return;

    teamMembers.forEach(member => {
        const card = document.createElement("div");
        card.className = "team-card reveal";
        const tags = (member.tags || []).map(t => `<span>${escapeHTML(t)}</span>`).join("");
        card.innerHTML = `
            <div class="team-avatar-wrap"><div class="team-skel"></div></div>
            <div class="team-name">${escapeHTML(member.name)}</div>
            <div class="team-role">${escapeHTML(member.role)}</div>
            ${member.bio ? `<p class="team-bio">${escapeHTML(member.bio)}</p>` : ""}
            ${tags ? `<div class="team-tags">${tags}</div>` : ""}
        `;
        container.appendChild(card);

        const img = new Image();
        img.onload = () => {
            const wrap = card.querySelector(".team-avatar-wrap");
            wrap.innerHTML = "";
            img.className = "team-avatar";
            img.alt = member.name;
            wrap.appendChild(img);
        };
        img.onerror = () => {
            const wrap = card.querySelector(".team-avatar-wrap");
            wrap.innerHTML = `<div class="team-skel" style="display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);color:var(--text-faint);animation:none;">?</div>`;
        };
        img.src = `https://minotar.net/helm/${encodeURIComponent(member.name)}/150.png`;
    });

    if (revealObserver) {
        document.querySelectorAll("#team-container .reveal").forEach(el => revealObserver.observe(el));
    } else {
        document.querySelectorAll("#team-container .reveal").forEach(el => el.classList.add("active"));
    }
}

function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

let revealObserver;
function initReveal() {
    revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));
}

function initHeroTyping() {
    const el = document.getElementById("heroKicker");
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.textContent = "> добро пожаловать на сервер";
        return;
    }

    const phrases = [
        "> инициализация мира...",
        "> загрузка авторского лора...",
        "> добро пожаловать на сервер"
    ];
    let phraseIndex = 0, charIndex = 0, deleting = false;
    const caret = `<span class="cursor-caret"></span>`;

    function tick() {
        const current = phrases[phraseIndex];
        if (!deleting) {
            charIndex++;
            el.innerHTML = current.slice(0, charIndex) + caret;
            if (charIndex === current.length) {
                if (phraseIndex === phrases.length - 1) return;
                deleting = true;
                setTimeout(tick, 1100);
                return;
            }
        } else {
            charIndex--;
            el.innerHTML = current.slice(0, charIndex) + caret;
            if (charIndex === 0) {
                deleting = false;
                phraseIndex++;
            }
        }
        setTimeout(tick, deleting ? 28 : 42);
    }
    tick();
}

function initEmberField() {
    const canvas = document.getElementById("emberCanvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    const hero = canvas.closest(".hero");
    let particles = [];
    let w, h, dpr;

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = hero.clientWidth;
        h = hero.clientHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    function spawnAmbient() {
        if (particles.length > 60) return;
        particles.push({
            x: Math.random() * w,
            y: h + 10,
            r: Math.random() * 1.8 + 0.6,
            vy: -(Math.random() * 0.5 + 0.25),
            vx: (Math.random() - 0.5) * 0.3,
            life: 1,
            decay: Math.random() * 0.0025 + 0.0012
        });
    }

    function spawnBurst(x, y) {
        for (let i = 0; i < 4; i++) {
            particles.push({
                x, y,
                r: Math.random() * 1.6 + 0.6,
                vy: -(Math.random() * 0.6 + 0.2),
                vx: (Math.random() - 0.5) * 1.2,
                life: 1,
                decay: Math.random() * 0.01 + 0.008
            });
        }
    }

    hero.addEventListener("pointermove", e => {
        const rect = hero.getBoundingClientRect();
        spawnBurst(e.clientX - rect.left, e.clientY - rect.top);
    });

    function loop() {
        ctx.clearRect(0, 0, w, h);
        if (Math.random() < 0.35) spawnAmbient();

        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.life -= p.decay;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 157, 77, ${Math.max(p.life, 0) * 0.65})`;
            ctx.fill();
        });
        particles = particles.filter(p => p.life > 0 && p.y > -10);

        requestAnimationFrame(loop);
    }
    loop();
}

async function initServerStatus() {
    const targets = document.querySelectorAll("[data-status-dot]");
    const texts = document.querySelectorAll("[data-status-text]");
    if (!targets.length) return;

    setStatus("loading", "проверка статуса...");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
        const res = await fetch(`https://api.mcsrvstat.us/3/${encodeURIComponent(SERVER_IP)}`, { signal: controller.signal });
        if (!res.ok) throw new Error("bad response");
        const data = await res.json();

        if (data.online) {
            const players = data.players?.online ?? 0;
            const max = data.players?.max ?? "?";
            setStatus("online", `онлайн · ${players}/${max} игроков`);
        } else {
            setStatus("offline", "сервер сейчас офлайн");
        }
    } catch (e) {
        setStatus("unknown", e.name === "AbortError" ? "статус недоступен (таймаут)" : "статус недоступен");
    } finally {
        clearTimeout(timeoutId);
    }

    function setStatus(state, text) {
        targets.forEach(dot => {
            dot.classList.remove("online", "offline");
            if (state === "online") dot.classList.add("online");
            if (state === "offline") dot.classList.add("offline");
        });
        texts.forEach(t => t.textContent = text);
    }
}

function initCopyIP() {
    document.querySelectorAll("[data-copy-ip]").forEach(btn => {
        btn.addEventListener("click", () => copyIP());
    });
}

const copyFlavorLines = [
    "Заноси в лаунчер и выживай.",
    "Мир уже ждёт первого игрока — это можешь быть ты.",
    "Не забудь версию Java — она в Discord.",
    "Осторожно: затягивает с первого коннекта.",
    "Сохранено. Осталось только зайти."
];

function copyIP() {
    const line = copyFlavorLines[Math.floor(Math.random() * copyFlavorLines.length)];
    const finish = () => showToast(`IP «${SERVER_IP}» скопирован`, line);

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(SERVER_IP).then(finish).catch(() => fallbackCopy(finish));
    } else {
        fallbackCopy(finish);
    }
}

function fallbackCopy(cb) {
    const ta = document.createElement("textarea");
    ta.value = SERVER_IP;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    cb();
}

let toastGen = 0;
let toastQueue = [];
let toastBusy = false;

function showToast(message, subtitle = "") {
    toastQueue.push({ message, subtitle });
    if (!toastBusy) processToastQueue();
}

function processToastQueue() {
    const next = toastQueue.shift();
    if (!next) { toastBusy = false; return; }
    toastBusy = true;
    runToastAnimation(next.message, next.subtitle, () => {
        setTimeout(processToastQueue, 120);
    });
}

function runToastAnimation(message, subtitle, onComplete) {
    const toast = document.getElementById("toast");
    if (!toast) return onComplete();
    const titleEl = toast.querySelector(".msg");
    const subEl = toast.querySelector("[data-toast-sub]");
    if (!titleEl || !subEl) return onComplete();

    const gen = ++toastGen;
    const alive = () => gen === toastGen;

    toast.setAttribute("aria-live", "off");
    titleEl.textContent = "";
    subEl.textContent = "";
    toast.classList.add("show");

    if (prefersReducedMotion()) {
        titleEl.textContent = message;
        subEl.textContent = subtitle;
        toast.setAttribute("aria-live", "polite");
        setTimeout(() => {
            if (alive()) toast.classList.remove("show");
            onComplete();
        }, 2600);
        return;
    }

    function typeInto(el, text, speed, done) {
        let i = 0;
        (function step() {
            if (!alive()) return;
            if (i <= text.length) {
                el.textContent = text.slice(0, i);
                i++;
                setTimeout(step, speed);
            } else {
                done();
            }
        })();
    }

    function eraseFrom(el, speed, pauseAfterFirst, done) {
        const text = el.textContent;
        if (!text) return done();
        el.textContent = text.slice(1);
        setTimeout(() => {
            if (!alive()) return;
            (function step() {
                if (!alive()) return;
                const remaining = el.textContent;
                if (remaining.length > 0) {
                    el.textContent = remaining.slice(1);
                    setTimeout(step, speed);
                } else {
                    done();
                }
            })();
        }, pauseAfterFirst);
    }

    setTimeout(() => {
        if (!alive()) return;
        typeInto(titleEl, message, 30, () => {
            if (!alive()) return;
            toast.setAttribute("aria-live", "polite");
            if (subtitle) {
                setTimeout(() => {
                    if (!alive()) return;
                    typeInto(subEl, subtitle, 22, () => holdThenErase());
                }, 180);
            } else {
                holdThenErase();
            }
        });
    }, 460);

    function holdThenErase() {
        if (!alive()) return;
        const holdMs = Math.min(4200, Math.max(1800, (message.length + subtitle.length) * 45));
        setTimeout(() => {
            if (!alive()) return;
            const afterTitle = () => {
                if (!alive()) return;
                eraseFrom(titleEl, 22, 260, () => {
                    if (!alive()) return;
                    toast.classList.remove("show");
                    setTimeout(onComplete, 460);
                });
            };
            if (subtitle) {
                eraseFrom(subEl, 18, 220, afterTitle);
            } else {
                afterTitle();
            }
        }, holdMs);
    }
}

function initPages() {
    const pages = document.querySelectorAll(".page");
    if (!pages.length) return;

    const countBadge = document.querySelector("[data-rules-count]");
    if (countBadge) {
        const ruleCount = document.querySelectorAll('.page[data-page="rules"] .rules-list li.rule-item').length;
        countBadge.textContent = `${ruleCount} правил`;
    }

    function showPage(name, opts = {}) {
        let found = false;
        let wasAlreadyActive = false;
        pages.forEach(p => {
            const match = p.dataset.page === name;
            if (match && p.classList.contains("active")) wasAlreadyActive = true;
            p.classList.toggle("active", match);
            if (match) found = true;
        });
        if (!found) return;

        if (name === "clicker" && typeof window.cursormcCheckClickerAuth === "function") {
            window.cursormcCheckClickerAuth();
        }

        document.querySelectorAll(".tab-btn").forEach(btn => {
            const isActive = btn.dataset.pageLink === name;
            btn.classList.toggle("active", isActive);
            btn.setAttribute("aria-selected", isActive ? "true" : "false");
        });

        const activePage = document.querySelector(`.page[data-page="${name}"]`);
        if (activePage) {
            activePage.querySelectorAll(".reveal:not(.active)").forEach(el => el.classList.add("active"));
        }

        if (!opts.silent && !wasAlreadyActive) {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
            playClick();
        }
    }

    document.querySelectorAll("[data-page-link]").forEach(el => {
        el.addEventListener("click", e => {
            e.preventDefault();
            showPage(el.dataset.pageLink);
        });
        if (el.tagName !== "BUTTON" && el.tagName !== "A") {
            if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
            if (!el.hasAttribute("role")) el.setAttribute("role", "button");
            el.addEventListener("keydown", e => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    showPage(el.dataset.pageLink);
                }
            });
        }
    });

    window.cursormcShowPage = showPage;
}

function initLoader(onDone) {
    const loader = document.getElementById("loader");
    if (!loader) return onDone();

    if (prefersReducedMotion()) {
        loader.remove();
        return onDone();
    }

    const fill = document.getElementById("loaderFill");
    const text = document.getElementById("loaderText");
    const stages = [
        { at: 0, msg: "инициализация пространства..." },
        { at: 35, msg: "загрузка рецептов..." },
        { at: 70, msg: "придумывание правил на ходу..." },
        { at: 100, msg: "добро пожаловать." }
    ];

    let progress = 0;
    const step = () => {
        progress = Math.min(100, progress + Math.random() * 18 + 6);
        if (fill) fill.style.width = progress + "%";
        const stage = [...stages].reverse().find(s => progress >= s.at);
        if (text && stage) text.textContent = stage.msg;

        if (progress < 100) {
            setTimeout(step, 140 + Math.random() * 120);
        } else {
            setTimeout(() => {
                loader.classList.add("done");
                setTimeout(() => loader.remove(), 550);
                onDone();
            }, 220);
        }
    };
    step();
}

function initDayNight() {
    const btns = document.querySelectorAll(".js-daynight-toggle");
    if (!btns.length) return;

    btns.forEach(btn => {
        btn.addEventListener("click", () => {
            const isDay = document.body.classList.toggle("day-mode");
            btns.forEach(b => {
                b.setAttribute("aria-pressed", isDay ? "true" : "false");
                b.setAttribute("aria-label", isDay ? "Вернуть ночь" : "Переключить на день");
            });
            playClick();
        });
    });
}

function initKonami() {
    const seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let pos = 0;

    document.addEventListener("keydown", e => {
        const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (key === seq[pos]) {
            pos++;
            if (pos === seq.length) {
                pos = 0;
                activateCheatMode();
            }
        } else {
            pos = key === seq[0] ? 1 : 0;
        }
    });

    function activateCheatMode() {
        document.body.classList.add("cheat-mode", "cheat-mode-flash");
        setTimeout(() => document.body.classList.remove("cheat-mode-flash"), 700);
        setTimeout(() => document.body.classList.remove("cheat-mode"), 8000);
    }
}

let audioCtx;
function getAudioCtx() {
    if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
}

function isMuted() {
    return localStorage.getItem("cursormc_muted") === "1";
}

function playTone({ freq = 440, duration = 0.12, type = "square", gain = 0.06, glideTo = null, delay = 0 }) {
    if (isMuted()) return;
    const ctx = getAudioCtx();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    const t0 = ctx.currentTime + delay;
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + duration);

    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
}

function playClick() {
    playTone({ freq: 720, duration: 0.06, type: "square", gain: 0.05 });
}
function playMine() {
    playTone({ freq: 180, duration: 0.14, type: "square", gain: 0.07, glideTo: 60 });
}

function initSoundToggle() {
    const btns = document.querySelectorAll(".js-sound-toggle");
    if (!btns.length) return;
    const muted = isMuted();
    btns.forEach(btn => {
        btn.setAttribute("aria-pressed", muted ? "true" : "false");
        btn.setAttribute("aria-label", muted ? "Включить звук" : "Выключить звук");
        btn.addEventListener("click", () => {
            const nowMuted = !isMuted();
            localStorage.setItem("cursormc_muted", nowMuted ? "1" : "0");
            btns.forEach(b => {
                b.setAttribute("aria-pressed", nowMuted ? "true" : "false");
                b.setAttribute("aria-label", nowMuted ? "Включить звук" : "Выключить звук");
            });
            if (!nowMuted) playClick();
        });
    });
}

const blockTypes = [
    { key: "grass", label: "Трава", debris: "#866043" },
    { key: "dirt", label: "Земля", debris: "#866043" },
    { key: "stone", label: "Камень", debris: "#7c7c7c" },
    { key: "coal", label: "Угольная руда", debris: "#100f0f" },
    { key: "copper", label: "Медная руда", debris: "#b87333" },
    { key: "iron", label: "Железная руда", debris: "#dcdcdc" },
    { key: "redstone", label: "Красная руда", debris: "#e93e33" },
    { key: "gold", label: "Золотая руда", debris: "#f7c948" },
    { key: "emerald", label: "Изумрудная руда", debris: "#3ddc84" },
    { key: "diamond", label: "Алмазная руда", debris: "#62ede4" },
    { key: "legend", label: "Легендарный блок", debris: "#423d3f" },
    { key: "mythic", label: "Зачарованный незеритовый блок", debris: "#a259ff" }
];

const mineStages = [
    { count: 8, name: "Земля", sub: "Первые блоки в коллекции", blockKey: "dirt" },
    { count: 15, name: "Камень", sub: "Инструменты стали прочнее", blockKey: "stone" },
    { count: 35, name: "Уголь", sub: "Пошли первые находки", blockKey: "coal" },
    { count: 65, name: "Медь", sub: "Научились обрабатывать медь", blockKey: "copper" },
    { count: 100, name: "Железо", sub: "Настоящий шахтёр", blockKey: "iron" },
    { count: 160, name: "Редстоун", sub: "Схемы начинают щёлкать", blockKey: "redstone" },
    { count: 260, name: "Золото", sub: "Блеск на дне пещеры", blockKey: "gold" },
    { count: 420, name: "Изумруд", sub: "Такое ищут месяцами", blockKey: "emerald" },
    { count: 650, name: "Алмаз", sub: "Легендарная выдержка", blockKey: "diamond" },
    { count: 1200, name: "Мазохист", sub: "Тысяча с лишним блоков — вы держитесь на одном упорстве", blockKey: "legend" },
    { count: 10000, name: "???", sub: "Никто не знает, сколько кликов до этого блока. Узнаете, когда дойдёте.", blockKey: "mythic", secret: true }
];

window.clickerState = {
    mineCount: 0,
    stageIndex: 0,
    currentBlockKey: "grass",

    load() {
        try {
            const stored = localStorage.getItem("cursormc_clicker");
            if (stored) {
                const data = JSON.parse(stored);
                this.mineCount = data.mineCount || 0;

                this.stageIndex = data.stageIndex ?? data.eraIndex ?? 0;
                this.currentBlockKey = data.currentBlockKey || "grass";
            }
        } catch (e) {
            console.error("Failed to load clicker state", e);
        }
    },

    save() {
        try {
            localStorage.setItem("cursormc_clicker", JSON.stringify({
                mineCount: this.mineCount,
                stageIndex: this.stageIndex,
                currentBlockKey: this.currentBlockKey
            }));
        } catch (e) {
            console.error("Failed to save clicker state", e);
        }
    },

    reset() {
        this.mineCount = 0;
        this.stageIndex = 0;
        this.currentBlockKey = "grass";
        this.save();
    }
};

window.clickerState.load();

const CLICKER_PLAYER_KEY = "cursormc_player";
const CLICKER_API_BASE = "/api";
const CLICKER_LEADERBOARD_REFRESH_MS = 5000;
const CLICKER_SCORE_SYNC_MS = 3000;

function getClickerPlayer() {
    try {
        const raw = localStorage.getItem(CLICKER_PLAYER_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        return null;
    }
}

function setClickerPlayer(player) {
    try {
        localStorage.setItem(CLICKER_PLAYER_KEY, JSON.stringify(player));
    } catch (e) {
        console.error("Failed to save player", e);
    }
}

async function apiRegisterPlayer(name) {
    let res;
    try {
        res = await fetch(`${CLICKER_API_BASE}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name })
        });
    } catch (networkErr) {
        const e = new Error("Нет соединения с сервером");
        e.offline = true;
        throw e;
    }

    if (res.status === 404 || res.status >= 500) {
        const e = new Error("Бэкенд недоступен");
        e.offline = true;
        throw e;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Не удалось зарегистрироваться");
    return data;
}

async function apiFetchLeaderboard() {
    const res = await fetch(`${CLICKER_API_BASE}/leaderboard`, { cache: "no-store" });
    if (!res.ok) throw new Error("leaderboard request failed");
    const data = await res.json();
    return Array.isArray(data.players) ? data.players : [];
}

function apiPushScoreBeacon(name, token, count) {
    if (!navigator.sendBeacon) return;
    const payload = JSON.stringify({ name, token, count });
    navigator.sendBeacon(`${CLICKER_API_BASE}/score`, new Blob([payload], { type: "application/json" }));
}

async function apiPushScore(name, token, count) {
    try {
        await fetch(`${CLICKER_API_BASE}/score`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, token, count }),
            keepalive: true
        });
    } catch (e) {

    }
}

function updateClickerPlayerBadge() {
    const badge = document.getElementById("clickerPlayerBadge");
    if (!badge) return;
    const player = getClickerPlayer();
    if (player && player.name) {
        badge.hidden = false;
        badge.textContent = `⛏️ Шахтёр: ${player.name}`;
    } else {
        badge.hidden = true;
    }
}

let clickerLeaderboardCache = null;
let clickerBackendOnline = null;
let clickerLeaderboardFetchedAt = 0;
let clickerLeaderboardFetching = false;
let clickerSyncTimer = null;
let clickerSyncDirty = false;

function paintClickerLeaderboard() {
    const listEl = document.getElementById("clickerLeaderboardList");
    const note = document.getElementById("clickerLbSyncNote");
    if (!listEl) return;

    const player = getClickerPlayer();
    let entries = clickerLeaderboardCache
        ? clickerLeaderboardCache.map(p => ({
            name: p.name,
            count: p.count,
            isYou: !!player && p.name.toLowerCase() === player.name.toLowerCase()
        }))
        : [];

    if (player) {
        const mine = entries.find(e => e.isYou);
        if (mine) {
            mine.count = Math.max(mine.count, window.clickerState.mineCount);
        } else {
            entries.push({ name: player.name, count: window.clickerState.mineCount, isYou: true });
        }
    }

    entries.sort((a, b) => b.count - a.count);
    entries = entries.slice(0, 10);

    if (!entries.length) {
        listEl.innerHTML = `
            <li class="leaderboard-row leaderboard-empty">
                <span class="lb-rank">—</span>
                <span class="lb-name">Пусто</span>
                <span class="lb-count">0</span>
            </li>
        `;
    } else {
        listEl.innerHTML = entries.map((entry, idx) => `
            <li class="leaderboard-row${entry.isYou ? " is-you" : ""}">
                <span class="lb-rank">${idx + 1}</span>
                <span class="lb-name">${escapeHTML(entry.name)}${entry.isYou ? '<span class="lb-you-badge">вы</span>' : ""}</span>
                <span class="lb-count">${entry.count.toLocaleString("ru-RU")}</span>
            </li>
        `).join("");
    }

    if (note) note.hidden = clickerBackendOnline !== false;
}

async function refreshClickerLeaderboardCache(force = false) {
    if (clickerLeaderboardFetching) return;
    const now = Date.now();
    if (!force && now - clickerLeaderboardFetchedAt < CLICKER_LEADERBOARD_REFRESH_MS) return;

    clickerLeaderboardFetching = true;
    try {
        clickerLeaderboardCache = await apiFetchLeaderboard();
        clickerLeaderboardFetchedAt = now;
        clickerBackendOnline = true;
    } catch (e) {
        clickerBackendOnline = false;

    } finally {
        clickerLeaderboardFetching = false;
        paintClickerLeaderboard();
    }
}

function renderClickerLeaderboard() {
    paintClickerLeaderboard();
    refreshClickerLeaderboardCache();
}

function scheduleClickerScoreSync() {
    const player = getClickerPlayer();
    if (!player || !player.token) return;
    clickerSyncDirty = true;
    if (clickerSyncTimer) return;
    clickerSyncTimer = setTimeout(() => {
        clickerSyncTimer = null;
        flushClickerScoreSync();
    }, CLICKER_SCORE_SYNC_MS);
}

function flushClickerScoreSync() {
    if (!clickerSyncDirty) return;
    const player = getClickerPlayer();
    if (!player || !player.token) return;
    clickerSyncDirty = false;
    apiPushScore(player.name, player.token, window.clickerState.mineCount);
}

document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "hidden") return;
    const player = getClickerPlayer();
    if (player && player.token) apiPushScoreBeacon(player.name, player.token, window.clickerState.mineCount);
});
window.addEventListener("pagehide", () => {
    const player = getClickerPlayer();
    if (player && player.token) apiPushScoreBeacon(player.name, player.token, window.clickerState.mineCount);
});

function initClickerAuth() {
    const modal = document.getElementById("clickerLoginModal");
    const form = document.getElementById("clickerLoginForm");
    const input = document.getElementById("clickerLoginInput");
    const errorEl = document.getElementById("clickerLoginError");
    const submitBtn = form ? form.querySelector("button[type=submit]") : null;
    if (!modal || !form || !input || !errorEl) return;

    function openModal() {
        modal.hidden = false;
        document.body.classList.add("modal-open");
        requestAnimationFrame(() => modal.classList.add("show"));
        setTimeout(() => input.focus(), 150);
    }

    function closeModal() {
        modal.classList.remove("show");
        document.body.classList.remove("modal-open");
        setTimeout(() => { modal.hidden = true; }, 250);
    }

    form.addEventListener("submit", async e => {
        e.preventDefault();
        const raw = input.value.trim();
        errorEl.textContent = "";

        if (raw.length < 3 || raw.length > 16) {
            errorEl.textContent = "Ник должен быть от 3 до 16 символов.";
            return;
        }
        if (!/^[a-zA-Zа-яёА-ЯЁ0-9_]+$/.test(raw)) {
            errorEl.textContent = "Только буквы, цифры и подчёркивание.";
            return;
        }

        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Входим..."; }

        let player;
        try {
            const data = await apiRegisterPlayer(raw);
            player = { name: data.name, token: data.token };
        } catch (err) {
            if (err.offline) {

                player = { name: raw, token: null, offline: true };
            } else {
                errorEl.textContent = err.message;
                if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Войти в шахту"; }
                return;
            }
        }

        setClickerPlayer(player);
        closeModal();
        playClick();
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Войти в шахту"; }

        updateClickerPlayerBadge();
        clickerLeaderboardFetchedAt = 0;
        renderClickerLeaderboard();
    });

    window.cursormcCheckClickerAuth = function () {
        if (!getClickerPlayer()) openModal();
    };

    updateClickerPlayerBadge();
}

function getBlockType(key) {
    return blockTypes.find(t => t.key === key) || blockTypes[0];
}

function updateClickerDisplay() {
    const statStrip = document.getElementById("clickerStatStrip");
    if (!statStrip) return;

    const state = window.clickerState;
    const nextStage = state.stageIndex < mineStages.length ? mineStages[state.stageIndex] : null;

    const isSecret = nextStage && nextStage.secret;
    const remainingText = !nextStage ? "готово!" : isSecret ? "???" : (nextStage.count - state.mineCount);
    const progressText = !nextStage ? "100%" : isSecret ? "???" : `${Math.min(100, Math.round((state.mineCount / nextStage.count) * 100))}%`;

    statStrip.innerHTML = `
        <span class="stat-chip">⚒️ Добыто блоков: <b>${state.mineCount}</b></span>
        <span class="stat-chip">🎯 До следующего этапа: <b>${remainingText}</b></span>
        <span class="stat-chip">📊 Прогресс: <b>${progressText}</b></span>
    `;
    renderClickerLeaderboard();
    scheduleClickerScoreSync();
}

function initClickerRoadmap() {
    const grid = document.getElementById("clickerStageGrid");
    if (!grid) return;

    const state = window.clickerState;
    grid.innerHTML = "";

    mineStages.forEach((stage, idx) => {
        const card = document.createElement("div");
        card.className = "card";
        const isUnlocked = state.stageIndex > idx;
        const isCurrent = state.stageIndex === idx && state.mineCount >= stage.count;

        if (!isUnlocked && state.stageIndex <= idx) {
            card.classList.add("disabled");
        }
        if (isCurrent) {

            card.classList.add("card-stage-ready");
        }

        card.innerHTML = `
            <div class="icon" aria-hidden="true" style="background: ${isUnlocked ? 'var(--ember-soft)' : 'var(--surface-2)'}; color: ${isUnlocked ? 'var(--ember)' : 'var(--text-faint)'};">
                <span style="font-size: 1.2rem;">${isUnlocked ? '✓' : (stage.secret ? '?' : `${stage.count}`)}</span>
            </div>
            <h3 style="color: ${isUnlocked ? 'var(--text)' : 'var(--text-faint)'};">${stage.name}</h3>
            <p style="color: ${isUnlocked ? 'var(--text-muted)' : 'var(--text-faint)'};">${stage.sub}</p>
            ${!isUnlocked && state.stageIndex === idx && !stage.secret ? `<p style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--ember); margin-top: 8px;">Осталось: ${stage.count - state.mineCount}</p>` : ''}
        `;
        grid.appendChild(card);
    });
}

function initClickerReset() {
    const resetBtn = document.getElementById("clickerResetBtn");
    if (!resetBtn) return;

    resetBtn.addEventListener("click", () => {
        if (confirm("Вы уверены? Весь прогресс будет потерян.")) {
            window.clickerState.reset();

            const block = document.getElementById("mcBlock");
            const stageLabel = document.getElementById("mcStageLabel");
            if (block) {
                block.className = "mc-block";
                block.classList.remove("no-transition");
            }
            if (stageLabel) {
                stageLabel.classList.remove("show");
            }

            updateClickerDisplay();
            initClickerRoadmap();
            playClick();
            showToast("Прогресс сброшен", "С чистого листа");
        }
    });
}

function warmUpBlockStyles() {
    const warm = document.createElement("div");
    warm.style.cssText = "position:absolute; width:0; height:0; overflow:hidden; opacity:0; pointer-events:none;";
    blockTypes.forEach(t => {
        const holder = document.createElement("div");
        holder.className = `mc-block block-type-${t.key}`;
        const face = document.createElement("div");
        face.className = "mc-face mc-face-top";
        holder.appendChild(face);
        warm.appendChild(holder);
    });
    document.body.appendChild(warm);
    requestAnimationFrame(() => requestAnimationFrame(() => warm.remove()));
}

function initBlock() {
    const stage = document.getElementById("mcBlockStage");
    const block = document.getElementById("mcBlock");
    if (!stage || !block) return;

    warmUpBlockStyles();

    let rotX = -20, rotY = 35;
    let dragging = false, moved = false;
    let lastX = 0, lastY = 0;
    let velX = 0, velY = 0;
    let autoSpin = !prefersReducedMotion();
    const stageLabel = document.getElementById("mcStageLabel");

    const state = window.clickerState;

    function applyRotation(withTransition) {
        block.classList.toggle("no-transition", !withTransition);
        block.style.setProperty("--block-rx", `${rotX}deg`);
        block.style.setProperty("--block-ry", `${rotY}deg`);
    }

    function pointerDown(e) {
        dragging = true;
        moved = false;
        velX = 0; velY = 0;
        lastX = e.clientX;
        lastY = e.clientY;
        stage.setPointerCapture?.(e.pointerId);
    }
    function pointerMove(e) {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
        const rotYDelta = dx * 0.5;
        const rotXDelta = -dy * 0.4;
        rotY += rotYDelta;
        rotX = Math.max(-70, Math.min(70, rotX + rotXDelta));
        velY = rotYDelta;
        velX = rotXDelta;
        lastX = e.clientX;
        lastY = e.clientY;
        applyRotation(false);
    }
    function pointerUp() {
        dragging = false;
        if (!moved) {
            velX = 0; velY = 0;
            mine();
        }
    }

    stage.addEventListener("pointerdown", pointerDown);
    stage.addEventListener("pointermove", pointerMove);
    stage.addEventListener("pointerup", pointerUp);
    stage.addEventListener("pointerleave", () => { if (dragging) dragging = false; });
    stage.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); mine(); }
    });

    function spawnDebris(color) {
        for (let i = 0; i < 6; i++) {
            const d = document.createElement("div");
            d.className = "mc-debris";
            if (color) d.style.background = color;
            const angle = Math.random() * Math.PI * 2;
            const dist = 40 + Math.random() * 30;
            d.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
            d.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
            d.style.setProperty("--rot", `${(Math.random() - 0.5) * 240}deg`);
            stage.appendChild(d);
            setTimeout(() => d.remove(), 600);
        }
    }

    function applyBlockSkin(key) {
        blockTypes.forEach(t => block.classList.remove(`block-type-${t.key}`));
        if (key !== "grass") block.classList.add(`block-type-${key}`);
        state.currentBlockKey = key;
        void block.offsetWidth;
    }

    function checkStage() {

        const crossed = [];
        while (state.stageIndex < mineStages.length && state.mineCount >= mineStages[state.stageIndex].count) {
            crossed.push(mineStages[state.stageIndex]);
            state.stageIndex++;
        }
        if (!crossed.length) return;

        const last = crossed[crossed.length - 1];
        applyBlockSkin(last.blockKey);

        if (stageLabel) {
            stageLabel.textContent = `Этап: ${last.name}`;
            stageLabel.classList.add("show");
        }
        initClickerRoadmap();
    }

    function mine() {
        playMine();
        block.classList.remove("mining");
        void block.offsetWidth;
        block.classList.add("mining");
        spawnDebris(getBlockType(state.currentBlockKey).debris);
        state.mineCount++;
        checkStage();
        state.save();
        updateClickerDisplay();
    }

    applyBlockSkin(state.currentBlockKey);

    if (state.stageIndex > 0 && state.stageIndex <= mineStages.length) {
        const stage = mineStages[state.stageIndex - 1];
        if (stageLabel) {
            stageLabel.textContent = `Этап: ${stage.name}`;
            stageLabel.classList.add("show");
        }
    }

    applyRotation(false);

    function animLoop() {
        if (!dragging) {
            if (Math.abs(velX) > 0.015 || Math.abs(velY) > 0.015) {
                rotY += velY;
                rotX = Math.max(-70, Math.min(70, rotX + velX));
                velX *= 0.94;
                velY *= 0.94;
                applyRotation(false);
                autoSpin = false;
            } else if (autoSpin) {
                rotY += 0.08;
                applyRotation(false);
            } else if (!prefersReducedMotion()) {
                autoSpin = true;
            }
        }
        requestAnimationFrame(animLoop);
    }
    if (!prefersReducedMotion()) requestAnimationFrame(animLoop);
}

function initShortcuts() {
    document.addEventListener("keydown", e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (e.target.tagName || "").toLowerCase();
        if (tag === "input" || tag === "textarea" || e.target.isContentEditable) return;

        const key = e.key.toLowerCase();
        if (key === "r") {
            if (typeof window.cursormcShowPage === "function") {
                window.cursormcShowPage("rules");
            }
        } else if (key === "m") {
            document.getElementById("soundToggle")?.click();
        } else if (key === "d") {
            document.getElementById("dayNightToggle")?.click();
        }
    });
}
function initTilt() {
    if (prefersReducedMotion()) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    document.querySelectorAll(".card:not(.disabled), .team-card").forEach(el => {
        el.addEventListener("pointermove", e => {
            const rect = el.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            el.style.transform = `translateY(-5px) rotateX(${py * -8}deg) rotateY(${px * 10}deg)`;
        });
        el.addEventListener("pointerleave", () => {
            el.style.transform = "";
        });
    });
}

function initMagnetic() {
    if (prefersReducedMotion()) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    document.querySelectorAll(".btn").forEach(btn => {
        btn.addEventListener("pointermove", e => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.15}px, ${y * 0.25 - 3}px)`;
        });
        btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
        btn.addEventListener("click", () => playClick());
    });
}

function initEmberTrail() {
    if (prefersReducedMotion()) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let lastSpawn = 0;
    document.addEventListener("pointermove", e => {
        if (e.pointerType !== "mouse") return;
        const now = performance.now();
        if (now - lastSpawn < 45) return;
        lastSpawn = now;

        const spark = document.createElement("div");
        spark.className = "ember-spark";
        const size = 3 + Math.random() * 4;
        spark.style.width = size + "px";
        spark.style.height = size + "px";
        spark.style.left = (e.clientX + (Math.random() - 0.5) * 6) + "px";
        spark.style.top = (e.clientY + (Math.random() - 0.5) * 6) + "px";
        document.body.appendChild(spark);
        setTimeout(() => spark.remove(), 800);
    }, { passive: true });
}

const newsItems = [
    {
        date: "12 августа 2026",
        tag: "announce",
        tagLabel: "Анонс",
        title: "Начало I сезона",
        body: "Готовим основной сюжет — новые локации, персонажи. Подробности и точную дату объявим в Discord за неделю до запуска."
    },
    {
        date: "29 июля 2026",
        tag: "announce",
        tagLabel: "Анонс",
        title: "Открытие донат-магазина откладывается",
        body: "Хотим доделать его аккуратно — без пэй-ту-вин и с честной косметикой. Новая дата открытия появится здесь и в главном меню, как только пройдём внутреннее тестирование."
    }
];

function renderNews() {
    const list = document.getElementById("newsList");
    if (!list) return;

    if (!newsItems.length) {
        list.innerHTML = `<p class="news-empty">Пока новостей нет — загляните позже.</p>`;
        return;
    }

    list.innerHTML = "";
    newsItems.forEach((item, i) => {
        const card = document.createElement("article");
        card.className = "news-card reveal";
        card.dataset.tag = item.tag;
        card.innerHTML = `
            <div class="news-date">${escapeHTML(item.date)}</div>
            <div>
                <div class="news-head">
                    <span class="news-tag news-tag-${escapeHTML(item.tag)}">${escapeHTML(item.tagLabel)}</span>
                    <h3 class="news-title">${escapeHTML(item.title)}</h3>
                </div>
                <p class="news-body">${escapeHTML(item.body)}</p>
                <button class="news-expand" type="button" style="display:none;">Показать полностью</button>
            </div>
        `;
        list.appendChild(card);

        const bodyEl = card.querySelector(".news-body");
        const expandBtn = card.querySelector(".news-expand");
        requestAnimationFrame(() => {
            if (bodyEl.scrollHeight > bodyEl.clientHeight + 2) {
                expandBtn.style.display = "inline-block";
            }
        });
        expandBtn.addEventListener("click", () => {
            const isExpanded = card.classList.toggle("expanded");
            expandBtn.textContent = isExpanded ? "Свернуть" : "Показать полностью";
        });
    });

    if (revealObserver) {
        document.querySelectorAll("#newsList .reveal").forEach(el => revealObserver.observe(el));
    } else {
        document.querySelectorAll("#newsList .reveal").forEach(el => el.classList.add("active"));
    }
}

function initNewsFilters() {
    const buttons = document.querySelectorAll(".news-filter");
    const list = document.getElementById("newsList");
    if (!buttons.length || !list) return;

    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            const filter = btn.dataset.filter;
            buttons.forEach(b => {
                b.classList.toggle("active", b === btn);
                b.setAttribute("aria-selected", b === btn ? "true" : "false");
            });
            list.querySelectorAll(".news-card").forEach(card => {
                const show = filter === "all" || card.dataset.tag === filter;
                card.classList.toggle("news-hidden", !show);
            });
            playClick();
        });
    });
}

function initCopyProtection() {
    document.addEventListener("contextmenu", e => {
        e.preventDefault();
        showToast("Копирование отключено", "Ай-ай-ай");
    });

    document.addEventListener("dragstart", e => {
        if (e.target.tagName === "IMG") e.preventDefault();
    });

    document.addEventListener("keydown", e => {
        const k = e.key.toLowerCase();
        const blockCombo =
            (e.ctrlKey || e.metaKey) && (k === "s" || k === "u") ||
            (e.ctrlKey || e.metaKey) && e.shiftKey && (k === "i" || k === "j" || k === "c") ||
            k === "f12";

        if (blockCombo) {
            e.preventDefault();
            showToast("Действие ограничено", "См. SECURITY.md — это лишь лёгкое трение");
        }
    }, true);
}

function initFrameBuster() {
    try {
        if (window.top !== window.self) {
            window.top.location = window.self.location.href;
        }
    } catch (e) {
        document.documentElement.style.display = "none";
    }
}

const wikiArticles = [

    {
        category: "mechanics",
        title: "/me — Действие",

        keyword: "me action roleplay",
        content: "Команда для описания своих действий от третьего лица. Например: <code>/me зевает и потягивается</code> покажет всем, что ваш персонаж именно это делает. Используйте для создания атмосферы."
    },
    {
        category: "mechanics",
        title: "/do — Результат",
        keyword: "do result roleplay",
        content: "Команда для описания результата действия. Например: <code>/do Дверь скрипнула и медленно открылась</code>. Используйте, когда хотите показать последствия события."
    },
    {
        category: "mechanics",
        title: "OOC (Out of Character)",
        keyword: "ooc out character discuss",
        content: "Общение вне игровой роли. Если вам нужно что-то обсудить не в контексте персонажа, оборните текст двойными скобками: <code>((сообщение))</code> или используйте Discord."
    },
    {
        category: "mechanics",
        title: "IC (In Character)",
        keyword: "ic character roleplay",
        content: "Всё общение внутри игры считается IC — от лица персонажа. Старайтесь не смешивать IC и OOC, чтобы не ломать атмосферу игры."
    },

    {
        category: "terms",
        title: "CK (Character Kill)",
        keyword: "ck character kill death final",
        content: "Окончательная смерть персонажа. После CK данный персонаж исчезает из мира лора. Обычно проводится после серьёзного RP конфликта с согласия игроков."
    },
    {
        category: "terms",
        title: "PG (Powergaming)",
        keyword: "pg powergaming exploit unfair",
        content: "Попытка получить преимущество путём использования явных лазеек в механике. Запрещено. Например, использовать серверные баги для получения предметов или избежать наказания."
    },
    {
        category: "terms",
        title: "MG (Metagaming)",
        keyword: "mg metagaming knowledge unfair",
        content: "Использование информации, которой ваш персонаж не может знать. Например, узнав информацию в Discord, использовать её в игре. Запрещено."
    },
    {
        category: "terms",
        title: "VDM (Vehicle DeathMatch)",
        keyword: "vdm vehicle deathmatch attack",
        content: "Атака машиной для убийства без RP причины. Запрещено на сервере. Всё использование транспорта должно иметь RP обоснование."
    },

    {
        category: "lore",
        title: "Сервер CursorMC",
        keyword: "cursor server description",
        content: "Авторский минекрафт сервер с уникальным лором, кастомными механиками и строгими RP правилами. Мир живёт и меняется вместе с игроками — ваши выборы влияют на историю."
    },
    {
        category: "lore",
        title: "Экономика сервера",
        keyword: "economy money trade system",
        content: "Экономика базируется на BreweryX напитках и кастомных ресурсах. Цены устанавливаются игроками на рынке. Admin вмешивается только при инфляции."
    },
    {
        category: "lore",
        title: "Аномалии на сервере",
        keyword: "anomaly mysterious strange",
        content: "На сервере существуют странные явления и аномалии, которые появляются случайно. Они часто приносят редкие ресурсы, но опасны. Исследуйте на свой риск."
    }
];

const WIKI_CATEGORIES = {
    all: "Все статьи",
    mechanics: "Механики RP",
    terms: "Термины",
    lore: "Лор и мир"
};

const WIKI_CATEGORY_COLORS = {
    mechanics: "#ff6b6b",
    terms: "#4ecdc4",
    lore: "#ffd93d"
};

function initWiki() {
    const searchInput = document.getElementById("wikiSearchInput");
    const filterContainer = document.getElementById("wikiCategoryFilters");
    const listEl = document.getElementById("wikiList");
    const contentEl = document.getElementById("wikiContent");
    const emptyEl = document.getElementById("wikiEmpty");
    const resultsCount = document.getElementById("wikiResultsCount");
    const pageCountEl = document.getElementById("wikiPageCount");

    if (!searchInput || !filterContainer || !listEl || !contentEl) return;

    let activeCategory = "all";
    let activeArticle = wikiArticles[0] || null;

    filterContainer.innerHTML = '';
    Object.entries(WIKI_CATEGORIES).forEach(([key, label]) => {
        const btn = document.createElement("button");
        btn.className = key === "all" ? "news-filter active" : "news-filter";
        btn.dataset.cat = key;
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", key === "all");
        btn.textContent = label;
        filterContainer.appendChild(btn);

        btn.addEventListener("click", () => {
            activeCategory = key;
            filterContainer.querySelectorAll(".news-filter").forEach(b => {
                b.classList.toggle("active", b === btn);
                b.setAttribute("aria-selected", b === btn ? "true" : "false");
            });
            applyWikiFilters();
            playClick();
        });
    });

    function renderWikiContent(article) {
        if (!article) {
            contentEl.innerHTML = `
                <div class="gh-empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15Z"/></svg>
                    <p>Ничего не найдено. Попробуйте другой запрос или сбросьте фильтр.</p>
                </div>
            `;
            return;
        }
        contentEl.innerHTML = `
            <div class="gh-content-head">
                <p class="gh-breadcrumb">wiki / ${WIKI_CATEGORIES[article.category]}</p>
                <h3 class="gh-content-title">${escapeHTML(article.title)}</h3>
                <div class="gh-content-meta">
                    <span class="gh-tag" style="border-color: ${WIKI_CATEGORY_COLORS[article.category]}44; color: ${WIKI_CATEGORY_COLORS[article.category]};">
                        <span class="gh-dot" style="background: ${WIKI_CATEGORY_COLORS[article.category]};"></span>
                        ${WIKI_CATEGORIES[article.category]}
                    </span>
                </div>
            </div>
            <div class="gh-content-body">${article.content}</div>
        `;
    }

    function renderWikiList(articles) {
        listEl.innerHTML = "";
        if (!articles.length) {
            emptyEl.hidden = false;
            activeArticle = null;
            renderWikiContent(null);
        } else {
            emptyEl.hidden = true;
            if (!activeArticle || !articles.includes(activeArticle)) {
                activeArticle = articles[0];
            }
            articles.forEach(article => {
                const link = document.createElement("button");
                link.type = "button";
                link.className = "gh-page-link" + (article === activeArticle ? " active" : "");
                link.innerHTML = `
                    <span class="gh-dot" style="background: ${WIKI_CATEGORY_COLORS[article.category]};"></span>
                    <span class="gh-page-link-text">${escapeHTML(article.title)}</span>
                `;
                link.addEventListener("click", () => {
                    activeArticle = article;
                    listEl.querySelectorAll(".gh-page-link").forEach(el => el.classList.remove("active"));
                    link.classList.add("active");
                    renderWikiContent(article);
                    playClick();
                });
                listEl.appendChild(link);
            });
            renderWikiContent(activeArticle);
        }
        if (pageCountEl) pageCountEl.textContent = articles.length;
        resultsCount.textContent = `Показано: ${articles.length} из ${wikiArticles.length}`;
    }

    function applyWikiFilters() {
        const query = (searchInput.value || "").trim().toLowerCase();
        let filtered = wikiArticles;

        if (activeCategory !== "all") {
            filtered = filtered.filter(a => a.category === activeCategory);
        }

        if (query) {
            filtered = filtered.filter(a =>
                a.title.toLowerCase().includes(query) ||
                a.keyword.toLowerCase().includes(query) ||
                a.content.toLowerCase().includes(query)
            );
        }

        renderWikiList(filtered);
    }

    searchInput.addEventListener("input", applyWikiFilters);

    renderWikiList(wikiArticles);
}

function initRecipesBook() {
    const grid = document.getElementById("recipeGrid");
    if (!grid) return;

    const COLOR_NAMES = {
        WHITE: "f2f2f2", ORANGE: "e67e22", MAGENTA: "c561c5", LIGHT_BLUE: "6ec6e6",
        YELLOW: "f1c40f", LIME: "7ee655", PINK: "f5a9c6", GRAY: "4d4d4d", GREY: "4d4d4d",
        LIGHT_GRAY: "9d9d97", LIGHT_GREY: "9d9d97", CYAN: "2aa198", PURPLE: "8e44ad",
        BLUE: "3b6fd4", BROWN: "7b4a2b", GREEN: "4a7c2f", RED: "c0392b", BLACK: "1a1a1a",
        GOLD: "ffb400", AQUA: "3adfd8", DARK_BLUE: "1d3f8f", DARK_GREEN: "2f6b2f",
        DARK_AQUA: "1e8a86", DARK_RED: "8b1a1a", DARK_PURPLE: "6b2f8f", DARK_GRAY: "3a3a3a",
        DARK_GREY: "3a3a3a"
    };

    function getColor(color) {
        if (!color) return "#3a3a3f";
        const c = String(color).trim();
        if (/^[0-9a-fA-F]{6}$/.test(c)) return "#" + c;
        const key = c.toUpperCase();
        if (COLOR_NAMES[key]) return "#" + COLOR_NAMES[key].replace(",", "").trim();
        return "#3a3a3f";
    }

    function stripColorCodes(str) {
        if (!str) return "";
        return String(str).replace(/&[0-9a-fk-orx]/gi, "").trim();
    }

    function parseNameTiers(nameField) {
        if (!nameField) return { worst: "Неизвестный напиток", best: "Неизвестный напиток" };
        const parts = String(nameField).split("/").map(stripColorCodes).filter(Boolean);
        if (!parts.length) return { worst: "Неизвестный напиток", best: "Неизвестный напиток" };
        return { worst: parts[0], best: parts[parts.length - 1], mid: parts.length > 2 ? parts[1] : null };
    }

    function formatIngredient(ing) {

        const str = String(ing);
        const idx = str.lastIndexOf("/");
        const item = idx === -1 ? str : str.slice(0, idx);
        const count = idx === -1 ? "" : str.slice(idx + 1);
        const nice = item.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
        return { name: nice, count: count || "1" };
    }

    const EFFECT_NAMES = {
        HEAL: "Лечение", POISON: "Яд", WEAKNESS: "Слабость", SPEED: "Скорость",
        SLOW: "Замедление", NIGHT_VISION: "Ночное зрение", INVISIBILITY: "Невидимость",
        FIRE_RESISTANCE: "Огнестойкость", WATER_BREATHING: "Дыхание под водой",
        STRENGTH: "Сила", RESISTANCE: "Стойкость", REGENERATION: "Регенерация",
        HUNGER: "Голод", NAUSEA: "Тошнота", HASTE: "Спешка", SATURATION: "Насыщение",
        JUMP: "Прыгучесть", GLOWING: "Свечение", SLOW_FALLING: "Медленное падение",
        CONFUSION: "Тошнота (экран)", BLINDNESS: "Слепота", FAST_DIGGING: "Спешка",
        HARM: "Урон"
    };

    function formatEffect(effect) {
        const parts = String(effect).split("/");
        const key = parts[0].toUpperCase();
        return EFFECT_NAMES[key] || key.replace(/_/g, " ").toLowerCase();
    }

    function difficultyDots(diff) {
        const d = Math.max(0, Math.min(9, parseInt(diff, 10) || 0));
        let out = "";
        for (let i = 0; i < 9; i++) {
            out += i < d ? "●" : '<span class="off">○</span>';
        }
        return out;
    }

    function categorize(r, id) {
        const alcohol = parseFloat(r.alcohol);
        const distill = parseInt(r.distillruns, 10) || 0;
        const idLower = id.toLowerCase();
        if (isNaN(alcohol) || alcohol <= 0) return "soft";
        if (distill >= 1) return "spirit";
        if (/beer|ale/.test(idLower)) return "beer";
        if (/wine|vine/.test(idLower)) return "wine";
        return "other";
    }

    const CATEGORY_LABELS = {
        all: "Все",
        beer: "Пиво и эль",
        wine: "Вино",
        spirit: "Крепкое",
        soft: "Безалкогольное",
        other: "Особое"
    };

    const skel = document.getElementById("recipeSkel");
    const emptyEl = document.getElementById("recipeEmpty");
    const errorEl = document.getElementById("recipeError");
    const resultsCount = document.getElementById("resultsCount");
    const searchInput = document.getElementById("searchInput");
    const sortSelect = document.getElementById("sortSelect");
    const categoryFilters = document.getElementById("categoryFilters");
    const statStrip = document.getElementById("statStrip");

    let allRecipes = [];
    let activeCategory = "all";

    function buildCard(r) {
        const tiers = parseNameTiers(r.name);
        const color = getColor(r.color);
        const lore = Array.isArray(r.lore) && r.lore.length ? stripColorCodes(r.lore[r.lore.length - 1]) : "";
        const ingredients = Array.isArray(r.ingredients) ? r.ingredients.map(formatIngredient) : [];
        const effects = Array.isArray(r.effects) ? r.effects.map(formatEffect) : [];
        const alcohol = r.alcohol === undefined || r.alcohol === null ? 0 : r.alcohol;

        const card = document.createElement("article");
        card.className = "recipe-card";
        card.dataset.category = r._category;
        card.dataset.search = (tiers.best + " " + tiers.worst + " " + ingredients.map(i => i.name).join(" ")).toLowerCase();

        card.innerHTML = `
            <div class="recipe-color-bar" style="background:${color}"></div>
            <div class="recipe-body">
                <div class="recipe-heading">
                    <div>
                        <div class="recipe-name">${escapeHTML(tiers.best)}</div>
                        ${tiers.worst !== tiers.best ? `<div class="recipe-base-name">на старте: ${escapeHTML(tiers.worst)}</div>` : ""}
                    </div>
                    <span class="recipe-tag">${escapeHTML(CATEGORY_LABELS[r._category] || "Особое")}</span>
                </div>
                ${lore ? `<p class="recipe-lore">«${escapeHTML(lore)}»</p>` : ""}
                <div class="recipe-stats">
                    <div class="recipe-stat"><span>⏳ Варка</span><b>${escapeHTML(String(r.cookingtime || 0))} мин</b></div>
                    <div class="recipe-stat"><span>🍷 Крепость</span><b>${escapeHTML(String(alcohol))}%</b></div>
                    <div class="recipe-stat"><span>⚗️ Дистилляция</span><b>${escapeHTML(String(r.distillruns || 0))}</b></div>
                    <div class="recipe-stat"><span>📦 Выдержка</span><b>${escapeHTML(String(r.age || 0))} дн.</b></div>
                </div>
                <div class="recipe-stat" style="grid-column: 1 / -1;">
                    <span>⭐ Сложность</span>
                    <span class="recipe-diff-dots">${difficultyDots(r.difficulty)}</span>
                </div>
                <div class="recipe-ingredients">
                    <h4>Ингредиенты</h4>
                    <ul class="recipe-ing-list">
                        ${ingredients.map(i => `<li><span>${escapeHTML(i.name)}</span><b>×${escapeHTML(String(i.count))}</b></li>`).join("")}
                    </ul>
                </div>
                ${effects.length ? `<div class="recipe-effects">${effects.map(e => `<span class="recipe-effect">${escapeHTML(e)}</span>`).join("")}</div>` : ""}
            </div>
        `;
        return card;
    }

    function renderStatStrip() {
        if (!statStrip || !allRecipes.length) return;
        const total = allRecipes.length;
        const strongest = allRecipes.reduce((a, b) => (parseFloat(b.alcohol) || 0) > (parseFloat(a.alcohol) || 0) ? b : a);
        const avgDiff = (allRecipes.reduce((s, r) => s + (parseInt(r.difficulty, 10) || 0), 0) / total).toFixed(1);
        const tiers = parseNameTiers(strongest.name);
        statStrip.innerHTML = `
            <span class="stat-chip">📖 Всего рецептов: <b>${total}</b></span>
            <span class="stat-chip">🔥 Самый крепкий: <b>${tiers.best} · ${strongest.alcohol}%</b></span>
            <span class="stat-chip">⭐ Средняя сложность: <b>${avgDiff}</b></span>
        `;
    }

    function renderFilters() {
        const cats = new Set(allRecipes.map(r => r._category));
        const order = ["beer", "wine", "spirit", "soft", "other"];
        order.filter(c => cats.has(c)).forEach(c => {
            const btn = document.createElement("button");
            btn.className = "news-filter";
            btn.dataset.cat = c;
            btn.setAttribute("role", "tab");
            btn.setAttribute("aria-selected", "false");
            btn.textContent = CATEGORY_LABELS[c];
            categoryFilters.appendChild(btn);
        });
        categoryFilters.addEventListener("click", e => {
            const btn = e.target.closest(".news-filter");
            if (!btn) return;
            activeCategory = btn.dataset.cat;
            categoryFilters.querySelectorAll(".news-filter").forEach(b => {
                b.classList.toggle("active", b === btn);
                b.setAttribute("aria-selected", b === btn ? "true" : "false");
            });
            applyFilters();
            playClick();
        });
    }

    function sortRecipes(list, mode) {
        const arr = [...list];
        switch (mode) {
            case "alcohol-desc": return arr.sort((a, b) => (parseFloat(b.alcohol) || 0) - (parseFloat(a.alcohol) || 0));
            case "alcohol-asc": return arr.sort((a, b) => (parseFloat(a.alcohol) || 0) - (parseFloat(b.alcohol) || 0));
            case "difficulty-desc": return arr.sort((a, b) => (parseInt(b.difficulty, 10) || 0) - (parseInt(a.difficulty, 10) || 0));
            case "difficulty-asc": return arr.sort((a, b) => (parseInt(a.difficulty, 10) || 0) - (parseInt(b.difficulty, 10) || 0));
            case "name-asc": return arr.sort((a, b) => parseNameTiers(a.name).best.localeCompare(parseNameTiers(b.name).best, "ru"));
            default: return arr;
        }
    }

    function applyFilters() {
        const query = (searchInput.value || "").trim().toLowerCase();
        const sortMode = sortSelect.value;

        let filtered = allRecipes.filter(r => activeCategory === "all" || r._category === activeCategory);
        if (query) {
            filtered = filtered.filter(r => {
                const tiers = parseNameTiers(r.name);
                const ingNames = (r.ingredients || []).map(i => formatIngredient(i).name.toLowerCase()).join(" ");
                return tiers.best.toLowerCase().includes(query) ||
                       tiers.worst.toLowerCase().includes(query) ||
                       ingNames.includes(query);
            });
        }
        filtered = sortRecipes(filtered, sortMode);

        grid.innerHTML = "";
        if (!filtered.length) {
            emptyEl.hidden = false;
        } else {
            emptyEl.hidden = true;
            const frag = document.createDocumentFragment();
            filtered.forEach(r => frag.appendChild(buildCard(r)));
            grid.appendChild(frag);
        }
        resultsCount.textContent = `Показано: ${filtered.length} из ${allRecipes.length}`;
    }

    try {
        if (!window.CURSORMC_RECIPES) {
            throw new Error("Файл data/recipes-data.js не подключён или повреждён");
        }
        const recipesObj = window.CURSORMC_RECIPES;

        allRecipes = Object.entries(recipesObj)
            .filter(([, r]) => r && r.enabled !== false)
            .map(([id, r]) => { r._id = id; r._category = categorize(r, id); return r; });

        if (skel) skel.remove();
        renderStatStrip();
        renderFilters();
        applyFilters();

        searchInput.addEventListener("input", applyFilters);
        sortSelect.addEventListener("change", applyFilters);
    } catch (e) {
        if (skel) skel.remove();
        if (errorEl) {
            errorEl.hidden = false;
            errorEl.textContent = `Ошибка загрузки книги рецептов: ${e.message}`;
        }
        console.error(e);
    }
}

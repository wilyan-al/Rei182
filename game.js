const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Mapa Gigante 2000x1600 e Resolução Vertical 9:16 (360x640)
const WORLD_W = 2000;
const WORLD_H = 1600;
const VIEW_W = 360;
const VIEW_H = 640;

function resizeCanvas() {
    canvas.width = VIEW_W;
    canvas.height = VIEW_H;
    ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function createFallbackSprite(grid, scale = 2) {
    const pal = {
        'O': '#14101d', 'H': '#2c1e16', 'h': '#4a3326', 'S': '#f7c59f', 's': '#dc9c72',
        'W': '#ffffff', 'w': '#cbd5e1', 'B': '#1d4ed8', 'b': '#3b82f6', 'L': '#78350f',
        'l': '#9a4a18', 'G': '#fbbf24', 'g': '#d97706', 'E': '#1e293b', 'C': '#9a5b25',
        'c': '#c6823e', 'k': '#6e3d14', 'R': '#e11d48', 'P': '#fda4af', 'M': '#64748b',
        'm': '#cbd5e1', 'T': '#b45309'
    };
    const off = document.createElement('canvas');
    off.width = grid[0].length * scale;
    off.height = grid.length * scale;
    const octx = off.getContext('2d');
    for (let y = 0; y < grid.length; y++) {
        for (let x = 0; x < grid[y].length; x++) {
            const ch = grid[y][x];
            if (ch !== '.' && pal[ch]) {
                octx.fillStyle = pal[ch];
                octx.fillRect(x * scale, y * scale, scale, scale);
            }
        }
    }
    return off;
}

function loadSprite(path, fallbackGrid) {
    const fallback = createFallbackSprite(fallbackGrid, 2);
    const img = new Image();
    img.src = path;
    return { img, fallback };
}

function drawSpr(sprObj, x, y) {
    if (sprObj.img.complete && sprObj.img.naturalWidth > 0) {
        ctx.drawImage(sprObj.img, x, y);
    } else {
        ctx.drawImage(sprObj.fallback, x, y);
    }
}

const heroIdleSprite = loadSprite('./sprites/hero_idle.png', [
    '.....OOOOOOO......','....OHhhhhhHO.....','...OHHHHHHHHHO....','...OSSSSSSSSSO....',
    '...OSEESSSSEEO....','...OSSSSSSSSSO....','..OOHHHHHHHHHOO...','..OHhHHHHHHHhHO...',
    '..OHHHHHHHHHHHO...','...OHHHHHHHHHO....','....OOOHHHOOO.....','..OOWWWWWWWWWOO...',
    '.OWbWWbWWbWWbWWO..','.OWbWWLWWWLWWbWO..','.OSSWWLWWWLWWSSO..','.OSSWWLLLLLWWSSO.O',
    '.OSSWWLlGLlWWSSOOG','.OOsWWLLLLLWWsSOOG','..O.OLLLLLLLO.O.OO','....OLLLLLLLO.....',
    '....OLLLOLLLO.....','....OwwWOwWwO.....','....OwwWOwWwO.....','....OLLLOLLLO.....',
    '....OLLLOLLLO.....','...OOLLLOLLLOO....','..OOOOOOOOOOOOO...','..................'
]);
const heroWalkSprite = loadSprite('./sprites/hero_walk.png', [
    '.....OOOOOOO......','....OHhhhhhHO.....','...OHHHHHHHHHO....','...OSSSSSSSSSO....',
    '...OSEESSSSEEO....','...OSSSSSSSSSO....','..OOHHHHHHHHHOO...','..OHhHHHHHHHhHO...',
    '..OHHHHHHHHHHHO...','...OHHHHHHHHHO....','....OOOHHHOOO.....','..OOWWWWWWWWWOO...',
    '.OWbWWbWWbWWbWWO..','.OWbWWLWWWLWWbWO..','.OSSWWLWWWLWWSSO.O','.OSSWWLLLLLWWSSOOG',
    '.OSSWWLlGLlWWSSOOG','.OOsWWLLLLLWWsSOOO','..O.OLLLLLLLO.O...','....OLLLLLLLO.....',
    '...OLLLO.OLLLO....','...OwwWO.OwWwO....','..OLLLO...OLLLO...','..OLLLO...OLLLO...',
    '.OOLLLO...OLLLOO..','.OOOOOO...OOOOOO..','..................','..................'
]);
const wifeSprite = loadSprite('./sprites/wife.png', [
    '....OOOOOOOO....','...OCccccccCO...','..OCcCCCCCCcCO..','.OCcSSSSSSSScCO.',
    '.OCSSEESSSSEESCO','.OCSSPSSSSSPPSCO','.OCcSSSSSSSScCO.','.OkCcOOOOOOcCkO.',
    '.OkCOOWWWWOOCkO.','.OkCOWRRRRWOCkO.','.OkCOSRRRRWOCkO.','.OkCOSRRRRWOCkO.',
    '..O.ORWWWWRO.O..','...ORWWWWWWRO...','..ORRWWWWWWWRRO.','..ORRWWWWWWWRRO.',
    '..OOOOOOOOOOOO..','....OSSO.OSSO...','....OSSO.OSSO...','...OORRO.OORRO..',
    '...OOOOO.OOOOO..','................'
]);
const choppSprite = loadSprite('./sprites/chopp.png', [
    '..OOOOOOOOOO....','.OWWWWWWWWWWO...','OWWWwWWWWwWWWO..','OWWWWWWWWWWWWO..',
    '.OOGGGGGGGGOOO..','.OGgGGGGGGGO.GO.','.OGgGGGGGGGO.GO.','.OGgGGGGGGGO.GO.',
    '.OGgGGGGGGGO.GO.','.OGgGGGGGGGOOO..','.OGgGGGGGGGO....','.OGGGGGGGGGO....',
    '.OOOOOOOOOO.....'
]);
const bretzelSprite = loadSprite('./sprites/bretzel.png', [
    '..OOOO...OOOO...','.OTTTTO.OTTTTO..','OTTOOTTOOTTOOTTO','OTTO.OTTTTO.OTTO',
    'OTTO..OTTO..OTTO','.OTTOOTTTTOOTTO.','..OOTTOOOOTTOO..','.OTTO......OTTO.',
    '.OOOO......OOOO.'
]);
const coilSprite = loadSprite('./sprites/coil.png', [
    '...OOOOOOOOOO...','..OmmmmmmmmmmO..','.OmMMMMMMMMMMmO.','OmMMOOOOOOOOOMmO',
    'OmMOmmmmmmmmOMmO','OmMOmOOOOOOmOMmO','OmMOmOOOOOOmOMmO','OmMOmmmmmmmmOMmO',
    'OmMMOOOOOOOOOMmO','.OmMMMMMMMMMMmO.','..OmmmmmmmmmmO..','...OOOOOOOOOO...'
]);

class RetroAudio {
    constructor() { this.ctx = null; this.muted = false; this.bgmTimer = null; this.step = 0; }
    init() {
        try {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) this.ctx = new AudioCtx();
            }
            if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
        } catch (e) {}
    }
    playTone(freq, type, duration, vol = 0.08, delay = 0) {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
    }
    playDrink() { this.playTone(440, 'triangle', 0.08, 0.12, 0); this.playTone(587.33, 'triangle', 0.09, 0.12, 0.07); this.playTone(880, 'square', 0.15, 0.10, 0.14); }
    playWifeHeal() { [523.25, 659.25, 783.99, 1046.50].forEach((n, i) => this.playTone(n, 'triangle', 0.18, 0.11, i * 0.07)); }
    playSmash() { this.playTone(160, 'sawtooth', 0.12, 0.16, 0); this.playTone(90, 'square', 0.18, 0.15, 0.04); }
    playDash() { this.playTone(300, 'triangle', 0.10, 0.10, 0); this.playTone(520, 'triangle', 0.12, 0.08, 0.04); }
    playQuestDone() { [392, 523.25, 659.25, 783.99].forEach((n, i) => this.playTone(n, 'square', 0.16, 0.10, i * 0.09)); }
    playHit() { this.playTone(130, 'sawtooth', 0.2, 0.16, 0); this.playTone(95, 'square', 0.25, 0.16, 0.07); }
    startBGM() {
        if (this.bgmTimer) clearInterval(this.bgmTimer);
        const melody = [392, 329.63, 392, 523.25, 493.88, 392, 440, 349.23, 392, 329.63, 293.66, 392, 329.63, 261.63, 293.66, 392];
        const bass = [130.81, 196, 130.81, 196, 146.83, 196, 146.83, 196, 130.81, 196, 130.81, 196, 164.81, 196, 130.81, 196];
        this.bgmTimer = setInterval(() => {
            if (this.muted || gameState !== 'PLAYING') return;
            const idx = this.step % melody.length;
            this.playTone(melody[idx], 'square', 0.15, 0.03, 0);
            this.playTone(bass[idx], 'triangle', 0.18, 0.045, 0);
            this.step++;
        }, 230);
    }
}
const audio = new RetroAudio();

document.getElementById('sound-btn').addEventListener('click', () => {
    audio.init();
    audio.muted = !audio.muted;
    document.getElementById('sound-btn').textContent = audio.muted ? '🔇' : '🔊';
});

let gameState = 'START';
let frameCount = 0;
let shakeTimer = 0;
let dialogOpen = false;
let dialogChoices = [];
const camera = { x: 0, y: 0 };

const player = {
    x: 260, y: 460, w: 24, h: 30, speed: 3.4, dir: 'down',
    hp: 100, maxHp: 100, drunk: 0, lvl: 1, xp: 0, nextXp: 100,
    chopps: 0, carryingCoil: false, coilsDelivered: 0, barrelsSmashed: 0,
    dancedPolka: false, bossDefeated: false, wifeBlessing: false, wifeHeals: 0,
    smashTimer: 0, dashTimer: 0, dashCooldown: 0, danceTimer: 0, invuln: 0
};

let npcs = [], solids = [], steelCoils = [], pickups = [], barrels = [], floatingTexts = [], particles = [];

function spawnPickups() {
    pickups = [
        { id: 1, x: 380, y: 340, type: 'chopp', respawn: 0 },
        { id: 2, x: 640, y: 520, type: 'chopp', respawn: 0 },
        { id: 3, x: 960, y: 360, type: 'chopp', respawn: 0 },
        { id: 4, x: 1320, y: 490, type: 'chopp', respawn: 0 },
        { id: 5, x: 490, y: 860, type: 'chopp', respawn: 0 },
        { id: 6, x: 1640, y: 310, type: 'chopp', respawn: 0 },
        { id: 7, x: 940, y: 840, type: 'chopp', respawn: 0 },
        { id: 8, x: 1180, y: 1120, type: 'chopp', respawn: 0 },
        { id: 9, x: 340, y: 1240, type: 'chopp', respawn: 0 },
        { id: 10, x: 820, y: 550, type: 'bretzel', respawn: 0 },
        { id: 11, x: 280, y: 640, type: 'bretzel', respawn: 0 },
        { id: 12, x: 1220, y: 780, type: 'bretzel', respawn: 0 },
        { id: 13, x: 650, y: 1280, type: 'bretzel', respawn: 0 }
    ];
}

function initWorld() {
    Object.assign(player, {
        x: 260, y: 460, dir: 'down', hp: 100, maxHp: 100, drunk: 0,
        lvl: 1, xp: 0, nextXp: 100, chopps: 0, carryingCoil: false,
        coilsDelivered: 0, barrelsSmashed: 0, dancedPolka: false, bossDefeated: false,
        wifeBlessing: false, wifeHeals: 0, smashTimer: 0, dashTimer: 0, dashCooldown: 0, danceTimer: 0, invuln: 0
    });
    floatingTexts = [];
    particles = [];

    solids = [
        // Avenida Norte
        { x: 60, y: 36, w: 220, h: 124, type: 'HOUSE', wall: '#fef3c7', roof: '#991b1b', label: 'GASTHAUS' },
        { x: 330, y: 36, w: 230, h: 124, type: 'HOUSE', wall: '#e0f2fe', roof: '#1e3a8a', label: 'BIERHALLE' },
        { x: 620, y: 36, w: 220, h: 124, type: 'HOUSE', wall: '#fce7f3', roof: '#831843', label: 'RATHAUS' },
        { x: 1260, y: 40, w: 340, h: 160, type: 'TENT', label: 'TENDA REAL OKTOBERFEST' },
        { x: 1660, y: 44, w: 240, h: 124, type: 'HOUSE', wall: '#fef3c7', roof: '#15803d', label: 'BRAUEREI' },

        // Parque Oeste & Jardim da Esposa
        { x: 80, y: 360, w: 120, h: 76, type: 'GARDEN' },

        // Praça Central & Barracas
        { x: 560, y: 370, w: 140, h: 68, type: 'BOOTH_CHOPP', label: 'CHOPP GELADO' },
        { x: 780, y: 370, w: 130, h: 68, type: 'BOOTH_FOOD', label: 'BRETZEL & WURST' },
        { x: 1420, y: 380, w: 140, h: 68, type: 'BOOTH_CHOPP', label: 'CHOPP ARTESANAL' },
        { x: 420, y: 660, w: 96, h: 76, type: 'FOUNTAIN' },

        // Coreto da Banda Bávara (Sudoeste)
        { x: 180, y: 1080, w: 220, h: 140, type: 'STAGE', label: 'CORETO BANDA BAVARA' },
        { x: 80, y: 840, w: 220, h: 124, type: 'HOUSE', wall: '#e0f2fe', roof: '#991b1b', label: 'HOTEL BAVARIA' },

        // Complexo da Transportadora de Bobinas de Aço (Sudeste)
        { x: 1380, y: 1260, w: 400, h: 170, type: 'WAREHOUSE', label: 'TRANSPORTADORA ACO' },
        { x: 960, y: 1360, w: 210, h: 68, type: 'TRUCK' }
    ];

    npcs = [
        { id: 'wife', name: 'ESPOSA', x: 210, y: 470, w: 20, h: 24, role: 'wife' },
        { id: 'hans', name: 'MESTRE HANS (CHOPP)', x: 620, y: 455, w: 20, h: 24, role: 'bartender' },
        { id: 'hilda', name: 'TIA HILDA (BRETZEL)', x: 835, y: 455, w: 20, h: 24, role: 'pretzel' },
        { id: 'fritz', name: 'MAESTRO FRITZ (BANDA)', x: 280, y: 1240, w: 20, h: 24, role: 'musician' },
        { id: 'foreman', name: 'CARLÃO (LOGÍSTICA)', x: 1310, y: 1330, w: 20, h: 24, role: 'foreman' },
        { id: 'baron', name: 'BARÃO DO CHOPP', x: 1420, y: 220, w: 24, h: 26, role: 'boss' }
    ];

    steelCoils = [
        { id: 1, x: 1420, y: 1170, collected: false },
        { id: 2, x: 1510, y: 1170, collected: false },
        { id: 3, x: 1600, y: 1170, collected: false },
        { id: 4, x: 1690, y: 1170, collected: false }
    ];

    barrels = [
        { x: 460, y: 250, vx: 1.5, vy: 0, minX: 350, maxX: 840, hp: 1 },
        { x: 740, y: 600, vx: 0, vy: 1.5, minY: 500, maxY: 840, hp: 1 },
        { x: 1420, y: 530, vx: -1.6, vy: 0, minX: 1120, maxX: 1760, hp: 1 },
        { x: 520, y: 1020, vx: 1.5, vy: 0, minX: 430, maxX: 860, hp: 1 },
        { x: 1080, y: 940, vx: 0, vy: 1.6, minY: 820, maxY: 1180, hp: 1 },
        { x: 1160, y: 280, vx: 1.5, vy: 0, minX: 920, maxX: 1280, hp: 1 }
    ];

    spawnPickups();
    updateHUD();
}

const keys = {};
window.addEventListener('keydown', e => {
    keys[e.key] = true;
    if ([' ', 'z', 'Z', 'j', 'J'].includes(e.key) && gameState === 'PLAYING' && !dialogOpen) triggerSmash();
    if (['Shift', 'x', 'X', 'k', 'K'].includes(e.key) && gameState === 'PLAYING' && !dialogOpen) triggerDash();
    if (['e', 'E', 'Enter'].includes(e.key) && gameState === 'PLAYING') {
        if (dialogOpen) { if (dialogChoices.length === 1) dialogChoices[0].action(); }
        else interactWithWorld();
    }
});
window.addEventListener('keyup', e => { keys[e.key] = false; });

const dpadBtns = document.querySelectorAll('.dpad-btn');
const dirKeyMap = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
function clearDpadKeys() { Object.values(dirKeyMap).forEach(k => { keys[k] = false; }); }
dpadBtns.forEach(btn => {
    const dir = btn.dataset.dir;
    btn.addEventListener('touchstart', e => { e.preventDefault(); clearDpadKeys(); keys[dirKeyMap[dir]] = true; }, { passive: false });
    btn.addEventListener('touchmove', e => {
        e.preventDefault();
        const el = document.elementFromPoint(e.touches[0].clientX, e.touches[0].clientY);
        clearDpadKeys();
        if (el && el.dataset && el.dataset.dir) keys[dirKeyMap[el.dataset.dir]] = true;
    }, { passive: false });
    btn.addEventListener('touchend', e => { e.preventDefault(); clearDpadKeys(); }, { passive: false });
    btn.addEventListener('touchcancel', e => { e.preventDefault(); clearDpadKeys(); }, { passive: false });
});

document.getElementById('btn-smash').addEventListener('touchstart', e => { e.preventDefault(); triggerSmash(); }, { passive: false });
document.getElementById('btn-dash').addEventListener('touchstart', e => { e.preventDefault(); triggerDash(); }, { passive: false });
document.getElementById('btn-interact').addEventListener('touchstart', e => { e.preventDefault(); interactWithWorld(); }, { passive: false });

document.getElementById('start-btn').addEventListener('click', () => {
    audio.init();
    initWorld();
    gameState = 'PLAYING';
    document.getElementById('start-screen').classList.add('hidden');
    audio.startBGM();
    openDialog('BEM-VINDO À FESTA URBANA!', 'Explore o mapa gigante! Use o radar no canto superior direito: embarque 4 bobinas de aço no caminhão (sudeste), dance no Coreto (sudoeste), quebre 6 barris e desafie o Barão do Chopp (nordeste)!');
});

document.getElementById('restart-btn').addEventListener('click', () => {
    audio.init();
    initWorld();
    gameState = 'PLAYING';
    document.getElementById('end-screen').classList.add('hidden');
});

function openDialog(speaker, text, choices = null) {
    dialogOpen = true;
    const box = document.getElementById('dialog-box');
    document.getElementById('dialog-speaker').textContent = '💬 ' + speaker;
    document.getElementById('dialog-text').textContent = text;
    const actionsEl = document.getElementById('dialog-actions');
    actionsEl.innerHTML = '';
    dialogChoices = choices || [{ label: 'CONTINUAR [E]', action: closeDialog }];
    dialogChoices.forEach(ch => {
        const b = document.createElement('button');
        b.className = 'dlg-btn' + (ch.secondary ? ' secondary' : '');
        b.textContent = ch.label;
        b.onclick = ch.action;
        actionsEl.appendChild(b);
    });
    box.classList.remove('hidden');
}

function closeDialog() {
    dialogOpen = false;
    document.getElementById('dialog-box').classList.add('hidden');
    updateHUD();
}

function gainXP(amount) {
    player.xp += amount;
    while (player.xp >= player.nextXp) {
        player.xp -= player.nextXp;
        player.lvl++;
        player.nextXp = Math.round(player.nextXp * 1.35);
        player.maxHp += 15;
        player.hp = player.maxHp;
        audio.playQuestDone();
        addFloatingText(player.x - 16, player.y - 26, 'LEVEL UP! LVL ' + player.lvl, '#4ade80');
    }
    updateHUD();
}

function addFloatingText(x, y, text, color) {
    floatingTexts.push({ x, y, text, color, life: 55 });
}

function spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 4.5,
            vy: (Math.random() - 0.5) * 4.5,
            size: 2 + Math.floor(Math.random() * 3),
            color,
            life: 24 + Math.random() * 14
        });
    }
}

function triggerDash() {
    if (dialogOpen || player.dashCooldown > 0) return;
    player.dashTimer = 12;
    player.dashCooldown = 45;
    audio.playDash();
    spawnParticles(player.x + 12, player.y + 20, '#38bdf8', 10);
}

function triggerSmash() {
    if (dialogOpen || player.smashTimer > 0) return;
    player.smashTimer = 16;
    audio.playSmash();

    const reach = 48;
    let sx = player.x + player.w / 2;
    let sy = player.y + player.h / 2;
    if (player.dir === 'up') sy -= reach;
    if (player.dir === 'down') sy += reach;
    if (player.dir === 'left') sx -= reach;
    if (player.dir === 'right') sx += reach;

    spawnParticles(sx, sy, '#fde047', 12);

    for (let i = barrels.length - 1; i >= 0; i--) {
        const b = barrels[i];
        if (Math.hypot((b.x + 11) - sx, (b.y + 11) - sy) < 46) {
            spawnParticles(b.x + 11, b.y + 11, '#d97706', 18);
            barrels.splice(i, 1);
            player.barrelsSmashed++;
            gainXP(35);
            addFloatingText(b.x - 16, b.y - 16, 'BARRIL QUEBRADO! +35 XP', '#fbbf24');
            if (player.barrelsSmashed === 6) {
                audio.playQuestDone();
                addFloatingText(player.x - 32, player.y - 42, 'MISSÃO BARRIS COMPLETA!', '#4ade80');
            }
        }
    }
}

function getNearbyTarget() {
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    for (const npc of npcs) {
        if (Math.hypot((npc.x + npc.w / 2) - px, (npc.y + npc.h / 2) - py) < 68) return { type: 'NPC', obj: npc };
    }
    if (!player.carryingCoil) {
        for (const coil of steelCoils) {
            if (!coil.collected && Math.hypot((coil.x + 16) - px, (coil.y + 16) - py) < 60) return { type: 'COIL', obj: coil };
        }
    }
    const truck = solids.find(s => s.type === 'TRUCK');
    if (truck && Math.hypot((truck.x + truck.w / 2) - px, (truck.y + truck.h / 2) - py) < 135) return { type: 'TRUCK', obj: truck };
    return null;
}

function interactWithWorld() {
    if (dialogOpen) return;
    const target = getNearbyTarget();
    if (!target) {
        // Dançar no meio da praça se não houver alvo perto!
        player.danceTimer = 45;
        audio.playDrink();
        spawnParticles(player.x + 12, player.y + 10, '#fbbf24', 10);
        addFloatingText(player.x - 24, player.y - 26, 'EIN PROSIT! BRINDE!', '#fbbf24');
        return;
    }

    if (target.type === 'NPC') {
        handleNPCDialog(target.obj);
    } else if (target.type === 'COIL') {
        target.obj.collected = true;
        player.carryingCoil = true;
        audio.playDrink();
        addFloatingText(player.x - 28, player.y - 28, 'BOBINA DE AÇO CARREGADA!', '#38bdf8');
        openDialog('BOBINA DE AÇO (24 TONELADAS)', 'Com seus 1,89m e força de gerente raiz, você ergueu a bobina de aço! Leve-a até o Caminhão Prancha vermelho à esquerda do pátio.');
    } else if (target.type === 'TRUCK') {
        if (player.carryingCoil) {
            player.carryingCoil = false;
            player.coilsDelivered++;
            gainXP(50);
            audio.playQuestDone();
            spawnParticles(target.obj.x + 100, target.obj.y + 30, '#38bdf8', 18);
            if (player.coilsDelivered >= 4) {
                openDialog('CARGA COMPLETA NO CAMINHÃO!', 'As 4 bobinas de aço foram travadas com segurança na prancha! Logística 100% concluída (+200 XP)!');
            } else {
                openDialog('BOBINA EMBARCADA (' + player.coilsDelivered + '/4)', 'Excelente! Mais uma bobina de aço posicionada no caminhão prancha. Busque as restantes no pátio!');
            }
        } else {
            openDialog('CAMINHÃO PRANCHA DA TRANSPORTADORA', 'Bobinas embarcadas: ' + player.coilsDelivered + '/4. Pegue as bobinas de aço no pátio à direita e traga até aqui!');
        }
    }
}

function handleNPCDialog(npc) {
    if (npc.role === 'wife') {
        const msg = player.drunk >= 40
            ? 'Amor, você já exagerou no chopp e a tela está girando! Toma uma água, um bretzel e descansa aqui comigo na praça pra melhorar!'
            : 'Oi amor! Estou curtindo a festa aqui perto do jardim florido. Se a visão ficar turva de tanto chopp, vem falar comigo que eu cuido de você!';
        openDialog('ESPOSA (CARINHO & CURA)', msg, [
            {
                label: '❤️ CURAR BEBEDEIRA + BÊNÇÃO',
                action: () => {
                    player.drunk = 0; player.hp = player.maxHp; player.wifeBlessing = true; player.wifeHeals++;
                    audio.playWifeHeal(); spawnParticles(player.x + 9, player.y, '#f472b6', 18);
                    addFloatingText(player.x - 18, player.y - 26, 'VISÃO 100% LIMPA!', '#f472b6'); closeDialog();
                }
            },
            { label: 'VOLTAR À FESTA', secondary: true, action: closeDialog }
        ]);
    } else if (npc.role === 'bartender') {
        openDialog('MESTRE HANS (BARRACA DE CHOPP)', 'Willkommen! Um gigante de 1,89m merece o nosso caneco especial de 1 Litro! Cuidado: cada chopp aumenta XP, mas sobe a bebedeira!', [
            {
                label: '🍺 TOMAR CHOPP 1L (+45 XP)',
                action: () => {
                    player.chopps++; player.drunk = Math.min(100, player.drunk + 24); player.hp = Math.min(player.maxHp, player.hp + 15);
                    audio.playDrink(); spawnParticles(player.x + 9, player.y, '#fbbf24', 12); gainXP(45); closeDialog();
                    if (player.drunk >= 100) triggerEndGame(false);
                    else if (player.drunk >= 70) addFloatingText(player.x - 24, player.y - 28, 'VISÃO TURVA! PROCURE SUA ESPOSA!', '#ef4444');
                }
            },
            { label: 'AGORA NÃO', secondary: true, action: closeDialog }
        ]);
    } else if (npc.role === 'pretzel') {
        openDialog('TIA HILDA (BRETZEL & SALSICHÃO)', 'Bretzel quentinho assado na hora! Ajuda a segurar o chopp no estômago (-20% Bebedeira) e recupera o fôlego!', [
            {
                label: '🥨 COMER BRETZEL (-20% BEBEDEIRA)',
                action: () => {
                    player.drunk = Math.max(0, player.drunk - 20); player.hp = Math.min(player.maxHp, player.hp + 30);
                    audio.playDrink(); addFloatingText(player.x - 16, player.y - 24, '-20% BEBEDEIRA!', '#4ade80'); closeDialog();
                }
            },
            { label: 'SAIR', secondary: true, action: closeDialog }
        ]);
    } else if (npc.role === 'musician') {
        openDialog('MAESTRO FRITZ (CORETO DA BANDA)', 'A banda alemã está tocando a polca oficial! Quer subir no ritmo e mandar uma dança típica bávara com seus 1,89m?', [
            {
                label: '🎶 DANÇAR POLCA (+60 XP)',
                action: () => {
                    player.danceTimer = 90;
                    if (!player.dancedPolka) {
                        player.dancedPolka = true;
                        gainXP(60);
                        audio.playQuestDone();
                        addFloatingText(player.x - 28, player.y - 30, 'REI DA POLCA! +60 XP', '#38bdf8');
                    } else {
                        audio.playWifeHeal();
                        addFloatingText(player.x - 24, player.y - 30, 'PASSO BÁVARO PERFEITO!', '#38bdf8');
                    }
                    spawnParticles(player.x + 12, player.y, '#38bdf8', 18);
                    closeDialog();
                }
            },
            { label: 'AGORA NÃO', secondary: true, action: closeDialog }
        ]);
    } else if (npc.role === 'foreman') {
        openDialog('CARLÃO (PÁTIO TRANSPORTADORA)', player.coilsDelivered >= 4 ? 'Chefe, todas as 4 bobinas de aço já estão amarradas no caminhão! A transportadora bateu a meta do dia!' : 'Chefe! Temos 4 bobinas de aço no pátio esperando embarque. Chegue perto de cada bobina, aperte FALAR e leve até o caminhão!');
    } else if (npc.role === 'boss') {
        if (player.coilsDelivered < 4 || player.barrelsSmashed < 6 || !player.dancedPolka) {
            openDialog('BARÃO DO CHOPP (TENDA REAL)', `Haha! Para me desafiar pelo título de Rei do Chopp, complete as missões: Bobinas (${player.coilsDelivered}/4), Barris (${player.barrelsSmashed}/6) e Dançar no Coreto (${player.dancedPolka ? 'OK' : 'Pendente'})!`);
        } else {
            openDialog('BARÃO DO CHOPP (DESAFIO FINAL!)', 'Impressionante! Você dominou a logística das bobinas, quebrou os barris e agitou o coreto! Pronto para o Brinde Final?', [
                { label: '🏆 ACEITAR O BRINDE FINAL!', action: () => { player.bossDefeated = true; audio.playQuestDone(); closeDialog(); triggerEndGame(true); } },
                { label: 'CURAR BEBEDEIRA ANTES', secondary: true, action: closeDialog }
            ]);
        }
    }
}

function triggerEndGame(victory) {
    gameState = 'END';
    const badge = document.getElementById('end-badge'), title = document.getElementById('end-title'), desc = document.getElementById('end-desc');
    if (victory) {
        badge.textContent = '👑 VITÓRIA LENDÁRIA • REI DO CHOPP';
        badge.style.background = '#15803d';
        title.textContent = 'O REI DO CHOPP DA CIDADE!';
        desc.textContent = `Nível ${player.lvl} Bávaro | ${player.chopps} Canecos tomados | ${player.coilsDelivered}/4 Bobinas embarcadas | ${player.wifeHeals}x socorrido pela esposa!`;
    } else {
        badge.textContent = '😵 BEBEDEIRA 100%';
        badge.style.background = '#b91c1c';
        title.textContent = 'DEU PT NA PRAÇA!';
        desc.textContent = 'Você bebeu demais sem passar na barraca de Bretzel ou falar com sua esposa para curar a visão turva! Tente novamente!';
    }
    document.getElementById('end-screen').classList.remove('hidden');
}

function updateHUD() {
    document.getElementById('hero-lvl').textContent = `LVL ${player.lvl} BÁVARO`;
    document.getElementById('hero-xp').textContent = `XP ${player.xp}/${player.nextXp}`;
    document.getElementById('hp-bar').style.width = `${(player.hp / player.maxHp) * 100}%`;
    document.getElementById('drunk-bar').style.width = `${player.drunk}%`;
    document.getElementById('drunk-pct').textContent = `${Math.round(player.drunk)}%`;
    let tags = [];
    if (player.wifeBlessing) tags.push('❤️ BÊNÇÃO ESPOSA');
    if (player.carryingCoil) tags.push('⚙️ COM BOBINA');
    document.getElementById('status-tags').textContent = tags.join(' • ');
    document.getElementById('quest-list').innerHTML = `
        <div class="${player.coilsDelivered >= 4 ? 'quest-done' : ''}">• Bobinas: ${player.coilsDelivered}/4</div>
        <div class="${player.barrelsSmashed >= 6 ? 'quest-done' : ''}">• Barris: ${player.barrelsSmashed}/6</div>
        <div class="${player.dancedPolka ? 'quest-done' : ''}">• Dançar Coreto</div>
        <div class="${player.bossDefeated ? 'quest-done' : ''}">• Barão (Nordeste)</div>
    `;
}

function collides(x, y, w, h) {
    if (x < 16 || y < 16 || x + w > WORLD_W - 16 || y + h > WORLD_H - 16) return true;
    for (const s of solids) if (x < s.x + s.w && x + w > s.x && y < s.y + s.h && y + h > s.y) return true;
    return false;
}

function update() {
    if (gameState !== 'PLAYING') return;
    frameCount++;
    if (shakeTimer > 0) shakeTimer--;
    if (player.smashTimer > 0) player.smashTimer--;
    if (player.dashTimer > 0) player.dashTimer--;
    if (player.dashCooldown > 0) player.dashCooldown--;
    if (player.danceTimer > 0) player.danceTimer--;
    if (player.invuln > 0) player.invuln--;
    if (frameCount % 60 === 0 && player.drunk > 0 && !dialogOpen) { player.drunk = Math.max(0, player.drunk - 1); updateHUD(); }
    if (!dialogOpen) {
        let dx = 0, dy = 0;
        if (keys['ArrowUp'] || keys['w'] || keys['W']) { dy = -1; player.dir = 'up'; }
        if (keys['ArrowDown'] || keys['s'] || keys['S']) { dy = 1; player.dir = 'down'; }
        if (keys['ArrowLeft'] || keys['a'] || keys['A']) { dx = -1; player.dir = 'left'; }
        if (keys['ArrowRight'] || keys['d'] || keys['D']) { dx = 1; player.dir = 'right'; }
        if (dx === 0 && dy === 0 && player.dashTimer > 0) {
            if (player.dir === 'up') dy = -1;
            if (player.dir === 'down') dy = 1;
            if (player.dir === 'left') dx = -1;
            if (player.dir === 'right') dx = 1;
        }
        if (dx !== 0 && dy !== 0) { dx *= 0.7071; dy *= 0.7071; }
        if ((dx !== 0 || dy !== 0) && player.drunk > 45) {
            dx += Math.sin(frameCount * 0.16) * ((player.drunk - 45) / 55) * 0.5;
            dy += Math.cos(frameCount * 0.14) * 0.35;
        }
        let spd = player.carryingCoil ? player.speed * 0.85 : player.speed;
        if (player.dashTimer > 0) {
            spd *= 2.1;
            if (frameCount % 2 === 0) spawnParticles(player.x + 12, player.y + 24, '#bae6fd', 2);
        }
        const nx = player.x + dx * spd, ny = player.y + dy * spd;
        if (!collides(nx, player.y, player.w, player.h)) player.x = nx;
        if (!collides(player.x, ny, player.w, player.h)) player.y = ny;
    }
    for (const b of barrels) {
        b.x += b.vx; b.y += b.vy;
        if (b.vx !== 0 && (b.x < b.minX || b.x > b.maxX)) b.vx *= -1;
        if (b.vy !== 0 && (b.y < b.minY || b.y > b.maxY)) b.vy *= -1;
        if (!dialogOpen && player.invuln === 0 && player.dashTimer === 0 && player.x < b.x + 22 && player.x + player.w > b.x && player.y < b.y + 22 && player.y + player.h > b.y) {
            if (player.wifeBlessing) {
                player.wifeBlessing = false; player.invuln = 45; audio.playWifeHeal();
                addFloatingText(player.x - 24, player.y - 32, 'BÊNÇÃO PROTEGEU!', '#f472b6'); updateHUD();
            } else {
                player.hp = Math.max(10, player.hp - 15); player.invuln = 45; shakeTimer = 10; audio.playHit();
                addFloatingText(player.x - 14, player.y - 26, '-15 FÔLEGO!', '#ef4444'); updateHUD();
            }
        }
    }
    for (const item of pickups) {
        if (item.respawn > 0) { item.respawn--; continue; }
        if (Math.hypot((item.x + 10) - (player.x + player.w / 2), (item.y + 10) - (player.y + player.h / 2)) < 32 && !dialogOpen) {
            item.respawn = 480;
            if (item.type === 'chopp') {
                player.chopps++; player.drunk = Math.min(100, player.drunk + 20); player.hp = Math.min(player.maxHp, player.hp + 12);
                audio.playDrink(); spawnParticles(item.x + 10, item.y + 10, '#fbbf24', 14); gainXP(35);
                addFloatingText(player.x - 22, player.y - 28, '🍺 CHOPP GELADO! +35 XP', '#fbbf24');
                if (player.drunk >= 100) triggerEndGame(false);
                else if (player.drunk >= 65) addFloatingText(player.x - 35, player.y - 44, 'VISÃO TURVA! FALE COM SUA ESPOSA!', '#f87171');
            } else {
                player.drunk = Math.max(0, player.drunk - 22); player.hp = Math.min(player.maxHp, player.hp + 25);
                audio.playDrink(); spawnParticles(item.x + 10, item.y + 10, '#4ade80', 12);
                addFloatingText(player.x - 22, player.y - 28, '🥨 BRETZEL! -22% BEBEDEIRA', '#4ade80');
            }
            updateHUD();
        }
    }
    for (let i = particles.length - 1; i >= 0; i--) { particles[i].x += particles[i].vx; particles[i].y += particles[i].vy; if (--particles[i].life <= 0) particles.splice(i, 1); }
    for (let i = floatingTexts.length - 1; i >= 0; i--) { floatingTexts[i].y -= 0.45; if (--floatingTexts[i].life <= 0) floatingTexts.splice(i, 1); }
    camera.x += (Math.max(0, Math.min(WORLD_W - VIEW_W, player.x + player.w / 2 - VIEW_W / 2)) - camera.x) * 0.14;
    camera.y += (Math.max(0, Math.min(WORLD_H - VIEW_H, player.y + player.h / 2 - VIEW_H / 2)) - camera.y) * 0.14;
}

function drawHeroTopDown() {
    if (player.invuln > 0 && Math.floor(frameCount / 3) % 2 === 0) return;
    const moving = (keys['ArrowUp'] || keys['ArrowDown'] || keys['ArrowLeft'] || keys['ArrowRight'] || keys['w'] || keys['W'] || keys['s'] || keys['S'] || keys['a'] || keys['A'] || keys['d'] || keys['D'] || player.dashTimer > 0);
    const dancing = player.danceTimer > 0;
    const bob = dancing ? Math.abs(Math.sin(frameCount * 0.45) * 5) : (moving ? Math.abs(Math.sin(frameCount * 0.28) * 2) : 0);
    const hx = Math.round(player.x - 6), hy = Math.round(player.y - 24);
    ctx.fillStyle = 'rgba(10, 14, 26, 0.45)'; ctx.fillRect(hx + 8, Math.round(player.y + 24), 20, 6);
    if (player.wifeBlessing) { ctx.strokeStyle = 'rgba(244, 114, 182, 0.7)'; ctx.lineWidth = 2; ctx.strokeRect(hx + 2, hy + 2, 32, 52); }
    const sprite = ((moving || dancing) && Math.floor(frameCount / 6) % 2 === 1) ? heroWalkSprite : heroIdleSprite;
    const flip = dancing ? (Math.floor(frameCount / 10) % 2 === 1) : (player.dir === 'left');
    ctx.save();
    if (flip) {
        ctx.translate(hx + 36, hy - bob);
        ctx.scale(-1, 1);
        drawSpr(sprite, 0, 0);
    } else {
        drawSpr(sprite, hx, hy - bob);
    }
    ctx.restore();
    if (player.smashTimer > 0) {
        ctx.fillStyle = '#fef08a'; ctx.fillRect(hx + (player.dir === 'left' ? -10 : 34), hy + 14 - bob, 12, 12);
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(hx + (player.dir === 'left' ? -8 : 36), hy + 16 - bob, 8, 8);
    }
    if (player.carryingCoil) drawSpr(coilSprite, hx + 2, hy - 26 - bob);
}

function drawWifeTopDown(npc) {
    const wx = Math.round(npc.x - 6), wy = Math.round(npc.y - 16), bob = Math.round(Math.abs(Math.sin(frameCount * 0.14) * 2));
    ctx.fillStyle = 'rgba(10, 14, 26, 0.42)'; ctx.fillRect(wx + 7, Math.round(npc.y + 22), 18, 5);
    drawSpr(wifeSprite, wx, wy - bob);
    const pulse = Math.round(Math.sin(frameCount * 0.14) * 2);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(wx - 8, wy - 14 + pulse, 48, 11);
    ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 1; ctx.strokeRect(wx - 8, wy - 14 + pulse, 48, 11);
    ctx.font = '7px "Press Start 2P", monospace'; ctx.fillStyle = '#fbcfe8'; ctx.fillText('ESPOSA', wx - 4, wy - 6 + pulse);
}

function drawGardenTopDown(g) {
    ctx.fillStyle = '#475569'; ctx.fillRect(g.x, g.y, g.w, g.h);
    ctx.fillStyle = '#15803d'; ctx.fillRect(g.x + 4, g.y + 4, g.w - 8, g.h - 8);
    ctx.fillStyle = '#166534'; ctx.fillRect(g.x + 8, g.y + 8, g.w - 16, g.h - 16);
    const flowerColors = ['#fb7185', '#fbbf24', '#38bdf8', '#f472b6', '#ffffff'];
    let idx = 0;
    for (let fx = g.x + 12; fx < g.x + g.w - 12; fx += 14) {
        for (let fy = g.y + 12; fy < g.y + g.h - 12; fy += 14) {
            ctx.fillStyle = flowerColors[idx++ % flowerColors.length]; ctx.fillRect(fx, fy, 6, 6);
            ctx.fillStyle = '#fef08a'; ctx.fillRect(fx + 2, fy + 2, 2, 2);
        }
    }
}

function drawGenericNPC(npc) {
    const nx = Math.round(npc.x), ny = Math.round(npc.y - 16), bob = Math.round(Math.abs(Math.sin(frameCount * 0.1 + nx) * 2));
    ctx.fillStyle = 'rgba(10, 14, 26, 0.42)'; ctx.fillRect(nx + 3, Math.round(npc.y + 22), 16, 5);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(nx + 4, ny + 28, 5, 10); ctx.fillRect(nx + 13, ny + 28, 5, 10);
    let shirt = '#2563eb', hat = '#78350f';
    if (npc.role === 'bartender') { shirt = '#f8fafc'; hat = '#15803d'; }
    if (npc.role === 'pretzel') { shirt = '#d97706'; hat = '#fef3c7'; }
    if (npc.role === 'musician') { shirt = '#0284c7'; hat = '#fef08a'; }
    if (npc.role === 'foreman') { shirt = '#ea580c'; hat = '#facc15'; }
    if (npc.role === 'boss') { shirt = '#7f1d1d'; hat = '#fbbf24'; }
    ctx.fillStyle = '#14101d'; ctx.fillRect(nx + 1, ny + 12 - bob, 20, 18);
    ctx.fillStyle = shirt; ctx.fillRect(nx + 3, ny + 14 - bob, 16, 14);
    ctx.fillStyle = '#14101d'; ctx.fillRect(nx + 3, ny - 2 - bob, 16, 16);
    ctx.fillStyle = '#f7c59f'; ctx.fillRect(nx + 5, ny + 3 - bob, 12, 10);
    ctx.fillStyle = hat; ctx.fillRect(nx + 3, ny - 2 - bob, 16, 5);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(nx + 7, ny + 6 - bob, 2, 2); ctx.fillRect(nx + 13, ny + 6 - bob, 2, 2);
    ctx.font = '6.5px "Press Start 2P", monospace';
    const labelMap = { boss: 'BARAO CHOPP', foreman: 'CARLAO', bartender: 'HANS', pretzel: 'HILDA', musician: 'FRITZ' };
    const label = labelMap[npc.role] || 'NPC';
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = '#0f172a'; ctx.fillRect(nx + 11 - tw / 2 - 4, ny - 15, tw + 8, 11);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1; ctx.strokeRect(nx + 11 - tw / 2 - 4, ny - 15, tw + 8, 11);
    ctx.fillStyle = '#fef3c7'; ctx.fillText(label, nx + 11 - tw / 2, ny - 7);
}

function drawPickupItem(item) {
    if (item.respawn > 0) return;
    const hover = Math.round(Math.sin(frameCount * 0.12 + item.id) * 2), ix = Math.round(item.x), iy = Math.round(item.y + hover);
    ctx.fillStyle = item.type === 'chopp' ? 'rgba(251, 191, 36, 0.25)' : 'rgba(74, 222, 128, 0.25)';
    ctx.fillRect(ix + 4, Math.round(item.y + 22), 20, 5);
    const spr = item.type === 'chopp' ? choppSprite : bretzelSprite;
    drawSpr(spr, ix, item.type === 'chopp' ? iy : iy + 4);
}

function drawMinimap() {
    const mw = 84, mh = 68;
    const mx = 10, my = VIEW_H - mh - 10;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(mx, my, mw, mh);

    const sx = mw / WORLD_W, sy = mh / WORLD_H;
    // Prédios
    ctx.fillStyle = '#475569';
    solids.forEach(s => ctx.fillRect(mx + s.x * sx, my + s.y * sy, Math.max(2, s.w * sx), Math.max(2, s.h * sy)));
    // Bobinas de aço (azul)
    ctx.fillStyle = '#38bdf8';
    steelCoils.forEach(c => { if (!c.collected) ctx.fillRect(mx + c.x * sx - 1, my + c.y * sy - 1, 3, 3); });
    // Esposa (rosa) e Barão (vermelho)
    npcs.forEach(n => {
        if (n.role === 'wife') { ctx.fillStyle = '#f472b6'; ctx.fillRect(mx + n.x * sx - 1.5, my + n.y * sy - 1.5, 3.5, 3.5); }
        if (n.role === 'boss') { ctx.fillStyle = '#ef4444'; ctx.fillRect(mx + n.x * sx - 1.5, my + n.y * sy - 1.5, 3.5, 3.5); }
    });
    // Jogador (amarelo piscante)
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(mx + player.x * sx - 2, my + player.y * sy - 2, 4, 4);
}

function draw() {
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    ctx.save();
    let sx = -Math.round(camera.x), sy = -Math.round(camera.y);
    if (shakeTimer > 0) { sx += Math.round((Math.random() - 0.5) * 6); sy += Math.round((Math.random() - 0.5) * 6); }
    if (player.drunk > 30 && gameState === 'PLAYING') {
        const intensity = (player.drunk - 30) / 70;
        ctx.translate(VIEW_W / 2, VIEW_H / 2);
        ctx.rotate(Math.sin(frameCount * 0.05) * intensity * 0.04);
        ctx.translate(-VIEW_W / 2 + Math.sin(frameCount * 0.08) * intensity * 9, -VIEW_H / 2 + Math.cos(frameCount * 0.06) * intensity * 6);
    }
    ctx.translate(sx, sy);

    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    for (let gx = 0; gx < WORLD_W; gx += 32) {
        for (let gy = 0; gy < WORLD_H; gy += 32) {
            const offset = (gy / 32) % 2 === 0 ? 0 : 16;
            ctx.fillStyle = '#334155'; ctx.fillRect(gx + offset + 2, gy + 2, 28, 28);
            ctx.fillStyle = '#475569'; ctx.fillRect(gx + offset + 2, gy + 2, 28, 3);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(gx + offset + 2, gy + 28, 28, 2);
        }
    }

    // Calçada Norte
    ctx.fillStyle = '#64748b'; ctx.fillRect(24, 175, WORLD_W - 48, 28);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(24, 175, WORLD_W - 48, 3);

    // Parque Oeste
    ctx.fillStyle = '#475569'; ctx.fillRect(40, 290, 270, 270);
    ctx.fillStyle = '#16a34a'; ctx.fillRect(48, 298, 254, 254);

    // Pátio da Transportadora (Sudeste)
    ctx.fillStyle = '#0f172a'; ctx.fillRect(1260, 1100, 680, 440);
    ctx.fillStyle = '#eab308';
    for (let yx = 1275; yx < 1925; yx += 22) { ctx.fillRect(yx, 1108, 12, 3); ctx.fillRect(yx, 1530, 12, 3); }

    solids.forEach(s => {
        ctx.fillStyle = 'rgba(5, 10, 20, 0.45)'; ctx.fillRect(s.x + 6, s.y + 8, s.w, s.h);
        if (s.type === 'HOUSE') {
            ctx.fillStyle = s.wall; ctx.fillRect(s.x, s.y + 42, s.w, s.h - 42);
            ctx.fillStyle = s.roof; ctx.fillRect(s.x - 6, s.y, s.w + 12, 44);
            ctx.fillStyle = '#451a03'; ctx.fillRect(s.x, s.y + 78, s.w, 5);
            [s.x + 34, s.x + s.w - 64].forEach(wx => { ctx.fillStyle = '#fef08a'; ctx.fillRect(wx, s.y + 52, 28, 20); });
            ctx.fillStyle = '#78350f'; ctx.fillRect(s.x + s.w / 2 - 15, s.y + s.h - 38, 30, 38);
        } else if (s.type === 'TENT') {
            ctx.fillStyle = '#f8fafc'; ctx.fillRect(s.x, s.y, s.w, s.h);
            for (let i = 0; i < s.w; i += 24) if ((i / 24) % 2 === 0) { ctx.fillStyle = '#0284c7'; ctx.fillRect(s.x + i, s.y, 22, s.h); }
            ctx.fillStyle = '#0f172a'; ctx.fillRect(s.x + 64, s.y + 16, 212, 24);
            ctx.font = '8px "Press Start 2P", monospace'; ctx.fillStyle = '#fbbf24'; ctx.fillText('TENDA REAL OKTOBERFEST', s.x + 76, s.y + 32);
        } else if (s.type === 'STAGE') {
            ctx.fillStyle = '#78350f'; ctx.fillRect(s.x, s.y + 20, s.w, s.h - 20);
            ctx.fillStyle = '#b45309'; ctx.fillRect(s.x + 8, s.y + 28, s.w - 16, s.h - 36);
            ctx.fillStyle = '#1e3a8a'; ctx.fillRect(s.x - 4, s.y, s.w + 8, 24);
            ctx.font = '7.5px "Press Start 2P", monospace'; ctx.fillStyle = '#fef08a'; ctx.fillText('CORETO BANDA BAVARA', s.x + 28, s.y + 16);
        } else if (s.type === 'GARDEN') drawGardenTopDown(s);
        else if (s.type === 'BOOTH_CHOPP' || s.type === 'BOOTH_FOOD') {
            ctx.fillStyle = '#78350f'; ctx.fillRect(s.x, s.y + 18, s.w, s.h - 18);
            ctx.fillStyle = '#ffffff'; ctx.fillRect(s.x - 4, s.y, s.w + 8, 20);
            for (let i = 0; i < s.w; i += 16) if ((i / 16) % 2 === 0) { ctx.fillStyle = s.type === 'BOOTH_CHOPP' ? '#0284c7' : '#dc2626'; ctx.fillRect(s.x + i, s.y, 14, 20); }
        } else if (s.type === 'WAREHOUSE') {
            ctx.fillStyle = '#334155'; ctx.fillRect(s.x, s.y, s.w, s.h);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(s.x + 84, s.y + 18, 232, 24);
            ctx.font = '8px "Press Start 2P", monospace'; ctx.fillStyle = '#38bdf8'; ctx.fillText('TRANSPORTADORA DE ACO', s.x + 98, s.y + 34);
        } else if (s.type === 'TRUCK') {
            ctx.fillStyle = '#dc2626'; ctx.fillRect(s.x, s.y + 4, 48, s.h - 8);
            ctx.fillStyle = '#64748b'; ctx.fillRect(s.x + 48, s.y + 8, s.w - 48, s.h - 16);
            for (let c = 0; c < player.coilsDelivered; c++) drawSpr(coilSprite, s.x + 54 + c * 36, s.y + 20);
        } else if (s.type === 'FOUNTAIN') {
            ctx.fillStyle = '#64748b'; ctx.fillRect(s.x, s.y, s.w, s.h);
            ctx.fillStyle = '#0284c7'; ctx.fillRect(s.x + 8, s.y + 8, s.w - 16, s.h - 16);
        }
    });

    pickups.forEach(item => drawPickupItem(item));
    steelCoils.forEach(coil => { if (!coil.collected) drawSpr(coilSprite, coil.x, coil.y); });
    barrels.forEach(b => {
        ctx.fillStyle = '#14101d'; ctx.fillRect(Math.round(b.x), Math.round(b.y), 20, 22);
        ctx.fillStyle = '#b45309'; ctx.fillRect(Math.round(b.x + 2), Math.round(b.y + 2), 16, 18);
    });
    [{ type: 'HERO', y: player.y }, ...npcs.map(n => ({ type: 'NPC', npc: n, y: n.y }))].sort((a, b) => a.y - b.y).forEach(item => {
        if (item.type === 'HERO') drawHeroTopDown();
        else if (item.npc.role === 'wife') drawWifeTopDown(item.npc);
        else drawGenericNPC(item.npc);
    });

    // Indicador de ação contextual acima do herói
    if (!dialogOpen && getNearbyTarget()) {
        const pulse = Math.round(Math.sin(frameCount * 0.2) * 2);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(Math.round(player.x - 12), Math.round(player.y - 42 + pulse), 48, 11);
        ctx.font = '6.5px "Press Start 2P", monospace';
        ctx.fillStyle = '#052e16';
        ctx.fillText('[FALAR]', Math.round(player.x - 10), Math.round(player.y - 34 + pulse));
    }

    particles.forEach(p => { ctx.fillStyle = p.color; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size); });
    ctx.font = '8px "Press Start 2P", monospace';
    floatingTexts.forEach(ft => { ctx.fillStyle = '#000'; ctx.fillText(ft.text, Math.round(ft.x + 1), Math.round(ft.y + 1)); ctx.fillStyle = ft.color; ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y)); });
    ctx.restore();

    if (gameState === 'PLAYING') drawMinimap();

    if (player.drunk > 35 && gameState === 'PLAYING') {
        const alpha = Math.min(0.55, ((player.drunk - 35) / 65) * 0.55);
        const grad = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 70, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.65);
        grad.addColorStop(0, 'rgba(250, 204, 21, 0)');
        grad.addColorStop(1, `rgba(120, 53, 15, ${alpha})`);
        ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
}

function gameLoop() { update(); draw(); requestAnimationFrame(gameLoop); }
initWorld();
gameLoop();
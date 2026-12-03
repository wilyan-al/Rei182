const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const WORLD_W = 1024;
const WORLD_H = 680;
const VIEW_W = 640;
const VIEW_H = 360;

function resizeCanvas() {
    canvas.width = VIEW_W;
    canvas.height = VIEW_H;
    ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Carregamento dos Sprites PNG da pasta sprites/
function loadSprite(path) {
    const img = new Image();
    img.src = path;
    return img;
}

const heroIdleSprite = loadSprite('sprites/hero_idle.png');
const heroWalkSprite = loadSprite('sprites/hero_walk.png');
const wifeSprite = loadSprite('sprites/wife.png');
const choppSprite = loadSprite('sprites/chopp.png');
const bretzelSprite = loadSprite('sprites/bretzel.png');
const coilSprite = loadSprite('sprites/coil.png');

class RetroAudio {
    constructor() { this.ctx = null; this.muted = false; this.bgmTimer = null; this.step = 0; }
    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') this.ctx.resume();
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
    document.getElementById('sound-btn').textContent = audio.muted ? '🔇 MUDO' : '🔊 SOM';
});

let gameState = 'START';
let frameCount = 0;
let shakeTimer = 0;
let dialogOpen = false;
let dialogChoices = [];
const camera = { x: 0, y: 0 };

const player = {
    x: 190, y: 350, w: 24, h: 30, speed: 3.1, dir: 'down',
    hp: 100, maxHp: 100, drunk: 0, lvl: 1, xp: 0, nextXp: 100,
    chopps: 0, carryingCoil: false, coilsDelivered: 0, barrelsSmashed: 0,
    bossDefeated: false, wifeBlessing: false, wifeHeals: 0, smashTimer: 0, invuln: 0
};

let npcs = [], solids = [], steelCoils = [], pickups = [], barrels = [], floatingTexts = [], particles = [];

function spawnPickups() {
    pickups = [
        { id: 1, x: 265, y: 230, type: 'chopp', respawn: 0 },
        { id: 2, x: 410, y: 375, type: 'chopp', respawn: 0 },
        { id: 3, x: 630, y: 245, type: 'chopp', respawn: 0 },
        { id: 4, x: 760, y: 360, type: 'chopp', respawn: 0 },
        { id: 5, x: 310, y: 460, type: 'chopp', respawn: 0 },
        { id: 6, x: 525, y: 390, type: 'bretzel', respawn: 0 },
        { id: 7, x: 205, y: 390, type: 'bretzel', respawn: 0 }
    ];
}

function initWorld() {
    Object.assign(player, {
        x: 165, y: 300, dir: 'down', hp: 100, maxHp: 100, drunk: 0,
        lvl: 1, xp: 0, nextXp: 100, chopps: 0, carryingCoil: false,
        coilsDelivered: 0, barrelsSmashed: 0, bossDefeated: false,
        wifeBlessing: false, wifeHeals: 0, smashTimer: 0, invuln: 0
    });
    floatingTexts = [];
    particles = [];
    solids = [
        { x: 45, y: 24, w: 175, h: 108, type: 'HOUSE', wall: '#fef3c7', roof: '#991b1b', label: 'GASTHAUS' },
        { x: 265, y: 24, w: 185, h: 108, type: 'HOUSE', wall: '#e0f2fe', roof: '#1e3a8a', label: 'BIERHALLE' },
        { x: 630, y: 28, w: 265, h: 128, type: 'TENT', label: 'TENDA REAL OKTOBERFEST' },
        { x: 62, y: 235, w: 88, h: 52, type: 'GARDEN' },
        { x: 355, y: 260, w: 112, h: 56, type: 'BOOTH_CHOPP', label: 'CHOPP GELADO' },
        { x: 500, y: 260, w: 102, h: 56, type: 'BOOTH_FOOD', label: 'BRETZEL & WURST' },
        { x: 640, y: 515, w: 250, h: 124, type: 'WAREHOUSE', label: 'TRANSPORTADORA AÇO' },
        { x: 385, y: 580, w: 148, h: 52, type: 'TRUCK' },
        { x: 230, y: 415, w: 66, h: 52, type: 'FOUNTAIN' }
    ];
    npcs = [
        { id: 'wife', name: 'ESPOSA', x: 125, y: 310, w: 20, h: 24, role: 'wife' },
        { id: 'hans', name: 'MESTRE HANS (CHOPP)', x: 400, y: 330, w: 20, h: 24, role: 'bartender' },
        { id: 'hilda', name: 'TIA HILDA (BRETZEL)', x: 542, y: 330, w: 20, h: 24, role: 'pretzel' },
        { id: 'foreman', name: 'CARLÃO (LOGÍSTICA)', x: 595, y: 568, w: 20, h: 24, role: 'foreman' },
        { id: 'baron', name: 'BARÃO DO CHOPP', x: 755, y: 175, w: 24, h: 26, role: 'boss' }
    ];
    steelCoils = [
        { id: 1, x: 700, y: 472, collected: false },
        { id: 2, x: 768, y: 472, collected: false },
        { id: 3, x: 836, y: 472, collected: false }
    ];
    barrels = [
        { x: 305, y: 185, vx: 1.2, vy: 0, minX: 245, maxX: 520, hp: 1 },
        { x: 490, y: 395, vx: 0, vy: 1.2, minY: 360, maxY: 510, hp: 1 },
        { x: 835, y: 280, vx: -1.3, vy: 0, minX: 680, maxX: 940, hp: 1 },
        { x: 165, y: 525, vx: 1.3, vy: 0, minX: 100, maxX: 315, hp: 1 }
    ];
    spawnPickups();
    updateHUD();
}

const keys = {};
window.addEventListener('keydown', e => {
    keys[e.key] = true;
    if ([' ', 'z', 'Z', 'j', 'J'].includes(e.key) && gameState === 'PLAYING' && !dialogOpen) triggerSmash();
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
document.getElementById('btn-interact').addEventListener('touchstart', e => { e.preventDefault(); interactWithWorld(); }, { passive: false });

document.getElementById('start-btn').addEventListener('click', () => {
    audio.init();
    initWorld();
    gameState = 'PLAYING';
    document.getElementById('start-screen').classList.add('hidden');
    audio.startBGM();
    openDialog('BEM-VINDO À FESTA URBANA!', 'Você chegou na praça alemã! Fale com sua esposa ao lado, carregue as 3 bobinas de aço no caminhão ao sul, quebre 4 barris e desafie o Barão do Chopp!');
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

function addFloatingText(x, y, text, color) { floatingTexts.push({ x, y, text, color, life: 55 }); }
function spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
        particles.push({ x, y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, size: 2 + Math.floor(Math.random() * 3), color, life: 24 + Math.random() * 14 });
    }
}

function triggerSmash() {
    if (dialogOpen || player.smashTimer > 0) return;
    player.smashTimer = 16;
    audio.playSmash();
    const reach = 46;
    let sx = player.x + player.w / 2, sy = player.y + player.h / 2;
    if (player.dir === 'up') sy -= reach;
    if (player.dir === 'down') sy += reach;
    if (player.dir === 'left') sx -= reach;
    if (player.dir === 'right') sx += reach;
    spawnParticles(sx, sy, '#fde047', 10);
    for (let i = barrels.length - 1; i >= 0; i--) {
        const b = barrels[i];
        if (Math.hypot((b.x + 11) - sx, (b.y + 11) - sy) < 42) {
            spawnParticles(b.x + 11, b.y + 11, '#d97706', 16);
            barrels.splice(i, 1);
            player.barrelsSmashed++;
            gainXP(35);
            addFloatingText(b.x - 16, b.y - 16, 'BARRIL QUEBRADO! +35 XP', '#fbbf24');
            if (player.barrelsSmashed === 4) {
                audio.playQuestDone();
                addFloatingText(player.x - 32, player.y - 42, 'MISSÃO BARRIS COMPLETA!', '#4ade80');
            }
        }
    }
}

function interactWithWorld() {
    if (dialogOpen) return;
    const px = player.x + player.w / 2, py = player.y + player.h / 2;
    for (const npc of npcs) {
        if (Math.hypot((npc.x + npc.w / 2) - px, (npc.y + npc.h / 2) - py) < 58) { handleNPCDialog(npc); return; }
    }
    if (!player.carryingCoil) {
        for (const coil of steelCoils) {
            if (!coil.collected && Math.hypot((coil.x + 16) - px, (coil.y + 16) - py) < 52) {
                coil.collected = true;
                player.carryingCoil = true;
                audio.playDrink();
                addFloatingText(player.x - 28, player.y - 28, 'BOBINA DE AÇO CARREGADA!', '#38bdf8');
                openDialog('BOBINA DE AÇO (24 TONELADAS)', 'Com seus 1,89m e força de gerente raiz, você ergueu a bobina de aço! Leve-a até o Caminhão Prancha vermelho ao lado.');
                return;
            }
        }
    }
    const truck = solids.find(s => s.type === 'TRUCK');
    if (truck && Math.hypot((truck.x + truck.w / 2) - px, (truck.y + truck.h / 2) - py) < 115) {
        if (player.carryingCoil) {
            player.carryingCoil = false;
            player.coilsDelivered++;
            gainXP(50);
            audio.playQuestDone();
            spawnParticles(truck.x + 90, truck.y + 28, '#38bdf8', 18);
            openDialog(
                player.coilsDelivered >= 3 ? 'CARGA COMPLETA NO CAMINHÃO!' : 'BOBINA EMBARCADA (' + player.coilsDelivered + '/3)',
                player.coilsDelivered >= 3 ? 'As 3 bobinas de aço foram travadas com segurança na prancha! Logística 100% concluída (+150 XP)!' : 'Excelente! Mais uma bobina de aço posicionada no caminhão prancha. Busque as restantes no pátio da transportadora!'
            );
        } else {
            openDialog('CAMINHÃO PRANCHA DA TRANSPORTADORA', 'Bobinas embarcadas: ' + player.coilsDelivered + '/3. Pegue as bobinas de aço no pátio à direita e traga até aqui!');
        }
    }
}

function handleNPCDialog(npc) {
    if (npc.role === 'wife') {
        const msg = player.drunk >= 40
            ? 'Amor, você já exagerou no chopp e a tela está girando! Toma uma água, um bretzel e descansa aqui comigo na praça pra melhorar!'
            : 'Oi amor! Estou curtindo a festa aqui perto do jardim florido. Se a visão ficar turva de tanto chopp, vem falar comigo que eu cuido de você!';
        openDialog('ESPOSA (CARINHO & CURA)', msg, [
            { label: '❤️ CURAR BEBEDEIRA + BÊNÇÃO', action: () => { player.drunk = 0; player.hp = player.maxHp; player.wifeBlessing = true; player.wifeHeals++; audio.playWifeHeal(); spawnParticles(player.x + 9, player.y, '#f472b6', 18); addFloatingText(player.x - 18, player.y - 26, 'VISÃO 100% LIMPA!', '#f472b6'); closeDialog(); } },
            { label: 'VOLTAR À FESTA', secondary: true, action: closeDialog }
        ]);
    } else if (npc.role === 'bartender') {
        openDialog('MESTRE HANS (BARRACA DE CHOPP)', 'Willkommen! Um gigante de 1,89m merece o nosso caneco especial de 1 Litro! Cuidado: cada chopp aumenta XP, mas sobe a bebedeira!', [
            { label: '🍺 TOMAR CHOPP 1L (+45 XP)', action: () => { player.chopps++; player.drunk = Math.min(100, player.drunk + 24); player.hp = Math.min(player.maxHp, player.hp + 15); audio.playDrink(); spawnParticles(player.x + 9, player.y, '#fbbf24', 12); gainXP(45); closeDialog(); if (player.drunk >= 100) triggerEndGame(false); else if (player.drunk >= 70) addFloatingText(player.x - 24, player.y - 28, 'VISÃO TURVA! PROCURE SUA ESPOSA!', '#ef4444'); } },
            { label: 'AGORA NÃO', secondary: true, action: closeDialog }
        ]);
    } else if (npc.role === 'pretzel') {
        openDialog('TIA HILDA (BRETZEL & SALSICHÃO)', 'Bretzel quentinho assado na hora! Ajuda a segurar o chopp no estômago (-20% Bebedeira) e recupera o fôlego!', [
            { label: '🥨 COMER BRETZEL (-20% BEBEDEIRA)', action: () => { player.drunk = Math.max(0, player.drunk - 20); player.hp = Math.min(player.maxHp, player.hp + 30); audio.playDrink(); addFloatingText(player.x - 16, player.y - 24, '-20% BEBEDEIRA!', '#4ade80'); closeDialog(); } },
            { label: 'SAIR', secondary: true, action: closeDialog }
        ]);
    } else if (npc.role === 'foreman') {
        openDialog('CARLÃO (PÁTIO TRANSPORTADORA)', player.coilsDelivered >= 3 ? 'Chefe, todas as 3 bobinas de aço já estão amarradas no caminhão! A transportadora bateu a meta do dia!' : 'Chefe! Temos 3 bobinas de aço no pátio esperando embarque. Chegue perto de cada bobina, aperte FALAR e leve até o caminhão!');
    } else if (npc.role === 'boss') {
        if (player.coilsDelivered < 3 || player.barrelsSmashed < 4) {
            openDialog('BARÃO DO CHOPP (TENDA REAL)', 'Haha! Para me desafiar pelo título de Rei do Chopp da Cidade, você precisa provar seu valor: carregue as 3 bobinas de aço (' + player.coilsDelivered + '/3) e quebre os 4 barris rebeldes (' + player.barrelsSmashed + '/4)!');
        } else {
            openDialog('BARÃO DO CHOPP (DESAFIO FINAL!)', 'Impressionante! Você dominou a logística das bobinas e os barris! Está pronto para o Brinde Final da Oktoberfest?', [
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
        desc.textContent = `Nível ${player.lvl} Bávaro | ${player.chopps} Canecos de 1L tomados | ${player.coilsDelivered}/3 Bobinas de Aço embarcadas | ${player.wifeHeals}x socorrido pela esposa!`;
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
    if (player.carryingCoil) tags.push('⚙️ CARREGANDO BOBINA');
    document.getElementById('status-tags').textContent = tags.join(' • ');
    document.getElementById('quest-list').innerHTML = `
        <div class="${player.coilsDelivered >= 3 ? 'quest-done' : ''}">• Bobinas Aço: ${player.coilsDelivered}/3</div>
        <div class="${player.barrelsSmashed >= 4 ? 'quest-done' : ''}">• Barris Rebeldes: ${player.barrelsSmashed}/4</div>
        <div class="${player.bossDefeated ? 'quest-done' : ''}">• Desafiar Barão (Norte)</div>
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
    if (player.invuln > 0) player.invuln--;
    if (frameCount % 60 === 0 && player.drunk > 0 && !dialogOpen) { player.drunk = Math.max(0, player.drunk - 1); updateHUD(); }
    if (!dialogOpen) {
        let dx = 0, dy = 0;
        if (keys['ArrowUp'] || keys['w'] || keys['W']) { dy = -1; player.dir = 'up'; }
        if (keys['ArrowDown'] || keys['s'] || keys['S']) { dy = 1; player.dir = 'down'; }
        if (keys['ArrowLeft'] || keys['a'] || keys['A']) { dx = -1; player.dir = 'left'; }
        if (keys['ArrowRight'] || keys['d'] || keys['D']) { dx = 1; player.dir = 'right'; }
        if (dx !== 0 && dy !== 0) { dx *= 0.7071; dy *= 0.7071; }
        if ((dx !== 0 || dy !== 0) && player.drunk > 45) {
            dx += Math.sin(frameCount * 0.16) * ((player.drunk - 45) / 55) * 0.5;
            dy += Math.cos(frameCount * 0.14) * 0.35;
        }
        const spd = player.carryingCoil ? player.speed * 0.84 : player.speed;
        const nx = player.x + dx * spd, ny = player.y + dy * spd;
        if (!collides(nx, player.y, player.w, player.h)) player.x = nx;
        if (!collides(player.x, ny, player.w, player.h)) player.y = ny;
    }
    for (const b of barrels) {
        b.x += b.vx; b.y += b.vy;
        if (b.vx !== 0 && (b.x < b.minX || b.x > b.maxX)) b.vx *= -1;
        if (b.vy !== 0 && (b.y < b.minY || b.y > b.maxY)) b.vy *= -1;
        if (!dialogOpen && player.invuln === 0 && player.x < b.x + 22 && player.x + player.w > b.x && player.y < b.y + 22 && player.y + player.h > b.y) {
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
    const moving = (keys['ArrowUp'] || keys['ArrowDown'] || keys['ArrowLeft'] || keys['ArrowRight'] || keys['w'] || keys['W'] || keys['s'] || keys['S'] || keys['a'] || keys['A'] || keys['d'] || keys['D']);
    const bob = moving ? Math.abs(Math.sin(frameCount * 0.28) * 2) : 0;
    const hx = Math.round(player.x - 6), hy = Math.round(player.y - 24);
    ctx.fillStyle = 'rgba(10, 14, 26, 0.45)'; ctx.fillRect(hx + 8, Math.round(player.y + 24), 20, 6);
    if (player.wifeBlessing) { ctx.strokeStyle = 'rgba(244, 114, 182, 0.7)'; ctx.lineWidth = 2; ctx.strokeRect(hx + 2, hy + 2, 32, 52); }
    const sprite = (moving && Math.floor(frameCount / 7) % 2 === 1) ? heroWalkSprite : heroIdleSprite;
    if (sprite.complete && sprite.naturalWidth > 0) {
        ctx.save();
        if (player.dir === 'left') { ctx.translate(hx + 36, hy - bob); ctx.scale(-1, 1); ctx.drawImage(sprite, 0, 0); }
        else ctx.drawImage(sprite, hx, hy - bob);
        ctx.restore();
    }
    if (player.smashTimer > 0) {
        ctx.fillStyle = '#fef08a'; ctx.fillRect(hx + (player.dir === 'left' ? -10 : 34), hy + 14 - bob, 12, 12);
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(hx + (player.dir === 'left' ? -8 : 36), hy + 16 - bob, 8, 8);
    }
    if (player.carryingCoil && coilSprite.complete) ctx.drawImage(coilSprite, hx + 2, hy - 26 - bob);
}

function drawWifeTopDown(npc) {
    const wx = Math.round(npc.x - 6), wy = Math.round(npc.y - 16), bob = Math.round(Math.abs(Math.sin(frameCount * 0.14) * 2));
    ctx.fillStyle = 'rgba(10, 14, 26, 0.42)'; ctx.fillRect(wx + 7, Math.round(npc.y + 22), 18, 5);
    if (wifeSprite.complete && wifeSprite.naturalWidth > 0) ctx.drawImage(wifeSprite, wx, wy - bob);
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
    if (npc.role === 'foreman') { shirt = '#ea580c'; hat = '#facc15'; }
    if (npc.role === 'boss') { shirt = '#7f1d1d'; hat = '#fbbf24'; }
    ctx.fillStyle = '#14101d'; ctx.fillRect(nx + 1, ny + 12 - bob, 20, 18);
    ctx.fillStyle = shirt; ctx.fillRect(nx + 3, ny + 14 - bob, 16, 14);
    ctx.fillStyle = '#14101d'; ctx.fillRect(nx + 3, ny - 2 - bob, 16, 16);
    ctx.fillStyle = '#f7c59f'; ctx.fillRect(nx + 5, ny + 3 - bob, 12, 10);
    ctx.fillStyle = hat; ctx.fillRect(nx + 3, ny - 2 - bob, 16, 5);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(nx + 7, ny + 6 - bob, 2, 2); ctx.fillRect(nx + 13, ny + 6 - bob, 2, 2);
    ctx.font = '6.5px "Press Start 2P", monospace';
    const label = npc.role === 'boss' ? 'BARAO CHOPP' : (npc.role === 'foreman' ? 'CARLAO' : (npc.role === 'bartender' ? 'HANS' : 'HILDA'));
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
    if (spr.complete && spr.naturalWidth > 0) ctx.drawImage(spr, ix, item.type === 'chopp' ? iy : iy + 4);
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
    ctx.fillStyle = '#64748b'; ctx.fillRect(24, 134, 976, 24);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(24, 134, 976, 3);
    ctx.fillStyle = '#475569'; ctx.fillRect(20, 170, 180, 180);
    ctx.fillStyle = '#16a34a'; ctx.fillRect(26, 176, 168, 168);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(615, 440, 390, 220);
    ctx.fillStyle = '#eab308';
    for (let yx = 625; yx < 995; yx += 20) { ctx.fillRect(yx, 446, 10, 3); ctx.fillRect(yx, 652, 10, 3); }
    solids.forEach(s => {
        ctx.fillStyle = 'rgba(5, 10, 20, 0.45)'; ctx.fillRect(s.x + 6, s.y + 8, s.w, s.h);
        if (s.type === 'HOUSE') {
            ctx.fillStyle = s.wall; ctx.fillRect(s.x, s.y + 38, s.w, s.h - 38);
            ctx.fillStyle = s.roof; ctx.fillRect(s.x - 6, s.y, s.w + 12, 40);
            ctx.fillStyle = '#451a03'; ctx.fillRect(s.x, s.y + 70, s.w, 5);
            [s.x + 32, s.x + s.w - 58].forEach(wx => { ctx.fillStyle = '#fef08a'; ctx.fillRect(wx, s.y + 48, 26, 18); });
            ctx.fillStyle = '#78350f'; ctx.fillRect(s.x + s.w / 2 - 14, s.y + s.h - 34, 28, 34);
        } else if (s.type === 'TENT') {
            ctx.fillStyle = '#f8fafc'; ctx.fillRect(s.x, s.y, s.w, s.h);
            for (let i = 0; i < s.w; i += 22) if ((i / 22) % 2 === 0) { ctx.fillStyle = '#0284c7'; ctx.fillRect(s.x + i, s.y, 20, s.h); }
            ctx.fillStyle = '#0f172a'; ctx.fillRect(s.x + 42, s.y + 12, 182, 22);
            ctx.font = '8px "Press Start 2P", monospace'; ctx.fillStyle = '#fbbf24'; ctx.fillText('TENDA REAL OKTOBERFEST', s.x + 48, s.y + 27);
        } else if (s.type === 'GARDEN') drawGardenTopDown(s);
        else if (s.type === 'BOOTH_CHOPP' || s.type === 'BOOTH_FOOD') {
            ctx.fillStyle = '#78350f'; ctx.fillRect(s.x, s.y + 16, s.w, s.h - 16);
            ctx.fillStyle = '#ffffff'; ctx.fillRect(s.x - 4, s.y, s.w + 8, 18);
            for (let i = 0; i < s.w; i += 16) if ((i / 16) % 2 === 0) { ctx.fillStyle = s.type === 'BOOTH_CHOPP' ? '#0284c7' : '#dc2626'; ctx.fillRect(s.x + i, s.y, 14, 18); }
        } else if (s.type === 'WAREHOUSE') {
            ctx.fillStyle = '#334155'; ctx.fillRect(s.x, s.y, s.w, s.h);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(s.x + 28, s.y + 14, 194, 22);
            ctx.font = '7.5px "Press Start 2P", monospace'; ctx.fillStyle = '#38bdf8'; ctx.fillText('TRANSPORTADORA DE ACO', s.x + 36, s.y + 29);
        } else if (s.type === 'TRUCK') {
            ctx.fillStyle = '#dc2626'; ctx.fillRect(s.x, s.y + 4, 42, s.h - 8);
            ctx.fillStyle = '#64748b'; ctx.fillRect(s.x + 42, s.y + 7, s.w - 42, s.h - 14);
            for (let c = 0; c < player.coilsDelivered; c++) if (coilSprite.complete) ctx.drawImage(coilSprite, s.x + 46 + c * 32, s.y + 14);
        } else if (s.type === 'FOUNTAIN') {
            ctx.fillStyle = '#64748b'; ctx.fillRect(s.x, s.y, s.w, s.h);
            ctx.fillStyle = '#0284c7'; ctx.fillRect(s.x + 6, s.y + 6, s.w - 12, s.h - 12);
        }
    });
    pickups.forEach(item => drawPickupItem(item));
    steelCoils.forEach(coil => { if (!coil.collected && coilSprite.complete) ctx.drawImage(coilSprite, coil.x, coil.y); });
    barrels.forEach(b => {
        ctx.fillStyle = '#14101d'; ctx.fillRect(Math.round(b.x), Math.round(b.y), 20, 22);
        ctx.fillStyle = '#b45309'; ctx.fillRect(Math.round(b.x + 2), Math.round(b.y + 2), 16, 18);
    });
    [{ type: 'HERO', y: player.y }, ...npcs.map(n => ({ type: 'NPC', npc: n, y: n.y }))].sort((a, b) => a.y - b.y).forEach(item => {
        if (item.type === 'HERO') drawHeroTopDown();
        else if (item.npc.role === 'wife') drawWifeTopDown(item.npc);
        else drawGenericNPC(item.npc);
    });
    particles.forEach(p => { ctx.fillStyle = p.color; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size); });
    ctx.font = '8px "Press Start 2P", monospace';
    floatingTexts.forEach(ft => { ctx.fillStyle = '#000'; ctx.fillText(ft.text, Math.round(ft.x + 1), Math.round(ft.y + 1)); ctx.fillStyle = ft.color; ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y)); });
    ctx.restore();
    if (player.drunk > 35 && gameState === 'PLAYING') {
        const alpha = Math.min(0.55, ((player.drunk - 35) / 65) * 0.55);
        const grad = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 70, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.55);
        grad.addColorStop(0, 'rgba(250, 204, 21, 0)');
        grad.addColorStop(1, `rgba(120, 53, 15, ${alpha})`);
        ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
}

function gameLoop() { update(); draw(); requestAnimationFrame(gameLoop); }
window.onload = () => { initWorld(); gameLoop(); };
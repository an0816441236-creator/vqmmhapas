'use strict';

// Stable IDs keep a saved result tied to the same prize if the wheel is reordered.
const prizes = [
    { id: 'gift-1', name: 'Bộ quà tặng HAPAS 1', lines: ['Bộ quà tặng', 'HAPAS 1'], image: 'prizes-navy/bo-qua-hapas-1.webp' },
    { id: 'special-voucher', name: 'Voucher HAPAS 5.000.000 VNĐ', lines: ['Voucher HAPAS', '5.000.000 VNĐ'], image: 'prizes-navy/voucher-5-trieu.webp' },
    { id: 'mystery', name: 'Hộp quà bí ẩn HAPAS', lines: ['Hộp quà bí ẩn'], image: 'prizes-navy/hop-qua-bi-an.webp' },
    { id: 'gift-2', name: 'Bộ quà tặng HAPAS 2', lines: ['Bộ quà tặng', 'HAPAS 2'], image: 'prizes-navy/bo-qua-hapas-2.webp' },
    { id: 'gift-3', name: 'Bộ quà tặng HAPAS 3', lines: ['Bộ quà tặng', 'HAPAS 3'], image: 'prizes-navy/bo-qua-hapas-3.webp' },
    { id: 'watch', name: 'Đồng hồ HAPAS', lines: ['Đồng hồ HAPAS'], image: 'prizes-navy/dong-ho-hapas.webp' },
    { id: 'gold', name: 'Ưu đãi đặc biệt · 1 chỉ vàng', lines: ['ƯU ĐÃI ĐẶC BIỆT', '1 CHỈ', 'VÀNG'], image: 'prizes-navy/uu-dai-dac-biet-1-chi-vang.webp' },
    { id: 'voucher', name: 'Voucher HAPAS 3.000.000 VNĐ', lines: ['Voucher HAPAS', '3.000.000 VNĐ'], image: 'prizes-navy/voucher-3-trieu.webp' },
    { id: 'no-prize', name: 'Chúc bạn may mắn lần sau', lines: ['Chúc bạn may', 'mắn lần sau'], image: 'prizes-navy/may-man-lan-sau.webp' },
];

const outcomeId = 'gold';
const spinDuration = 6000;
const storageKey = 'hapas_navy_spin_v1';
const canvas = document.getElementById('wheel');
const ctx = canvas.getContext('2d');
const center = canvas.width / 2;
const radius = 408;
const turn = 2 * Math.PI;
const slice = turn / prizes.length;
const spinButton = document.getElementById('spin');
const historyDialog = document.getElementById('history');
const resultDialog = document.getElementById('result');
const historyList = document.getElementById('history-list');
const clearHistory = document.getElementById('clear-history');
const openHistoryButton = document.getElementById('open-history');
const resultHistoryButton = document.getElementById('result-history');
const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

function readSpin() {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        if (saved && prizes.some(prize => prize.id === saved.prizeId)) return saved;
    } catch { /* Continue in memory when browser storage is unavailable. */ }
    return null;
}

function writeSpin() {
    try { localStorage.setItem(storageKey, JSON.stringify(completedSpin)); } catch { /* The result remains available on this page. */ }
}

function stopAngle(prizeId) {
    const index = prizes.findIndex(prize => prize.id === prizeId);
    return (turn - (index + .5) * slice) % turn;
}

let completedSpin = readSpin();
let spinning = false;
let rotation = completedSpin ? stopAngle(completedSpin.prizeId) : 0;

const images = prizes.map(prize => {
    const image = new Image();
    image.addEventListener('load', () => drawWheel());
    image.src = 'assets/' + prize.image;
    return image;
});

function circle(x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, turn);
    ctx.fillStyle = color;
    ctx.fill();
}

function drawWheel(lampPhase = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(center, center);
    const metal = ctx.createLinearGradient(-350, -370, 330, 390);
    metal.addColorStop(0, '#9c6a2c');
    metal.addColorStop(.24, '#fff0b5');
    metal.addColorStop(.56, '#b47b35');
    metal.addColorStop(.8, '#ffe4a1');
    metal.addColorStop(1, '#9c6a2c');
    circle(0, 0, radius + 33, metal);
    circle(0, 0, radius + 25, '#0b1a31');
    circle(0, 0, radius + 7, metal);

    ctx.save();
    ctx.rotate(rotation);
    for (const [index, prize] of prizes.entries()) {
        const start = -Math.PI / 2 + index * slice;
        const mid = start + slice / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, start, start + slice);
        ctx.closePath();
        ctx.fillStyle = index % 2 ? '#2f4969' : '#122743';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#d4ad67';
        ctx.stroke();

        ctx.save();
        ctx.rotate(mid + Math.PI / 2);
        const tileY = -233;
        circle(0, tileY, 69, '#d8b574');
        circle(0, tileY, 64, '#142844');
        const image = images[index];
        if (image.naturalWidth) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(0, tileY, 64, 0, turn);
            ctx.clip();
            const scale = 128 / Math.min(image.naturalWidth, image.naturalHeight);
            const width = image.naturalWidth * scale;
            const height = image.naturalHeight * scale;
            ctx.drawImage(image, -width / 2, tileY - height / 2, width, height);
            ctx.restore();
        }

        ctx.fillStyle = '#fff5dd';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        prize.lines.forEach((line, lineIndex) => {
            ctx.font = 'bold 24px Arial';
            const y = -353 + (lineIndex - (prize.lines.length - 1) / 2) * 29;
            ctx.fillText(line, 0, y, 204);
        });
        ctx.restore();
    }
    ctx.restore();

    for (let index = 0; index < 42; index++) {
        const angle = index * turn / 42;
        const x = Math.cos(angle) * (radius + 16);
        const y = Math.sin(angle) * (radius + 16);
        const lit = (index + lampPhase) % 6 < 3;
        ctx.shadowColor = lit ? '#ffde79' : 'transparent';
        ctx.shadowBlur = lit ? 15 : 0;
        circle(x, y, lit ? 6 : 4, lit ? '#fff6c9' : '#b08443');
    }
    ctx.restore();
}

function showCompletedSpin() {
    spinButton.disabled = true;
    spinButton.setAttribute('aria-label', 'HAPAS – Đã quay');
}

function openResult(prize, justSpun) {
    const noPrize = prize.id === 'no-prize';
    const title = document.getElementById('result-title');
    const image = document.getElementById('result-image');
    const caption = document.getElementById('result-caption');
    title.textContent = noPrize ? prize.name : (justSpun ? 'Chúc mừng bạn!' : 'Phần thưởng của bạn');
    image.src = 'assets/' + prize.image;
    image.alt = prize.name;
    caption.textContent = noPrize ? 'Cảm ơn bạn đã tham gia cùng HAPAS!' : prize.name;
    resultHistoryButton.hidden = historyDialog.open;
    resultDialog.showModal();
}

function renderHistory() {
    historyList.replaceChildren();
    clearHistory.hidden = !completedSpin || completedSpin.historyHidden;
    if (clearHistory.hidden) {
        const empty = document.createElement('p');
        empty.textContent = 'Chưa có kết quả trong lịch sử.';
        historyList.append(empty);
        return;
    }

    const prize = prizes.find(item => item.id === completedSpin.prizeId);
    const entry = document.createElement('button');
    entry.className = 'history-entry';
    const image = document.createElement('img');
    image.src = 'assets/' + prize.image;
    image.alt = '';
    const detail = document.createElement('span');
    const name = document.createElement('strong');
    name.textContent = prize.name;
    const date = new Date(completedSpin.date);
    if (Number.isFinite(date.valueOf())) {
        const time = document.createElement('time');
        time.dateTime = date.toISOString();
        time.textContent = dateFormat.format(date);
        detail.append(name, time);
    } else {
        detail.append(name);
    }
    entry.append(image, detail);
    entry.addEventListener('click', () => openResult(prize, false));
    historyList.append(entry);
}

function openHistory() {
    renderHistory();
    if (!historyDialog.open) historyDialog.showModal();
}

openHistoryButton.addEventListener('click', openHistory);
resultHistoryButton.addEventListener('click', () => {
    resultDialog.close();
    openHistory();
});
clearHistory.addEventListener('click', () => {
    completedSpin.historyHidden = true;
    writeSpin();
    renderHistory();
    historyDialog.querySelector('.close').focus();
});
for (const dialog of [historyDialog, resultDialog]) {
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const outside = event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom;
        if (outside) dialog.close();
    });
}

let audioCtx;
function spinSound() {
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        void audioCtx.resume().catch(() => {});
        const ctx = audioCtx, now = ctx.currentTime, total = spinDuration / 1000;
        const master = ctx.createGain();
        master.gain.setValueAtTime(.72, now);
        master.connect(ctx.destination);

        // Nen leng keng rat nhe, tao cam giac lung linh nhung khong lan at tieng chuong.
        const shimmer = ctx.createOscillator(), shimmerGain = ctx.createGain();
        const shimmerFilter = ctx.createBiquadFilter();
        shimmer.type = 'sine'; shimmer.frequency.setValueAtTime(660, now);
        shimmer.frequency.exponentialRampToValueAtTime(330, now + total);
        shimmerFilter.type = 'lowpass'; shimmerFilter.frequency.value = 1250;
        shimmerGain.gain.setValueAtTime(.0001, now);
        shimmerGain.gain.linearRampToValueAtTime(.018, now + .25);
        shimmerGain.gain.exponentialRampToValueAtTime(.0001, now + total);
        shimmer.connect(shimmerFilter); shimmerFilter.connect(shimmerGain); shimmerGain.connect(master);
        shimmer.start(now); shimmer.stop(now + total);

        // Moi nhip cham la mot tieng chuong nho co hai hoa am, dam chat chuong pha le.
        function chime(at, strength, index) {
            const t = now + at;
            const notes = [1046.5, 1318.5, 1568, 1760, 1568, 1318.5, 1174.7, 1396.9];
            const f = notes[index % notes.length];
            [[1, .105, .34], [2.76, .026, .19], [4.08, .012, .13]].forEach(([ratio, level, decay]) => {
                const osc = ctx.createOscillator(), gain = ctx.createGain();
                osc.type = 'sine'; osc.frequency.setValueAtTime(f * ratio, t);
                osc.detune.setValueAtTime((index % 3 - 1) * 2, t);
                gain.gain.setValueAtTime(.0001, t);
                gain.gain.linearRampToValueAtTime(level * strength, t + .006);
                gain.gain.exponentialRampToValueAtTime(.0001, t + decay);
                osc.connect(gain); gain.connect(master); osc.start(t); osc.stop(t + decay + .015);
            });
            // Click nho, mem, giup moi tieng chuong van co cam giac khop cua banh xe.
            const click = ctx.createOscillator(), cg = ctx.createGain();
            click.type = 'triangle'; click.frequency.setValueAtTime(2100, t);
            click.frequency.exponentialRampToValueAtTime(1150, t + .025);
            cg.gain.setValueAtTime(.0001, t); cg.gain.linearRampToValueAtTime(.035 * strength, t + .002);
            cg.gain.exponentialRampToValueAtTime(.0001, t + .035);
            click.connect(cg); cg.connect(master); click.start(t); click.stop(t + .04);
        }

        // Nhip chuong nhanh dan dau vong, sau do gian ra theo toc do giam dan.
        let at = .04, index = 0;
        while (at < 5.78) {
            const progress = at / total;
            const strength = .82 - progress * .24;
            chime(at, strength, index++);
            at += .105 + Math.pow(progress, 2.15) * .48;
            if (index > 75) break;
        }
    } catch (e) {/* Trinh duyet khong ho tro audio thi vong quay van hoat dong binh thuong. */ }
}

spinButton.addEventListener('click', () => {
    if (spinning || completedSpin) return;
    const prize = prizes.find(item => item.id === outcomeId);
    spinning = true;
    spinButton.disabled = true;
    spinButton.setAttribute('aria-label', 'HAPAS – Đang quay');
    const initial = rotation;
    const target = stopAngle(prize.id);
    const animateLights = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    spinSound();
    const travel = 6 * turn + (target - initial + turn) % turn;
    const start = performance.now();

    function animate(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / spinDuration, 1);
        rotation = initial + travel * (1 - (1 - progress) ** 4);
        if (progress < 1) {
            drawWheel(animateLights ? Math.floor(elapsed / 105) : 0);
            requestAnimationFrame(animate);
            return;
        }

        rotation = target;
        drawWheel();
        spinning = false;
        completedSpin = { prizeId: prize.id, date: new Date().toISOString() };
        writeSpin();
        showCompletedSpin();
        openResult(prize, true);
    }

    requestAnimationFrame(animate);
});

drawWheel();
if (completedSpin) showCompletedSpin();

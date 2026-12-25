export function mountGame(town, stageEl, onProgress, onComplete) {
  const m = town.mission;
  if (m.type === 'tap') return mountTapGame(town, stageEl, onProgress, onComplete);
  if (m.type === 'quiz') return mountQuizGame(town, stageEl, onProgress, onComplete);
  if (m.type === 'hold') return mountHoldGame(town, stageEl, onProgress, onComplete);
  if (m.type === 'scratch') return mountScratchGame(town, stageEl, onProgress, onComplete);
  return () => {};
}

function mountTapGame(town, stageEl, onProgress, onComplete) {
  const target = town.mission.target || 10;
  let count = 0;
  const isCoffee = town.id === 'yun';
  const emoji = isCoffee ? '🍒' : '🏮';

  stageEl.innerHTML = `
    <div style="text-align:center;">
      <p style="margin:0 0 12px;font-weight:800;font-size:14px;">${town.mission.how}</p>
      <div id="tapGrid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:340px;margin:0 auto 12px;"></div>
      <p id="tapCount" style="margin:0;font-weight:900;color:${town.color};font-size:16px;">0 / ${target} ${town.mission.unit}</p>
    </div>
  `;

  const grid = stageEl.querySelector('#tapGrid');
  const countEl = stageEl.querySelector('#tapCount');

  for (let i = 0; i < target; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn secondary';
    btn.style.padding = '12px 0';
    btn.style.fontSize = '22px';
    btn.textContent = isCoffee ? '🌿' : '🏮';
    btn.style.opacity = '0.75';
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      btn.disabled = true;
      btn.textContent = isCoffee ? '☕' : '✨';
      btn.style.background = '#FFD23F';
      btn.style.opacity = '1';
      count++;
      countEl.textContent = `${count} / ${target} ${town.mission.unit}`;
      onProgress(count / target, `已完成 ${count} / ${target} ${town.mission.unit}`);
      if (count >= target) {
        setTimeout(() => onComplete(), 250);
      }
    });
    grid.appendChild(btn);
  }

  onProgress(0, `點擊開始（0 / ${target}）`);
  return () => {};
}

function mountQuizGame(town, stageEl, onProgress, onComplete) {
  const qs = town.mission.questions;
  let idx = 0;

  function renderQ() {
    const item = qs[idx];
    stageEl.innerHTML = `
      <div>
        <p style="margin:0 0 6px;font-size:12px;font-weight:900;color:${town.color};">第 ${idx + 1} / ${qs.length} 題</p>
        <p style="margin:0 0 12px;font-size:16px;font-weight:900;">${item.q}</p>
        <div id="qOpts" style="display:grid;gap:8px;"></div>
        <p id="qMsg" style="margin:10px 0 0;font-size:13px;font-weight:800;min-height:20px;"></p>
      </div>
    `;
    const opts = stageEl.querySelector('#qOpts');
    const msg = stageEl.querySelector('#qMsg');

    item.opts.forEach((opt, oIdx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bless-row';
      b.textContent = opt;
      b.addEventListener('click', () => {
        if (oIdx === item.ans) {
          b.classList.add('picked');
          idx++;
          onProgress(idx / qs.length, `答對 ${idx} / ${qs.length} 題`);
          if (idx >= qs.length) {
            msg.textContent = '全部答對！';
            setTimeout(() => onComplete(), 300);
          } else {
            msg.textContent = '答對了！前往下一題…';
            setTimeout(renderQ, 400);
          }
        } else {
          msg.textContent = '差一點點，再想一下！';
        }
      });
      opts.appendChild(b);
    });
  }

  onProgress(0, `回答 ${qs.length} 題挑戰`);
  renderQ();
  return () => {};
}

function mountHoldGame(town, stageEl, onProgress, onComplete) {
  let pct = 0;
  let timer = null;
  let done = false;

  stageEl.innerHTML = `
    <div style="text-align:center;">
      <p style="margin:0 0 12px;font-weight:800;font-size:14px;">${town.mission.how}</p>
      <div style="width:120px;height:120px;margin:0 auto 14px;border-radius:50%;border:4px solid #15100D;background:#FFF3D1;display:grid;place-items:center;font-size:30px;font-weight:900;" id="holdPct">0%</div>
      <button type="button" class="btn gold" id="holdBtn" style="user-select:none;touch-action:none;">按住日曬釀造</button>
    </div>
  `;

  const pctEl = stageEl.querySelector('#holdPct');
  const btn = stageEl.querySelector('#holdBtn');

  function step() {
    if (done) return;
    pct = Math.min(100, pct + 4);
    pctEl.textContent = `${pct}%`;
    onProgress(pct / 100, `黑豆熟成度 ${pct}%`);
    if (pct >= 100) {
      done = true;
      clearInterval(timer);
      onComplete();
    }
  }

  function startHold(e) {
    e.preventDefault();
    if (done || timer) return;
    timer = setInterval(step, 55);
  }

  function stopHold() {
    clearInterval(timer);
    timer = null;
  }

  btn.addEventListener('pointerdown', startHold);
  window.addEventListener('pointerup', stopHold);
  window.addEventListener('pointercancel', stopHold);
  onProgress(0, '長按按鈕開始釀造');

  return () => {
    clearInterval(timer);
    window.removeEventListener('pointerup', stopHold);
    window.removeEventListener('pointercancel', stopHold);
  };
}

function mountScratchGame(town, stageEl, onProgress, onComplete) {
  stageEl.innerHTML = `
    <div style="text-align:center;">
      <p style="margin:0 0 10px;font-weight:800;font-size:14px;">${town.mission.how}</p>
      <div style="position:relative;width:280px;height:140px;margin:0 auto;border:3px solid #15100D;border-radius:14px;overflow:hidden;background:#FFF7D6;display:grid;place-items:center;">
        <div style="padding:12px;font-weight:900;font-size:17px;color:#B64626;">
          🏮 北港媽祖保佑<br><small style="font-size:13px;color:#15100D;">平安順遂・萬事大吉</small>
        </div>
        <canvas id="scratchCv" width="280" height="140" style="position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;"></canvas>
      </div>
    </div>
  `;

  const cv = stageEl.querySelector('#scratchCv');
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(0, 0, 280, 140);
  ctx.fillStyle = '#15100D';
  ctx.font = '900 16px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✨ 用力刮開金箔 ✨', 140, 76);

  let drawing = false;
  let strokes = 0;
  let completed = false;

  function scratch(e) {
    if (!drawing || completed) return;
    const rect = cv.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 280;
    const y = ((e.clientY - rect.top) / rect.height) * 140;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    strokes++;
    const p = Math.min(1, strokes / 26);
    onProgress(p, `刮開進度 ${Math.round(p * 100)}%`);
    if (p >= 1 && !completed) {
      completed = true;
      setTimeout(() => onComplete(), 250);
    }
  }

  cv.addEventListener('pointerdown', (e) => {
    drawing = true;
    scratch(e);
  });
  cv.addEventListener('pointermove', scratch);
  window.addEventListener('pointerup', () => {
    drawing = false;
  });

  onProgress(0, '在卡片上滑動刮開');
  return () => {};
}

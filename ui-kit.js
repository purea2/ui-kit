/* ui-kit.js — ui-kit.css と組で使う、動きのある UI 部品。ほかの部品や道具は要らない（素の JavaScript）
   <script src="ui-kit.js"></script> で、window.UK に入る。使い方は README.md と index.html（見本）を見る */
(function () {
  'use strict';
  const UK = {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const restart = (el, ...cls) => { el.classList.remove(...cls); void el.offsetWidth; };
  UK.esc = esc;

  // ---- 01 押した所から波：.uk-press の付いた物を押すと、自動で波が出る ----
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('.uk-press'); if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, rip = document.createElement('span');
    rip.className = 'uk-rip';
    rip.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
    b.appendChild(rip); setTimeout(() => rip.remove(), 550);
  });

  // ---- 02 数字を変える：UK.bump(.uk-num の要素, 新しい数, 増減) 増えたら下から、減ったら上から ----
  UK.bump = (el, value, delta) => {
    if (!el) return;
    let n = el.querySelector('.uk-n'); if (!n) { n = document.createElement('span'); n.className = 'uk-n'; el.textContent = ''; el.appendChild(n); }
    if (value !== undefined) n.textContent = value;
    if (!delta) return;
    restart(el, 'uk-up', 'uk-down'); el.classList.add(delta < 0 ? 'uk-down' : 'uk-up');
  };

  // ---- 03 小さな札：UK.badge(親, '+3', 'plus' か 'minus')。空の文字で消える ----
  UK.badge = (parent, text, kind) => {
    let b = parent.querySelector(':scope > .uk-badge');
    if (!text) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('span'); parent.appendChild(b); }
    b.className = 'uk-badge' + (kind === 'minus' ? ' uk-m' : ''); b.textContent = text;
  };

  // ---- 04 スイッチ：.uk-switch を押すと aria-checked が入れ替わり、'uk-change' が飛ぶ（e.detail.checked） ----
  document.addEventListener('click', e => {
    const s = e.target.closest && e.target.closest('.uk-switch'); if (!s || s.disabled) return;
    const on = s.getAttribute('aria-checked') !== 'true';
    s.setAttribute('aria-checked', on);
    s.dispatchEvent(new CustomEvent('uk-change', { bubbles: true, detail: { checked: on } }));
  });

  // ---- 05 ボタンをくるくるにする：UK.busy(ボタン, true) → 終わったら UK.busy(ボタン, false) ----
  UK.busy = (btn, on) => {
    if (on) { if (btn.dataset.ukText === undefined) btn.dataset.ukText = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="uk-spin" aria-hidden="true"></span>'; btn.setAttribute('aria-busy', 'true'); }
    else { btn.disabled = false; if (btn.dataset.ukText !== undefined) btn.innerHTML = btn.dataset.ukText; delete btn.dataset.ukText; btn.removeAttribute('aria-busy'); }
  };

  // ---- 06 スケルトン：UK.skeleton(入れ物, 札の数) ----
  UK.skeleton = (box, n = 3) => {
    box.setAttribute('aria-busy', 'true');
    box.innerHTML = Array.from({ length: n }, (_, i) => '<div class="uk-skel"><i></i><i style="width:' + (70 - i * 6) + '%"></i><i style="width:' + (52 - i * 4) + '%"></i></div>').join('');
  };

  // ---- 07 ふわっと出る：UK.enter(親) で子が順に出る（最初の max 個だけ） ----
  UK.enter = (parent, { step = 40, max = 8 } = {}) => {
    [...parent.children].slice(0, max).forEach((c, i) => { c.classList.remove('uk-enter'); void c.offsetWidth; c.style.animationDelay = (i * step) + 'ms'; c.classList.add('uk-enter'); });
    parent.removeAttribute('aria-busy');
  };

  // ---- 08 知らせ：UK.toast('保存しました', { undo: () => {...}, error: false, ms: 6000 }) ----
  let toastEl = null, toastTimer = null, toastUndo = null;
  const MARK_OK = 'M8 13.5l3.2 3.2L18.5 9.5', MARK_ERR = 'M13 7.5v7M13 18.3v.2';
  function ensureToast() {
    if (toastEl) return toastEl;
    toastEl = document.createElement('div'); toastEl.className = 'uk-toast'; toastEl.setAttribute('role', 'status');
    toastEl.innerHTML = '<svg class="uk-ic" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11"/><path d="' + MARK_OK + '"/></svg><span class="uk-msg"></span><button type="button" class="uk-press">取り消し</button><i class="uk-bar"></i>';
    toastEl.querySelector('button').addEventListener('click', () => { const u = toastUndo; UK.hideToast(); if (u) u(); });
    document.body.appendChild(toastEl); return toastEl;
  }
  UK.toast = (text, opt = {}) => {
    const t = ensureToast(), ms = opt.ms || 6000;
    restart(t, 'uk-on', 'uk-timed', 'uk-err');
    t.querySelector('.uk-msg').textContent = text;
    t.querySelector('path').setAttribute('d', opt.error ? MARK_ERR : MARK_OK);
    toastUndo = opt.undo || null;
    const btn = t.querySelector('button'); btn.hidden = !toastUndo; if (opt.undoLabel) btn.textContent = opt.undoLabel;
    t.style.setProperty('--uk-t', ms + 'ms');
    t.classList.add('uk-on'); if (toastUndo) t.classList.add('uk-timed'); if (opt.error) t.classList.add('uk-err');
    clearTimeout(toastTimer); toastTimer = setTimeout(UK.hideToast, ms);
  };
  UK.hideToast = () => { clearTimeout(toastTimer); if (toastEl) toastEl.classList.remove('uk-on', 'uk-timed'); toastUndo = null; };

  // ---- 09 下からせり上がる画面：UK.sheet.open(.uk-sheet の要素) / UK.sheet.close(同じ要素)。外を押すと閉じる ----
  UK.sheet = {
    open(el) { UK.hideToast(); el.classList.add('uk-on'); el.setAttribute('aria-hidden', 'false'); if (!el.dataset.ukBound) { el.dataset.ukBound = 1; el.addEventListener('click', e => { if (e.target === el) UK.sheet.close(el); }); } },
    close(el) { el.classList.remove('uk-on'); el.setAttribute('aria-hidden', 'true'); el.dispatchEvent(new CustomEvent('uk-close')); }
  };

  // ---- 10 まとめて押して、手を止めたら確定を聞く：UK.batch({...}) ----
  // const b = UK.batch({
  //   idleMs: 2500,                                    手を止めてから聞くまでの時間
  //   label: key => '25A 半切り',                       札に出す名前
  //   from: key => 4,                                  今の数（「4 → 7」の左）
  //   onConfirm: async list => [{key, delta}, …] を送る。投げた例外は知らせに出る
  //   onCancel: list => …,                              取り消した時（画面の数を戻す）
  // });
  // b.add(key, +1)  押した時。戻り値はその品目のまだ確定していない合計
  // b.get(key)      まだ確定していない数（0 なら無し）
  UK.batch = (opt) => {
    const o = Object.assign({ idleMs: 2500, max: 50, label: k => k, from: () => null, title: n => n > 1 ? n + ' 件の変更を確定しますか？' : 'この変更を確定しますか？', okText: '確定する', cancelText: '取り消す' }, opt);
    const pending = new Map(); let timer = null, sending = false;
    const el = document.createElement('div'); el.className = 'uk-confirm'; el.setAttribute('role', 'alertdialog');
    el.innerHTML = '<div class="uk-title"></div><div class="uk-list"></div><div class="uk-acts"><button type="button" class="uk-press uk-cancel"></button><button type="button" class="uk-press uk-ok"></button></div>';
    document.body.appendChild(el);
    const okBtn = el.querySelector('.uk-ok'), cancelBtn = el.querySelector('.uk-cancel');
    okBtn.textContent = o.okText; cancelBtn.textContent = o.cancelText;
    const signed = d => (d > 0 ? '＋' : '−') + Math.abs(d);
    const hide = () => el.classList.remove('uk-on');
    function show() {
      if (!pending.size) return;
      const list = [...pending];
      el.querySelector('.uk-title').textContent = o.title(list.length);
      el.querySelector('.uk-list').innerHTML = list.slice(0, 4).map(([k, d]) => {
        const f = o.from(k);
        return '<div><span class="uk-w">' + esc(o.label(k)) + '</span><span class="uk-v">' + (f == null ? '' : esc(f) + ' → <b>' + esc(f + d) + '</b>') + '<span class="' + (d > 0 ? 'uk-p' : 'uk-m') + '">（' + signed(d) + '）</span></span></div>';
      }).join('') + (list.length > 4 ? '<div class="uk-more">ほか ' + (list.length - 4) + ' 件</div>' : '');
      el.classList.add('uk-on');
      if (navigator.vibrate) navigator.vibrate(15);
    }
    cancelBtn.addEventListener('click', () => {
      if (sending) return;
      const list = [...pending].map(([key, delta]) => ({ key, delta }));
      pending.clear(); clearTimeout(timer); hide();
      if (o.onCancel) o.onCancel(list);
    });
    okBtn.addEventListener('click', async () => {
      if (sending || !pending.size) return;
      const list = [...pending].map(([key, delta]) => ({ key, delta }));
      sending = true; UK.busy(okBtn, true); cancelBtn.disabled = true;
      // onConfirm の中で描き直した時に「まだ確定していない数」が残らないよう、先に空にする。失敗したら戻す
      pending.clear();
      try { await o.onConfirm(list); hide(); }
      catch (err) { list.forEach(v => pending.set(v.key, v.delta)); UK.toast(String(err && err.message || err), { error: true }); }
      finally { sending = false; UK.busy(okBtn, false); cancelBtn.disabled = false; }
    });
    return {
      add(key, d) {
        if (sending) return this.get(key);
        const p = (pending.get(key) || 0) + d;
        if (Math.abs(p) > o.max) return this.get(key);
        if (p === 0) pending.delete(key); else pending.set(key, p);
        UK.hideToast(); hide(); clearTimeout(timer);
        if (pending.size) timer = setTimeout(show, o.idleMs);
        if (navigator.vibrate) navigator.vibrate(10);
        return p;
      },
      get: key => pending.get(key) || 0,
      size: () => pending.size,
      isSending: () => sending,
      clear() { pending.clear(); clearTimeout(timer); hide(); }
    };
  };

  // ---- 11 指でつかんで並べ替え：UK.sortable(入れ物, { onMove(from, to) }) 行は .uk-sort-row ----
  // つかんで上下にスライド。端に来ると入れ物が自動で流れる。矢印キー（↑↓）でも動かせる。並びの変更は onMove で受けて描き直す
  UK.sortable = (list, { onMove, scroller } = {}) => {
    let drag = null;
    const box = () => scroller || list.closest('.uk-panel') || document.scrollingElement;
    function move() {
      const d = drag, sc = box(), dy = d.y - d.startY + (sc.scrollTop - d.scroll0);
      d.row.style.transform = 'translateY(' + dy + 'px)';
      d.to = Math.max(0, Math.min(d.rows.length - 1, Math.round((d.tops[d.i] + dy - d.tops[0]) / d.step)));
      d.rows.forEach((r, k) => {
        if (r === d.row) return;
        const off = (d.i < d.to && k > d.i && k <= d.to) ? -d.step : (d.to < d.i && k >= d.to && k < d.i) ? d.step : 0;
        r.style.transform = off ? 'translateY(' + off + 'px)' : '';
      });
    }
    function tick() {
      if (!drag) return;
      const sc = box(), pr = sc === document.scrollingElement ? { top: 0, bottom: innerHeight } : sc.getBoundingClientRect(), edge = 56;
      let v = 0;
      if (drag.y < pr.top + edge) v = -Math.ceil((pr.top + edge - drag.y) / 6);
      else if (drag.y > pr.bottom - edge) v = Math.ceil((drag.y - (pr.bottom - edge)) / 6);
      if (v) { const before = sc.scrollTop; sc.scrollTop += v; if (sc.scrollTop !== before) move(); }
      requestAnimationFrame(tick);
    }
    list.addEventListener('pointerdown', e => {
      const row = e.target.closest('.uk-sort-row'); if (!row || drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      const rows = [...list.querySelectorAll('.uk-sort-row')], tops = rows.map(r => r.offsetTop);
      drag = { row, rows, tops, i: rows.indexOf(row), to: rows.indexOf(row), startY: e.clientY, y: e.clientY, id: e.pointerId,
               step: rows.length > 1 ? (tops[tops.length - 1] - tops[0]) / (rows.length - 1) : 1, scroll0: box().scrollTop };
      try { row.setPointerCapture(e.pointerId); } catch (_) {}
      row.classList.add('uk-drag'); rows.forEach(r => { if (r !== row) r.classList.add('uk-shift'); });
      if (navigator.vibrate) navigator.vibrate(8);
      requestAnimationFrame(tick);
    });
    list.addEventListener('pointermove', e => { if (drag && e.pointerId === drag.id) { drag.y = e.clientY; move(); } });
    const end = ok => e => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      d.rows.forEach(r => { r.style.transform = ''; r.classList.remove('uk-drag', 'uk-shift'); });
      if (ok && d.to !== d.i && onMove) onMove(d.i, d.to);
    };
    list.addEventListener('pointerup', end(true));
    list.addEventListener('pointercancel', end(false));
    list.addEventListener('keydown', e => {
      const row = e.target.closest('.uk-sort-row'); if (!row || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
      e.preventDefault();
      const rows = [...list.querySelectorAll('.uk-sort-row')], i = rows.indexOf(row), j = i + (e.key === 'ArrowUp' ? -1 : 1);
      if (j >= 0 && j < rows.length && onMove) { onMove(i, j); const r = list.querySelectorAll('.uk-sort-row')[j]; if (r) r.focus(); }
    });
  };

  window.UK = UK;
})();

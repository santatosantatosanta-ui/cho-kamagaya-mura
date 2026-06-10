/**
 * キーボード（PC）とタッチ（スマホ）の両対応入力。
 * - マルチタッチ対応：移動しながらジャンプ・攻撃が可能
 * - jumpPressed / attackPressed は「押した瞬間」を検出（キー・タッチ共通）
 */
export class Input {
  constructor() {
    this._keys      = {};
    this._prevKeys  = {};
    this._touch     = { left:false, right:false, down:false, jump:false, attack:false };
    this._prevTouch = { left:false, right:false, down:false, jump:false, attack:false };
    this._pauseReq  = false;   // ポーズボタンが押されたフラグ

    // ── キーボード ───────────────────────────────
    window.addEventListener('keydown', e => {
      this._keys[e.code] = true;
      if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))
        e.preventDefault();
    });
    window.addEventListener('keyup', e => { this._keys[e.code] = false; });

    // ── タッチ／マウス ───────────────────────────
    this._bind('btn-left',   'left');
    this._bind('btn-right',  'right');
    this._bind('btn-down',   'down');
    this._bind('btn-jump',   'jump');
    this._bind('btn-attack', 'attack');

    const pauseBtn = document.getElementById('btn-pause');
    if (pauseBtn) {
      const fire = e => { e.preventDefault(); this._pauseReq = true; };
      pauseBtn.addEventListener('touchstart', fire, { passive:false });
      pauseBtn.addEventListener('mousedown',  fire);
    }

    // ミュートボタン（M キー / タッチ）
    this._muteReq = false;
    window.addEventListener('keydown', e => {
      if (e.code === 'KeyM') this._muteReq = true;
    });
    const muteBtn = document.getElementById('btn-mute');
    if (muteBtn) {
      const fire = e => { e.preventDefault(); this._muteReq = true; };
      muteBtn.addEventListener('touchstart', fire, { passive:false });
      muteBtn.addEventListener('mousedown',  fire);
    }
  }

  _bind(id, key) {
    const el = document.getElementById(id);
    if (!el) return;
    const on  = e => { e.preventDefault(); this._touch[key] = true;  };
    const off = e => { e.preventDefault(); this._touch[key] = false; };
    el.addEventListener('touchstart',  on,  { passive:false });
    el.addEventListener('touchend',    off, { passive:false });
    el.addEventListener('touchcancel', off, { passive:false });
    el.addEventListener('mousedown',   on);
    el.addEventListener('mouseup',     off);
    el.addEventListener('mouseleave',  off);
  }

  /** フレーム終端で呼ぶ：前フレーム状態を保存 */
  update() {
    this._prevKeys  = { ...this._keys };
    this._prevTouch = { ...this._touch };
  }

  _isDown(c)  { return !!this._keys[c]; }
  _just(c)    { return this._isDown(c) && !this._prevKeys[c]; }
  _touchJust(k) { return this._touch[k] && !this._prevTouch[k]; }

  // ── 押しっぱなし判定（移動など） ───────────────
  get left()   { return this._isDown('ArrowLeft')  || this._isDown('KeyA') || this._touch.left;  }
  get right()  { return this._isDown('ArrowRight') || this._isDown('KeyD') || this._touch.right; }
  get down()   { return this._isDown('ArrowDown')  || this._isDown('KeyS') || this._touch.down;  }
  get jump()   { return this._isDown('Space') || this._isDown('ArrowUp') || this._isDown('KeyW') || this._touch.jump; }
  get attack() { return this._isDown('KeyJ')  || this._isDown('KeyZ')    || this._isDown('KeyX') || this._touch.attack; }

  // ── 押した瞬間判定（ジャンプ・攻撃・決定） ──────
  get jumpPressed() {
    return this._just('Space') || this._just('ArrowUp') || this._just('KeyW') || this._touchJust('jump');
  }
  get attackPressed() {
    return this._just('KeyJ') || this._just('KeyZ') || this._just('KeyX') || this._touchJust('attack');
  }
  get pausePressed() {
    if (this._pauseReq) { this._pauseReq = false; return true; }
    return this._just('KeyP') || this._just('Escape');
  }
  get confirmPressed() {
    return this._just('Space') || this._just('Enter') || this._just('KeyZ') || this._just('KeyJ')
        || this._touchJust('jump') || this._touchJust('attack');
  }
  get mutePressed() {
    if (this._muteReq) { this._muteReq = false; return true; }
    return false;
  }
}

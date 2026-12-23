// 말 바꾸기(한국어, 영어), 작업 표시줄 위의 강아지, 이메일 신청, 하루 쪽의 놀거리
'use strict';
{
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], C = window.SITE || {};
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover: none)').matches;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };

  // ---------- 말 ----------
  const asked = new URLSearchParams(location.search).get('lang');
  let L = ['ko', 'en'].includes(asked) ? asked : store.get('lang') || (/^ko/i.test(navigator.language) ? 'ko' : 'en');
  const heard = [], t = (ko, en) => (L === 'en' ? en : ko);
  function speak() {
    document.documentElement.lang = L;
    for (const e of $$('[data-en]')) { if (e.dataset.ko == null) e.dataset.ko = e.innerHTML; e.innerHTML = L === 'en' ? e.dataset.en : e.dataset.ko; }      // 이 파일들에 적힌 글만 넣는다
    for (const e of $$('[data-en-label]')) { if (e.dataset.koLabel == null) e.dataset.koLabel = e.getAttribute('aria-label') || e.alt || e.placeholder || ''; const v = L === 'en' ? e.dataset.enLabel : e.dataset.koLabel; if (e.tagName === 'IMG') e.alt = v; else if (e.placeholder) { e.placeholder = v; } else e.setAttribute('aria-label', v); }
    $('.lang').textContent = L === 'en' ? 'KO' : 'EN'; $('.lang').setAttribute('aria-label', L === 'en' ? '한국어로 보기' : 'View in English'); heard.forEach((f) => f()); tick();
  }
  $('.lang').onclick = () => { L = L === 'en' ? 'ko' : 'en'; store.set('lang', L); speak(); };

  // ---------- 시계: 하루 쪽에서는 지금 보고 있는 시간을 가리킨다 ----------
  const hours = $$('[data-clock]'); let nowAt = null;
  function tick() { const d = new Date(), [h, m] = nowAt || [d.getHours(), d.getMinutes()], k = h % 12 || 12, mm = String(m).padStart(2, '0'); $('.bar time').textContent = L === 'en' ? `${k}:${mm} ${h < 12 ? 'AM' : 'PM'}` : `${h < 12 ? '오전' : '오후'} ${k}:${mm}`; }
  setInterval(tick, 10000);
  function whichHour() { const y = innerHeight * .55; let c = null; for (const e of hours) if (e.getBoundingClientRect().top < y) c = e; const v = c ? c.dataset.clock.split(':').map(Number) : null; if (String(v) !== String(nowAt)) { nowAt = v; tick(); } }
  if (hours.length) { addEventListener('scroll', whichHour, { passive: true }); whichHour(); }

  // ---------- 그림 판 ----------
  const SH = { walk: [245, 203, 32, 8, 118, 197], sit: [143, 203, 32, 8, 67, 197], nap: [216, 129, 36, 6, 77, 116], play: [210, 178, 16, 8, 97, 172], jump: [256, 190, 1, 1, 133, 204] }, pics = {};
  const pic = (n) => pics[n] || (pics[n] = Object.assign(new Image(), { src: `img/dog/${n}.webp?v=2` })), ok = (i) => i.complete && i.naturalWidth;
  const cell = (x, n, f, X, Y, w, h) => { const [cw, ch, , cols] = SH[n]; x.drawImage(pic(n), f % cols * cw, (f / cols | 0) * ch, cw, ch, X, Y, w, h); };
  const mouse = { x: innerWidth * .4, y: innerHeight * .5, moved: 0 };
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.moved = performance.now(); }, { passive: true });

  // ---------- 첫 화면의 큰 강아지: 배경이 투명한 영상. 재생이 안 되는 기기(저전력 모드 등)에서는 사진이 그대로 보인다 ----------
  const big = $('#hero'); let hooray = () => { };
  function mixer(c) {      // 위쪽 절반의 색에 아래쪽 절반의 투명도를 입혀 그린다
    const g = c.getContext('webgl', { premultipliedAlpha: true, antialias: false, depth: false }); if (!g) return null; const P = g.createProgram();
    for (const [k, s] of [[g.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'], [g.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){float y=clamp(v.y,.002,.998)*.5;vec3 c=texture2D(t,vec2(v.x,y)).rgb;float a=clamp((texture2D(t,vec2(v.x,y+.5)).g-.05)/.9,0.,1.);gl_FragColor=vec4(c*a,a);}']]) { const q = g.createShader(k); g.shaderSource(q, s); g.compileShader(q); g.attachShader(P, q); }
    g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return null; g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(P, 'p'), 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
    return (v) => { if (g.isContextLost()) return false; g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v); g.drawArrays(g.TRIANGLES, 0, 3); return true; };
  }
  const paint = big && !calm && mixer($('canvas', big));
  if (paint) {
    const [idle, joy] = $$('video', big), play = (v) => { const p = v.play(); if (p) p.catch(() => { }); }; let seen = true, cur = idle;
    idle.muted = joy.muted = true; const draw = () => { if (cur.readyState > 1 && !cur.paused) big.classList.toggle('on', paint(cur)); requestAnimationFrame(draw); }; requestAnimationFrame(draw);      // 영상의 새 장면 신호는 가끔 빠져서, 화면이 바뀔 때마다 그린다
    const wake = () => { if (seen && !document.hidden && cur.paused) play(cur); }; play(idle);
    for (const n of ['pointerdown', 'touchend', 'keydown']) addEventListener(n, wake, { passive: true }); document.addEventListener('visibilitychange', wake);
    new IntersectionObserver((q) => { seen = q[q.length - 1].isIntersecting; if (seen) wake(); else cur.pause(); }).observe(big);
    for (const f of $$('.hero form')) f.addEventListener('focusin', () => { if (joy.preload === 'none') { joy.preload = 'auto'; joy.load(); } }, { once: true });
    joy.addEventListener('playing', () => { cur = joy; idle.pause(); }); joy.addEventListener('ended', () => { idle.currentTime = 0; cur = idle; play(idle); });
    hooray = () => play(joy);
  }
  // ---------- 작업 표시줄 위의 작은 강아지 ----------
  const pet = $('#pet'), hit = $('#petHit'), P = { x: -80, dir: 1, st: 'walk', t: 0, idle: 0, jump: 0 };
  {
    const x = pet.getContext('2d'), size = () => (innerWidth <= 860 ? 80 : 100), walkable = () => [size() * .6, innerWidth - size() * .6]; let was = '', sy = scrollY;
    pet.width = 340; pet.height = 260; for (const n of ['walk', 'sit', 'nap', 'play', 'jump']) pic(n);
    hit.onclick = () => { P.jump = 1; P.idle = 0; };
    const goal = () => { const [l, r] = walkable(); if (touch || !mouse.moved) { const m = document.documentElement.scrollHeight - innerHeight; return l + (r - l) * (m > 0 ? Math.min(1, scrollY / m) * .8 + .1 : .5); } return Math.max(l, Math.min(r, mouse.x)); };
    pet.see = (dt) => {
      const hide = !!big && big.getBoundingClientRect().bottom > innerHeight * .45; if (pet.hidden !== hide) { pet.hidden = hit.hidden = hide; if (!hide) { P.x = -60; P.idle = 0; } } if (hide) return;
      const h = size(), v = h * 1.9, g = goal(), d = g - P.x, far = Math.abs(d); if (Math.abs(scrollY - sy) > 2) { sy = scrollY; P.idle = 0; }
      if (P.jump) { P.jump -= dt * 1.7; if (P.jump <= 0) { P.jump = 0; P.st = 'play'; P.idle = 0; P.t = 0; } }
      else if (P.st === 'walk' ? far > 6 : far > h * .9) { P.st = 'walk'; P.dir = d > 0 ? 1 : -1; P.idle = 0; P.x += Math.sign(d) * Math.min(far, v * dt); } else { P.idle += dt; P.st = nowAt && nowAt[0] === 1 || P.idle > 14 ? 'nap' : P.st === 'play' && P.idle < 2.4 ? 'play' : 'sit'; }
      if (calm) { P.x = Math.max(walkable()[0], Math.min(walkable()[1], g)); if (P.st === 'walk') P.st = 'sit'; }
      P.t += dt; const n = P.jump ? 'jump' : P.st, [cw, ch, N, , ax, ay] = SH[n], f = calm ? 0 : Math.floor(P.t * ({ walk: 38, sit: 48, nap: 12, play: 48 }[n] || 1)) % N, up = P.jump ? Math.sin(P.jump * Math.PI) * 62 : 0, key = n + f + P.dir + up; if (!ok(pic(n))) return;
      const w = pet.clientWidth || 170; pet.style.transform = `translateX(${(P.x - w / 2).toFixed(1)}px)`; hit.style.transform = `translateX(${(P.x - hit.clientWidth / 2).toFixed(1)}px)`; if (key === was) return; was = key;
      const k = P.jump ? .9 : 1; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 340, 260); x.translate(170, 252 - up); x.scale(P.dir * k, k); cell(x, n, f, -ax, -ay, cw, ch);
    };
  }
  let then = performance.now(); const beat = (now) => { const dt = Math.min(.05, (now - then) / 1000); then = now; pet.see(dt); requestAnimationFrame(beat); }; requestAnimationFrame(beat);

  // ---------- 신청 ----------
  const here = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), cheer = () => { hooray(); P.jump = 1; };
  for (const f of $$('form')) {
    const note = $('.note', f), mail = $('[type=email]', f), yes = $('[type=checkbox]', f), go = $('.field button', f), say = (a, b) => { note.textContent = t(a, b); };
    f.noValidate = true; f.addEventListener('input', () => { note.textContent = ''; mail.removeAttribute('aria-invalid'); });
    f.onsubmit = async (e) => {
      e.preventDefault(); const v = mail.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { say('이메일 주소를 다시 확인해 주세요. 예: name@mail.com', 'Check the email address, like name@mail.com'); mail.setAttribute('aria-invalid', 'true'); mail.focus(); return; }
      if (!yes.checked) { say('메일 받기에 동의하면 신청할 수 있어요', 'Tick the box so we can email you'); yes.focus(); return; }
      if (!C.MAILBOX && !here) { say('아직 신청을 받기 전이에요. 곧 열게요.', 'Sign-ups are not open yet. Check back soon.'); return; }
      go.disabled = true; say('보내는 중', 'Sending');
      try {
        if (C.MAILBOX) { const r = await fetch(C.MAILBOX, { method: 'POST', body: new URLSearchParams({ email: v, lang: L, agree: 'yes', web: $('.trap', f).value }) }), j = await r.json(); if (!j.ok) throw new Error(j.why || 'no'); }
        const d = document.createElement('div'); d.className = 'done'; d.setAttribute('role', 'status'); const s = document.createElement('small'), said = () => { d.firstChild.data = t('신청됐어요. 나오는 날 메일로 알려 드릴게요.', "You're on the list. We'll email you when he's ready."); s.textContent = C.MAILBOX ? t('메일은 출시 소식에만 써요.', 'We only write about the launch.') : t('미리보기 화면이라 실제로 저장되지는 않았어요.', 'This is a preview, so nothing was saved.'); };
        d.append('', s); said(); heard.push(said); f.replaceWith(d); cheer();
      } catch (err) { go.disabled = false; say('신청이 저장되지 않았어요. 잠시 뒤에 다시 눌러 주세요.', "That didn't save. Try again in a moment."); }
    };
  }

  // ---------- 하루 쪽 ----------
  const swap = async (img, src) => { img.dataset.want = src; const i = new Image(); i.src = src; try { await i.decode(); } catch (e) { return; } if (img.dataset.want === src) img.src = src; };
  function choices(box, list, pick) {      // 고르는 단추들
    if (!box) return; const B = list.map((q, i) => { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => { B.forEach((z) => z.setAttribute('aria-pressed', z === b)); pick(i, true); }; b.setAttribute('aria-pressed', i === 0); box.append(b); return b; });
    heard.push(() => B.forEach((b, i) => { const s = t(list[i][0], list[i][1]); b.textContent = s; }));
  }
  const GAME = [['hurdle', '허들 넘기', 'Hurdles', '달리다가 폴짝. 공중에 뜬 뼈다귀는 덤이에요.', 'Run, hop, grab the floating bones.'], ['whack', '두더지 잡기', 'Mole tap', '뿅망치로 톡. 화분을 치면 점수가 깎여요.', 'Bop the moles. Mind the flower pots.'], ['catch', '간식 받기', 'Snack catch', '초콜릿, 포도, 양파는 강아지에게 위험해요. 피하세요.', 'Dodge the chocolate, grapes and onions. They are bad for dogs.'], ['disc', '원반 던지기', 'Frisbee', '원이 딱 겹칠 때 누르면 뛰어올라 물어요.', 'Tap as the rings meet and he leaps for it.'], ['cups', '컵 속 간식 찾기', 'Three cups', '간식이 든 컵을 끝까지 쳐다보세요. 점점 빨라져요.', 'Keep your eye on the snack. It speeds up.'], ['beat', '리듬 재주', 'Beat tricks', '박자에 맞춰 손, 인사, 만세.', 'Paw, bow and hooray, on the beat.'], ['pairs', '친구 짝 맞추기', 'Puppy pairs', '뒤집은 카드에서 같은 강아지를 찾아요.', 'Flip two cards, match the puppies.'], ['bounce', '풍선 트램펄린', 'Balloon bounce', '통통 뛰며 풍선을 팡. 먹구름은 피하세요.', 'Bounce up and pop balloons. Avoid the storm cloud.'], ['tug', '줄다리기', 'Tug of war', '초록 칸에서 누르면 영차. 가운데일수록 세요.', 'Hit the green zone and pull.'], ['find', '우리 아이 찾기', 'Spot your pup', '닮은 강아지들 사이에서 우리 아이를 찾아요.', 'Find yours in a crowd of lookalikes.'], ['hoop', '훌라후프 점프', 'Hoop jump', '시간제한이 없어요. 걸릴 때까지 달리고 점점 빨라져요.', 'No timer on this one. Run until you trip. It keeps getting faster.']];
  if ($('#games')) {
    const im = $('#gameImg'), tell = $('#gameTell'); let g = 0; const said = () => { tell.textContent = t(GAME[g][3], GAME[g][4]); im.alt = t(GAME[g][1] + ' 게임 화면', GAME[g][2] + ' game screen'); };
    choices($('#games'), GAME.map((q) => [q[1], q[2]]), (i) => { g = i; swap(im, `img/game/${GAME[i][0]}.webp?v=2`); said(); }); heard.push(said);
  }
  const TR = [['sit', '앉아!', 'Sit!', '앉기', 'sit'], ['paw', '손!', 'Paw!', '손 주기', 'paw'], ['lie', '엎드려!', 'Down!', '엎드리기', 'down'], ['bark', '짖어!', 'Speak!', '짖기', 'speak'], ['tilt', '갸우뚱!', 'Tilt!', '갸우뚱', 'tilt'], ['bow', '인사!', 'Bow!', '인사', 'bow'], ['beg', '일어서!', 'Stand!', '두 발 서기', 'stand'], ['back', '뒤돌아!', 'Turn!', '뒤돌기', 'turn'], ['bang', '빵야!', 'Bang!', '쓰러지기', 'bang']];
  if ($('#tricks')) {
    const im = $('#trickImg'), tell = $('#trickTell'), src = (i) => `img/dog/t_${TR[i][0]}.webp`; let timer, n = 0, msg = ['"앉아!" 했는데 이러고 있어요. 다시 말해 보세요.', 'You said sit. This is not sit. Try again.']; const said = () => { tell.textContent = t(...msg); }, set = (...m) => { msg = m; said(); };
    choices($('#tricks'), TR.map((q) => [q[1], q[2]]), (i) => {
      clearTimeout(timer); n++; if (n % 3 === 2) { const w = i === 5 ? 1 : 5; swap(im, src(w)); set(`그건 ${TR[w][3]}인데요. 한 번 더 말해 볼게요.`, `That was "${TR[w][4]}". Let's ask again.`); timer = setTimeout(() => { swap(im, src(i)); set('이번엔 맞았어요. 바로 칭찬해 주세요.', 'There it is. Praise him right away.'); }, 1700); } else { swap(im, src(i)); set(...[['한 번에 했어요. 천재일지도 몰라요.', 'First try. Possibly a genius.'], ['잘했어요. 바로 칭찬하면 더 빨리 배워요.', 'Good. Quick praise helps him learn faster.'], ['간식을 봐서 그런지 빨랐어요.', 'Fast. He may have seen the treat.']][n % 3]); }
    }); $$('#tricks button').forEach((b) => b.setAttribute('aria-pressed', false)); heard.push(said);
  }
  if ($('#cares')) {
    const im = $('#careImg'), tell = $('#careTell'); let msg = ['밥그릇 자리에 앉아서 이러고 있어요.', 'He has been sitting like this for a while.']; const said = () => { tell.textContent = t(...msg); };
    const DO = [['밥 주기', 'Feed him', 'c_meal', '코부터 박았어요. 밥은 언제나 공짜예요.', 'Nose first. Meals are always free.'], ['놀아 주기', 'Play', 'c_play', '공 하나면 됩니다. 던지는 건 제 일이고요.', 'One ball will do. Throwing it is your job.'], ['재우기', 'Put him to bed', 'c_nap', '눕자마자 잠들었어요. 부럽네요.', 'Out the second he lay down. Must be nice.']];
    choices($('#cares'), DO, (i) => { swap(im, `img/dog/${DO[i][2]}.webp`); msg = [DO[i][3], DO[i][4]]; said(); }); $$('#cares button').forEach((b) => b.setAttribute('aria-pressed', false)); heard.push(said);
  }
  if ($('#looks')) {
    const im = $('#lookImg'); choices($('#looks'), [['세일러복', 'Sailor dress'], ['색동 한복', 'Rainbow hanbok'], ['산타', 'Santa'], ['공주 드레스', 'Princess dress'], ['꽃무늬 원피스', 'Flower dress'], ['꿀벌', 'Bumblebee'], ['노란 우비', 'Yellow raincoat'], ['우주복', 'Space suit'], ['그냥 맨몸', 'Nothing at all']], (i) => swap(im, `img/dog/pug_${i === 8 ? 0 : i + 1}.webp`));
  }
  if ($('#winGo')) {
    const s = $('.nine .stage'), tell = $('#winTell'), b = $('#winGo'); let on = false; const said = () => { b.textContent = on ? t('창을 제자리에 놓기', 'Put the window back') : t('창을 옮겨 보기', 'Move the window'); tell.textContent = on ? t('앉아 있던 애가 떨어졌어요. 삐진 건 아니에요.', 'He was sitting there. He is fine.') : ''; };
    b.onclick = () => { on = !on; s.classList.toggle('moved', on); said(); }; $('.win').onclick = () => b.click(); heard.push(said);
  }
  for (const e of $$('[data-insta]')) { if (C.INSTAGRAM) e.href = C.INSTAGRAM; else e.remove(); }
  for (const e of $$('[data-contact]')) { if (C.CONTACT) { const a = document.createElement('a'); a.href = 'mailto:' + C.CONTACT; a.textContent = C.CONTACT; e.replaceChildren(a); } }
  speak();
}

// 세 쪽을 만든다: node tools/make.js  →  index.html, day.html, privacy.html. 글은 여기서 고친다
'use strict';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..');
const e = (tag, ko, en, at = '') => `<${tag}${at ? ' ' + at : ''} data-en="${en.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">${ko}</${tag}>`;
const img = (src, w, h, ko, en, at = '') => `<img src="img/${src}.webp" width="${w}" height="${h}" alt="${ko}" data-en-label="${en}"${at ? ' ' + at : ''}>`;
const P = 'M15.5 50V134.5M84.5 50A34.5 34.5 0 1 1 15.5 50A34.5 34.5 0 1 1 84.5 50', U = 'M15.5 15.5V50A34.5 34.5 0 0 0 84.5 50V15.5', Y = 'M15.5 15.5V50A34.5 34.5 0 0 0 84.5 50M84.5 15.5V100A34.5 34.5 0 0 1 25.16 123.943', D = 'M84.5 50V-34.5M84.5 50A34.5 34.5 0 1 1 15.5 50A34.5 34.5 0 1 1 84.5 50';
const row = (L, y) => L.map((d, i) => `<path transform="translate(${i * 109} ${y})" d="${d}"/>`).join('');
const LOGO = `<svg class="logo" viewBox="0 0 536 316" fill="none" stroke-width="31" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="puppy duppy">${row([P, U, P, P, Y], 0)}${row([D, U, P, P, Y], 166)}</svg>`;
const PAW = '<g fill="#fff"><ellipse cx="50" cy="64" rx="19" ry="16"/><ellipse cx="23" cy="47" rx="8.5" ry="11"/><ellipse cx="40" cy="30" rx="8.5" ry="11"/><ellipse cx="60" cy="30" rx="8.5" ry="11"/><ellipse cx="77" cy="47" rx="8.5" ry="11"/></g>';

let n = 0;
const form = () => { n++; return `<form method="post" action="#">
      <div class="field"><input id="mail${n}" type="email" name="email" autocomplete="email" inputmode="email" maxlength="200" placeholder="이메일 주소" aria-label="이메일 주소" data-en-label="Your email">${e('button', '알림 신청', 'Notify me', 'type="submit"')}</div>
      <input class="trap" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="agree"><input type="checkbox" id="ok${n}">${e('span', '만 14세 이상이고, 출시 소식 메일을 받는 데 동의해요. <a href="privacy.html">이메일을 어떻게 쓰나요</a>', 'I am 14 or older and want the launch email. <a href="privacy.html">How we use your email</a>')}</label>
      <p class="note" role="status"></p>
    </form>`; };

const HOME = 'https://puppyduppy.github.io/';      // 공개 주소. 주소를 바꾸면 여기만 고친다
const ver = (n) => require('crypto').createHash('md5').update(fs.readFileSync(path.join(OUT, n))).digest('hex').slice(0, 8);      // 고치면 바로 새 파일을 받게 한다
const page = (file, cur, title, en, desc, body, cls = '') => {
  const nav = [['index.html', '홈', 'Home', 'var(--red)', ''], ['day.html', '퍼피두피의 하루', 'A day with him', 'var(--butter)', ''], [file === 'index.html' ? '#join' : 'index.html#join', '알림 신청', 'Notify me', 'var(--mint)', 'hide']];
  fs.writeFileSync(path.join(OUT, file), `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title data-en="${en}">${title}</title>
<meta name="description" content="${desc}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:url" content="${HOME}${file === 'index.html' ? '' : file}"><meta property="og:image" content="${HOME}img/og.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#d8392f">
<link rel="icon" href="img/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@500;700;900&display=swap">
<link rel="stylesheet" href="style.css?v=${ver('style.css')}">
<script>if(matchMedia('(pointer: coarse), (hover: none)').matches){let w=0;const s=()=>document.documentElement.style.setProperty('--sh',innerHeight+'px'),f=()=>{if(innerWidth!==w){w=innerWidth;s();setTimeout(s,350)}};f();addEventListener('resize',f)}</script>
</head>
<body${cls ? ` class="${cls}"` : ''}>
${body}
<canvas id="pet" aria-hidden="true"></canvas><button id="petHit" type="button" aria-label="강아지와 놀기" data-en-label="Play with the puppy"></button>
<div class="bar"><nav aria-label="메뉴" data-en-label="Menu">${nav.map(([h, ko, en, c, k]) => `<a href="${h}"${k ? ` class="${k}"` : ''}${h === cur ? ' aria-current="page"' : ''}><i style="background:${c}"></i>${e('span', ko, en)}</a>`).join('')}</nav><div class="side"><button class="lang" type="button">EN</button><time></time></div></div>
<script src="config.js"></script><script src="site.js?v=${ver('site.js')}"></script>
</body>
</html>
`);
};
const foot = `<footer class="foot gut">${e('span', '퍼피두피는 출시 준비 중이에요', 'Puppy Duppy is getting ready')}<a data-insta target="_blank" rel="noopener">Instagram</a>${e('a', '개인정보 안내', 'Privacy', 'href="privacy.html"')}</footer>`;

page('index.html', 'index.html', '퍼피두피, 모니터에 사는 강아지', 'Puppy Duppy, a puppy on your screen', '모니터에 사는 3D 강아지. 나오는 날 메일로 알려 드려요. A puppy that lives on your screen.', `<main>
<section class="hero" id="join">
  <div class="say gut">
    ${LOGO}
    ${e('h1', '모니터에<br>강아지가 삽니다', 'a puppy lives<br>on your screen')}
    ${e('p', '지금은 이사 준비 중이에요. 이메일을 남겨 주시면 나오는 날 알려 드릴게요.', "He's still packing. Leave your email and we'll tell you when he moves in.", 'class="sub"')}
    ${form()}
  </div>
  <div class="dog" id="hero"><img src="img/dog/hero.webp?v=2" width="720" height="792" alt="앉아서 이쪽을 보는 하얀 말티즈" data-en-label="A white Maltese puppy sitting and looking at you" fetchpriority="high"><canvas width="720" height="792" aria-hidden="true"></canvas><video src="img/dog/hero.mp4" muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1"></video><video src="img/dog/joy.mp4" muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video></div>
</section>
<section class="last">
  <div class="gut">${e('h2', '하루 종일 뭐 하냐면요', 'what he does all day')}
  ${e('p', '아침에 먼저 와 있고, 점심엔 놀고, 밤에도 옆에 있어요. 시간대별로 직접 만져 볼 수 있게 적어 뒀어요.', 'He is in before you, plays through lunch and is still around at night. Go through the day and try things out.', 'style="max-width:32em;margin:16px 0 24px"')}
  ${e('a', '퍼피두피의 하루 보기', 'See his day', 'class="big" href="day.html"')}
  </div>
  <div class="bits gut">
    <figure><div class="fold"><img src="img/dog/beagle.webp" width="296" height="437" alt="열어 둔 폴더 창 위에 앉은 비글" data-en-label="A beagle sitting on an open folder window" loading="lazy"><div class="pane"><b>${e('span', '새 폴더 (4)', 'New folder (4)')}<i></i><i></i><i></i></b><p><i></i><i></i><i></i><i></i></p></div></div><figcaption>${e('strong', '가끔 폴더 위에 올라가요', 'sometimes he sits on your folders')}</figcaption></figure>
    <figure><div class="snap"><span><img src="img/dog/sofa.webp" width="660" height="780" alt="거실 소파에 엎드려 웃는 허스키 사진" data-en-label="A photo of a husky puppy smiling on a sofa" loading="lazy"></span><img src="img/dog/t_paw.webp" width="315" height="592" alt="사진에서 나와 손을 내미는 똑같은 강아지" data-en-label="The same dog, out of the photo, giving a paw" loading="lazy"></div><figcaption>${e('strong', '내 강아지 사진으로 커스터마이징해요', "make him from your own dog's photo")}${e('small', '준비 중이에요', 'in the works')}</figcaption></figure>
  </div>
  <div class="row">${[['shiba', 288, 471], ['poodle', 300, 443], ['malt', 340, 519], ['pom', 295, 460], ['corgi', 287, 544]].map(([k, w, h]) => `<img src="img/dog/e_${k}.webp" width="${w}" height="${h}" alt="" loading="lazy">`).join('')}</div>
</section>
</main>
${foot}`);

const hour = (cls, at, ko, en, body, stage) => `<section class="hour ${cls}" data-clock="${at}">
  <div class="txt gut">${e('h2', `<span>${ko[0]}</span>${ko[1]}`, `<span>${en[0]}</span>${en[1]}`)}
  ${body}</div>
  <div class="stage">${stage}</div>
</section>`;
page('day.html', 'day.html', '퍼피두피의 하루', 'A day with Puppy Duppy', '아침 9시부터 새벽 1시 12분까지, 모니터에 사는 강아지가 하는 일.', `<main>
<section class="open gut">${e('h1', '퍼피두피의 하루', 'a day with<br>Puppy Duppy')}${e('p', '모니터에 사는 강아지가 아침부터 밤까지 하는 일입니다. 아래 작업 표시줄에 있는 애도 같이 다녀요. 눌러 보셔도 됩니다.', 'What a puppy on your screen gets up to, morning to night. The one on the taskbar is coming with you. Yes, you can click him.')}</section>
${hour('nine', '9:00', ['오전 9:00', '출근하면<br>먼저 와 있어요'], ['9:00 am', 'he got here<br>before you'],
  `${e('p', '작업 표시줄 위를 걷고, 열어 둔 폴더 위에 올라가 앉습니다. &ldquo;따라와&rdquo;를 가르치면 마우스도 졸졸 따라와요. 일은 안 도와줘요.', 'He walks along the taskbar and sits on the folders you leave open. Teach him to follow and he trails your cursor too. He does not help with the work.')}<div class="opts"><button id="winGo" type="button"></button></div><p class="tell" id="winTell" role="status"></p>`,
  `<div class="win"><b>${e('span', '보고서_최종_진짜최종', 'report_final_FINAL')}<i></i><i></i><i></i></b>${e('p', '1. 추진 배경<br>강아지가 화면 위에 앉아 있습니다.<br>집중이 되지 않습니다.', '1. Background<br>There is a puppy on my window.<br>I cannot focus.')}</div>${img('dog/beagle', 296, 437, '창 위에 앉은 비글', 'A beagle sitting on the window')}`)}
${hour('lunch', '12:30', ['오후 12:30', '점심시간엔<br>게임 한 판'], ['12:30 pm', 'lunch break,<br>one quick game'],
  `${e('p', '어떤 미니게임이 나올지는 매번 달라요. 모은 코인으로 옷을 삽니다.', 'You never know which mini game is next. Win coins, buy outfits.')}<div class="opts" id="games"></div><p class="tell" id="gameTell" role="status"></p>`,
  '<img id="gameImg" src="img/game/hurdle.webp?v=3" width="944" height="528" alt="">')}
${hour('train', '15:00', ['오후 3:00', '&ldquo;앉아!&rdquo;를<br>배우는 시간'], ['3:00 pm', 'time to learn<br>&ldquo;sit&rdquo;'],
  `${e('p', '앉기부터 빵야까지 하나씩 가르칩니다. 말을 골라서 시켜 보세요.', 'Teach him one trick at a time. Pick a word and ask him.')}<div class="opts" id="tricks"></div><p class="tell" id="trickTell" role="status"></p>`,
  img('dog/t_bow', 505, 562, '재주를 배우는 허스키', 'A husky learning tricks', 'id="trickImg"'))}
${hour('care', '17:00', ['오후 5:00', '밥 달라고<br>쳐다봐요'], ['5:00 pm', 'he is staring.<br>must be dinner'],
  `${e('p', '배가 고프거나 심심하면 머리 위에 작은 아이콘이 떠요. 눌러서 챙겨 주세요. 깜빡해도 떠나지는 않아요.', 'When he is hungry or bored, a small icon pops up over his head. Click it to look after him. Forget once and he still stays.')}<div class="opts" id="cares"></div><p class="tell" id="careTell" role="status"></p>`,
  img('dog/c_wait', 640, 580, '밥을 기다리는 시바', 'A Shiba waiting for dinner', 'id="careImg"'))}
${hour('wear', '19:00', ['오후 7:00', '옷장 앞에서<br>한참 고민해요'], ['7:00 pm', 'nothing<br>to wear'],
  `${e('p', '상점에 옷과 소품이 167가지 있어요. 산 건 옷장에 걸어 두고 골라 입힙니다. 털도 다듬어 줄 수 있어요. 오늘은 뭘 입힐까요?', 'The shop has 167 outfits and extras. Whatever you buy hangs in his closet. He can get a trim too. What is it today?')}<div class="opts" id="looks"></div>`,
  img('dog/pug_1', 420, 620, '옷을 갈아입는 퍼그', 'A pug trying on outfits', 'id="lookImg"'))}
${hour('night', '1:12', ['오전 1:12', '저는 야근 중이고<br>얘는 자는 중'], ['1:12 am', "I'm working late.<br>he is not."],
  `${e('p', '재워 주면 옆에서 조용히 잡니다. 일이 끝나면 집으로 돌려보내세요. 내일 또 먼저 와 있을 거예요. 나오는 날 알려 드릴까요?', 'Put him to bed and he sleeps right next to your work. When you are done, send him home, and tomorrow he will be in before you again. Want to know when he arrives?')}${form()}`,
  img('dog/golden', 631, 439, '잠든 골든 리트리버', 'A sleeping golden retriever'))}
</main>
${foot}`, 'hours');

const q = (ko, en, a, b) => e('dt', ko, en) + e('dd', a, b);
page('privacy.html', '', '퍼피두피 개인정보 안내', 'Puppy Duppy privacy', '출시 알림을 신청한 이메일을 어떻게 쓰고 언제 지우는지 알려 드려요.', `<main class="paper gut">${e('h1', '이메일은 이렇게 써요', 'How we use your email')}<dl>
${q('무엇을 받나요', 'What we collect', '이메일 주소, 고른 언어, 신청한 시각만 받습니다. 이름이나 전화번호는 받지 않아요.', 'Your email address, the language you chose and the time you signed up. No name, no phone number.')}
${q('어디에 쓰나요', 'What it is for', '퍼피두피의 출시 소식(출시 임박, 출시 안내)을 메일로 보내는 데만 씁니다. 홍보 메일이라서 받겠다고 동의한 분에게만 보내요.', 'Only to email you news about the Puppy Duppy launch, and only because you agreed to it.')}
${q('언제 지우나요', 'When we delete it', '출시 안내를 보낸 뒤 3개월 안에 지웁니다. 그 전이라도 지워 달라고 하시면 바로 지워요.', 'Within three months of the launch email, or right away if you ask.')}
${q('누구에게 맡기나요', 'Who stores it', '신청 목록은 구글(Google LLC)의 스프레드시트에 보관하며, 구글의 해외 서버에 저장될 수 있습니다. 다른 곳에 팔거나 넘기지 않습니다.', 'The list is kept in a Google spreadsheet, which may be stored on servers outside Korea. We never sell or share it.')}
${q('동의하지 않아도 되나요', 'Do I have to agree', '네. 동의하지 않으면 출시 메일만 받지 못합니다. 만 14세 미만은 신청할 수 없어요.', 'No. You just will not get the launch email. You must be 14 or older to sign up.')}
${q('그만 받고 싶어요', 'How to stop', '받은 메일에 답장하거나 아래 주소로 알려 주세요. 목록에서 지워 드립니다.', 'Reply to the email or write to the address below and we will remove you.')}
${e('dt', '문의', 'Contact')}<dd data-contact>${e('span', '문의 이메일은 신청을 열 때 여기에 적습니다.', 'The contact address will appear here when sign-ups open.')}</dd>
</dl></main>`);
fs.writeFileSync(path.join(OUT, 'img', 'icon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="26" fill="#d8392f"/>${PAW}</svg>`);
console.log('쪽 3개');

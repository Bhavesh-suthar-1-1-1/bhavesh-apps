<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<link rel="icon" href="data:," />
<title>Tiny Games</title>
<script src="https://telegram.org/js/telegram-web-app.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js"></script>
<style>
  :root{
    --bg: var(--tg-theme-bg-color, #f4f0e8);
    --surface: var(--tg-theme-secondary-bg-color, #ffffff);
    --surface-2: #faf7f0;
    --text: var(--tg-theme-text-color, #1b1916);
    --hint: var(--tg-theme-hint-color, #787064);
    --button: var(--tg-theme-button-color, #c4412b);
    --button-text: var(--tg-theme-button-text-color, #ffffff);
    --red:#df3c2d; --red-dark:#a32317; --red-soft:#fde5e1;
    --yellow:#e9a319; --yellow-dark:#9c6a05; --yellow-soft:#fdf1d3;
    --green:#2fa357; --green-soft:#ddf6e5;
    --blue:#2f6fb4; --blue-bright:#1f8fd0; --blue-soft:#dff0fc;
    --line: rgba(60,50,30,.14);
    --card-shadow: 0 2px 8px rgba(40,30,10,.06), 0 12px 28px rgba(40,30,10,.08);
    --dots-bg:#fffdf7; --dots-frame:#fff8ec; --dots-border:#edd49f;
    --dots-dot:#26262e; --dots-guide:rgba(60,55,45,.22);
    --board-bg:#fbf9f3; --base-inner:#fffdf7;
  }
  @media (prefers-color-scheme: dark){
    :root{
      --bg: var(--tg-theme-bg-color, #151310);
      --surface: var(--tg-theme-secondary-bg-color, #211e18);
      --surface-2: #2a261f;
      --text: var(--tg-theme-text-color, #f3eee4);
      --hint: var(--tg-theme-hint-color, #a79e8d);
      --line: rgba(245,235,215,.13);
      --red-soft:#3d1d18; --yellow-soft:#3a2d10; --green-soft:#173623; --blue-soft:#183147;
      --card-shadow: 0 2px 10px rgba(0,0,0,.45), 0 12px 32px rgba(0,0,0,.38);
      --dots-bg:#1c1a16; --dots-frame:#24211b; --dots-border:rgba(240,217,168,.22);
      --dots-dot:#efe8da; --dots-guide:rgba(235,225,205,.20);
      --board-bg:#25221c; --base-inner:#312d26;
    }
  }
  *{ box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
  html,body{ margin:0; padding:0; }
  body{
    background:var(--bg); color:var(--text);
    font-family:"Avenir Next","Segoe UI",system-ui,-apple-system,sans-serif;
    min-height:100vh; min-height:100dvh;
    padding-bottom:env(safe-area-inset-bottom, 0px);
    touch-action:manipulation;
  }
  button,[role="button"],input{ min-height:2.6rem; }
  button{ font:inherit; cursor:pointer; touch-action:manipulation; }
  .wrap{ max-width:520px; margin:0 auto; padding:12px 14px 36px; }

  @keyframes screenIn{
    from{ opacity:0; transform:translateY(6px); }
    to{ opacity:1; transform:translateY(0); }
  }
  section.active-screen{ animation:screenIn .2s ease-out; }

  /* ---------- Top Utility Bar & Toast ---------- */
  .app-bar{
    display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px;
  }
  .sound-btn, .back-btn{
    border:1px solid var(--line); background:var(--surface); color:var(--text);
    border-radius:999px; padding:6px 13px; font-size:13px; font-weight:600;
    display:inline-flex; align-items:center; gap:5px; min-height:2.2rem;
    box-shadow:0 1px 4px rgba(0,0,0,.05); transition:transform .1s, background .15s;
  }
  .sound-btn:active, .back-btn:active{ transform:scale(.96); }
  .toast{
    position:fixed; left:50%; bottom:22px; transform:translate(-50%, 16px);
    background:var(--text); color:var(--bg); border-radius:999px;
    padding:10px 18px; font-size:13.5px; font-weight:700;
    box-shadow:0 8px 24px rgba(0,0,0,.28); opacity:0; pointer-events:none;
    transition:opacity .2s, transform .2s; z-index:90; max-width:90vw; text-align:center;
  }
  .toast.show{ opacity:1; transform:translate(-50%, 0); }

  /* ---------- Home / Lobby shared ---------- */
  .hero{ text-align:center; padding:14px 8px 4px; }
  .hero-dice{ font-size:0; margin-bottom:10px; }
  .hero-dice span{
    display:inline-flex; align-items:center; justify-content:center;
    width:34px; height:34px; border-radius:10px; margin:0 4px;
    vertical-align:middle; box-shadow:0 4px 10px rgba(0,0,0,.2), inset 0 2px 3px rgba(255,255,255,.35);
    position:relative;
  }
  .hero-dice span::after{
    content:""; width:7px; height:7px; border-radius:50%; background:rgba(255,255,255,.9);
  }
  .hero-dice .d-red{ background:linear-gradient(135deg, #f0665a, var(--red)); transform:rotate(-9deg); }
  .hero-dice .d-yel{ background:linear-gradient(135deg, #ffd35c, var(--yellow)); transform:rotate(8deg); }
  .hero h1{
    margin:0; font-family:Georgia,"Times New Roman",serif;
    font-size:38px; letter-spacing:.1em; font-weight:700; text-transform:uppercase;
  }
  .hero h1.small{ font-size:29px; letter-spacing:.06em; }
  .hero p{ margin:8px auto 0; max-width:360px; color:var(--hint); font-size:14.5px; line-height:1.45; }
  .hello{
    text-align:center; margin:12px auto 0; font-size:13px; color:var(--hint);
    display:inline-block; padding:5px 14px; border-radius:999px;
    background:var(--surface); border:1px solid var(--line);
  }
  .hello:empty{ display:none; }
  .hello strong{ color:var(--text); }

  .card{
    background:var(--surface); border:1px solid var(--line); border-radius:18px;
    box-shadow:var(--card-shadow); padding:16px; margin-top:14px;
  }
  .card h2{ margin:0 0 4px; font-size:17px; font-weight:750; }
  .card p.sub{ margin:0 0 12px; font-size:13.5px; color:var(--hint); line-height:1.45; }
  .btn{
    display:block; width:100%; border:none; border-radius:12px; padding:12px 16px;
    font-size:15.5px; font-weight:700; background:var(--button); color:var(--button-text);
    box-shadow:0 3px 10px rgba(0,0,0,.12), inset 0 1px 0 rgba(255,255,255,.22);
    transition:transform .1s, opacity .15s, filter .15s;
  }
  .btn:active:not(:disabled){ transform:scale(.98); }
  .btn.secondary{
    background:var(--surface-2); color:var(--text); border:1.5px solid var(--line); box-shadow:none;
  }
  .btn-row{ display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:8px; }
  .btn-sm{ padding:10px 12px; font-size:14px; border-radius:10px; }
  .btn:disabled{ opacity:.45; cursor:default; }
  .join-row{ display:flex; gap:8px; }
  .join-row input{
    flex:1; min-width:0; font:inherit; font-size:20px; font-weight:800; letter-spacing:.35em;
    text-transform:uppercase; text-align:center; padding:9px 6px;
    border:1.5px solid var(--line); border-radius:11px; background:var(--bg); color:var(--text);
  }
  .join-row input:focus{ outline:none; border-color:var(--button); }
  .join-row .btn{ width:auto; padding:12px 22px; }
  .divider{
    display:flex; align-items:center; gap:12px; margin:16px 4px 2px;
    color:var(--hint); font-size:11.5px; font-weight:700; letter-spacing:.12em; text-transform:uppercase;
  }
  .divider::before,.divider::after{ content:""; flex:1; height:1px; background:var(--line); }
  .notice{
    margin-top:12px; font-size:13px; line-height:1.45; border-radius:11px; padding:10px 12px;
    background:var(--yellow-soft); color:var(--text); border:1px solid var(--line); display:none;
  }
  .notice.show{ display:block; }
  .err{ margin-top:8px; font-size:13.5px; color:var(--red); min-height:18px; text-align:center; font-weight:600; }
  .join-label{ margin:12px 0 7px; font-size:12.5px; font-weight:700; color:var(--hint); }

  /* ---------- Segmented Pills & Name Inputs ---------- */
  .seg{
    display:flex; gap:5px; padding:4px; border-radius:12px;
    background:var(--bg); border:1px solid var(--line); margin-bottom:12px;
  }
  .seg button{
    flex:1; border:none; background:transparent; color:var(--hint);
    border-radius:9px; padding:7px 8px; font-size:13px; font-weight:700; min-height:2.1rem;
    transition:background .15s, color .15s;
  }
  .seg button.active{
    background:var(--surface); color:var(--text); box-shadow:0 1px 5px rgba(0,0,0,.12);
  }
  .name-grid{ display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px; }
  .name-grid input{
    width:100%; min-width:0; border:1.5px solid var(--line); border-radius:10px;
    background:var(--bg); color:var(--text); font:inherit; font-size:13.5px; font-weight:600;
    padding:8px 10px; min-height:2.3rem;
  }
  .name-grid input:focus{ outline:none; border-color:var(--button); }

  /* ---------- Hub ---------- */
  #screen-home,#screen-game,#screen-dots-home,#screen-dots-game,#screen-ttt-home,#screen-ttt-game,#screen-chk-home,#screen-chk-game{ display:none; }
  .hub-hero{ text-align:center; padding:8px 8px 4px; }
  .hub-hero h1{
    margin:0; font-family:Georgia,"Times New Roman",serif;
    font-size:36px; letter-spacing:.09em; font-weight:700; text-transform:uppercase;
  }
  .hub-hero p{ margin:8px auto 0; max-width:350px; color:var(--hint); font-size:14.5px; line-height:1.45; }
  .game-list{ margin-top:16px; display:flex; flex-direction:column; gap:11px; }
  .game-card{
    display:flex; align-items:center; gap:14px; width:100%; text-align:left;
    background:var(--surface); border:1px solid var(--line); border-radius:18px;
    box-shadow:var(--card-shadow); padding:14px; color:var(--text);
    transition:transform .12s, border-color .15s;
  }
  button.game-card:active{ transform:scale(.985); }
  .motif{
    width:60px; height:60px; flex:none; border-radius:14px; overflow:hidden;
    box-shadow:0 3px 10px rgba(0,0,0,.1);
  }
  .motif svg{ display:block; width:100%; height:100%; }
  .game-info{ flex:1; min-width:0; display:flex; flex-direction:column; gap:3px; }
  .game-name{ font-size:17px; font-weight:800; display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
  .tag-new{
    font-size:10px; font-weight:800; letter-spacing:.06em; text-transform:uppercase;
    padding:2px 7px; border-radius:999px; background:var(--red-soft); color:var(--red);
  }
  .tag-fair{
    font-size:10px; font-weight:800; letter-spacing:.04em; text-transform:uppercase;
    padding:2px 7px; border-radius:999px; background:var(--green-soft); color:var(--green);
  }
  .game-desc{ font-size:13px; color:var(--hint); line-height:1.38; }
  .game-meta{ font-size:11px; font-weight:700; letter-spacing:.04em; color:var(--hint); text-transform:uppercase; }
  .game-go{
    flex:none; font-weight:800; font-size:13px; color:var(--button-text);
    background:var(--button); padding:8px 15px; border-radius:999px;
    box-shadow:0 2px 8px rgba(0,0,0,.14);
  }

  /* ---------- Shared Game Chrome ---------- */
  .topbar{ display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; }
  .topbar-right{ display:flex; align-items:center; gap:6px; }
  .room-chip{
    font-size:12.5px; font-weight:700; letter-spacing:.03em; padding:7px 12px; border-radius:999px;
    background:var(--surface); border:1px solid var(--line); max-width:68%; overflow:hidden;
    text-overflow:ellipsis; white-space:nowrap;
  }
  .room-chip.clickable{ cursor:pointer; }
  .room-chip b{ letter-spacing:.18em; }
  .leave-btn{
    border:1px solid var(--line); background:var(--surface); color:var(--text);
    border-radius:999px; padding:7px 13px; font-size:13px; font-weight:600; min-height:2.2rem;
  }

  .players{ display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:10px; }
  .pcard{
    border-radius:14px; padding:10px 12px; border:2px solid var(--line);
    background:var(--surface); box-shadow:var(--card-shadow);
    transition:border-color .2s, opacity .2s, box-shadow .2s, transform .2s;
    min-width:0; position:relative;
  }
  .pcard .who{ display:flex; align-items:center; justify-content:space-between; gap:6px; font-weight:750; font-size:14px; }
  .pcard .who-left{ display:flex; align-items:center; gap:7px; min-width:0; }
  .pcard .who-name{ overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .turn-badge{
    font-size:10px; font-weight:800; letter-spacing:.05em; text-transform:uppercase;
    padding:2px 7px; border-radius:999px; flex:none; display:none;
  }
  .pcard.turn-red .turn-badge{ display:inline-block; background:var(--red-soft); color:var(--red); }
  .pcard.turn-yellow .turn-badge{ display:inline-block; background:var(--yellow-soft); color:var(--yellow-dark); }
  .pcard.turn-blue .turn-badge{ display:inline-block; background:var(--blue-soft); color:var(--blue-bright); }
  .pcard.turn-black .turn-badge{ display:inline-block; background:rgba(87,73,58,.18); color:var(--text); }
  @media (prefers-color-scheme: dark){
    .pcard.turn-yellow .turn-badge{ color:var(--yellow); }
  }

  .dot{ width:14px; height:14px; border-radius:50%; flex:none; box-shadow:inset 0 -2px 3px rgba(0,0,0,.25), 0 0 0 2px rgba(255,255,255,.7); }
  .dot.red{ background:var(--red); } .dot.yellow{ background:var(--yellow); } .dot.blue{ background:var(--blue-bright); }
  .pcard .meta{ margin-top:4px; font-size:12px; color:var(--hint); font-weight:500; }
  .pcard.turn-red{ border-color:var(--red); box-shadow:0 4px 16px rgba(223,60,45,.18); }
  .pcard.turn-yellow{ border-color:var(--yellow); box-shadow:0 4px 16px rgba(233,163,25,.2); }
  .pcard.turn-blue{ border-color:var(--blue-bright); box-shadow:0 4px 16px rgba(31,143,208,.18); }
  .pcard.turn-black{ border-color:#57493a; box-shadow:0 4px 16px rgba(0,0,0,.18); }
  @media (prefers-color-scheme: dark){ .pcard.turn-black{ border-color:#d7cfc2; } }
  .pcard.dim{ opacity:.6; box-shadow:none; }

  .banner{
    text-align:center; font-size:14.5px; font-weight:750; padding:10px 14px; border-radius:12px;
    background:var(--surface); border:1px solid var(--line); margin-bottom:10px; min-height:42px;
    display:flex; align-items:center; justify-content:center;
    transition:background .2s, border-color .2s;
  }
  .banner.red{ background:var(--red-soft); border-color:rgba(223,60,45,.28); }
  .banner.yellow{ background:var(--yellow-soft); border-color:rgba(233,163,25,.32); }
  .banner.blue{ background:var(--blue-soft); border-color:rgba(31,143,208,.28); }

  /* ---------- Invite Panel ---------- */
  .invite{
    display:none; background:var(--surface); border:1px solid var(--line); border-radius:16px;
    box-shadow:var(--card-shadow); padding:14px; margin-bottom:12px; text-align:center;
  }
  .invite.show{ display:block; }
  .invite-title{ font-size:16px; font-weight:800; margin-bottom:4px; }
  .invite p{ margin:0 0 12px; font-size:13px; color:var(--hint); line-height:1.45; }
  .invite-code{
    margin-top:10px; font-size:13px; color:var(--hint); display:inline-flex; align-items:center;
    gap:6px; padding:5px 12px; border-radius:999px; border:1px dashed var(--line); cursor:pointer;
  }
  .invite-code b{ color:var(--text); font-size:16px; letter-spacing:.28em; }
  .invite-note{ margin-top:8px; font-size:12.5px; color:var(--hint); min-height:16px; line-height:1.4; }

  /* ---------- Live Emoji Reactions ---------- */
  .react-bar{
    display:none; align-items:center; justify-content:center; gap:6px; margin-top:12px; flex-wrap:wrap;
  }
  .react-bar.show{ display:flex; }
  .react-btn{
    width:40px; height:36px; min-height:36px; border-radius:999px;
    border:1px solid var(--line); background:var(--surface); font-size:18px;
    display:flex; align-items:center; justify-content:center; padding:0;
    transition:transform .12s;
  }
  .react-btn:active{ transform:scale(.86); }
  .react-btn.sticker-btn{ width:44px; height:40px; min-height:40px; font-size:22px; }
  .react-pop{
    position:fixed; top:68px; left:50%; transform:translate(-50%, -10px) scale(.92);
    background:var(--surface); color:var(--text); border:1px solid var(--line);
    box-shadow:0 10px 26px rgba(0,0,0,.22); border-radius:999px;
    padding:8px 16px; font-size:14.5px; font-weight:700; z-index:85;
    opacity:0; pointer-events:none; transition:opacity .2s, transform .2s;
  }
  .react-pop.show{ opacity:1; transform:translate(-50%, 0) scale(1); }
  .react-pop.big{ font-size:26px; padding:12px 22px; }

  /* ---------- Ludo Board ---------- */
  .board-frame{
    background:linear-gradient(160deg, var(--surface), var(--board-bg));
    border:1px solid var(--line); border-radius:18px;
    box-shadow:var(--card-shadow); padding:10px;
    user-select:none;
  }
  .board{
    position:relative; width:100%; aspect-ratio:1/1; border-radius:10px; overflow:hidden;
    background:radial-gradient(circle at 50% 25%, var(--base-inner), var(--board-bg) 75%);
    box-shadow:inset 0 0 0 1.5px rgba(70,60,40,.14);
  }
  .cell{
    position:absolute; border:1px solid rgba(70,60,40,.14); background:transparent;
    display:flex; align-items:center; justify-content:center;
  }
  .cell.start-arrow{ color:rgba(255,255,255,.92); font-size:11px; font-weight:900; text-shadow:0 1px 2px rgba(0,0,0,.35); }
  .cell.star{
    color:#d88e07; font-size:13px; line-height:1;
    background:rgba(233,163,25,.14);
    text-shadow:0 0 8px rgba(233,163,25,.8);
    animation:starglow 2s ease-in-out infinite;
  }
  @keyframes starglow{
    0%,100%{ transform:scale(1); opacity:.92; }
    50%{ transform:scale(1.06); opacity:1; }
  }
  .base{
    position:absolute; border-radius:8px; display:flex; align-items:center; justify-content:center;
    box-shadow:inset 0 0 0 2px rgba(255,255,255,.25), inset 0 -10px 18px rgba(0,0,0,.22), 0 2px 6px rgba(0,0,0,.15);
  }
  .base.inactive-corner{ opacity:.55; }
  .base-inner{
    width:68%; height:68%;
    background:linear-gradient(145deg, rgba(255,255,255,.65), rgba(255,255,255,0) 55%), var(--base-inner);
    border-radius:18%; box-shadow:inset 0 0 0 2px rgba(70,60,40,.12), 0 3px 8px rgba(0,0,0,.12);
    position:relative;
  }
  .base-slot{
    position:absolute; width:27%; height:27%; border-radius:50%;
    box-shadow:inset 0 2px 4px rgba(0,0,0,.2), inset 0 0 0 2px rgba(255,255,255,.5);
    transform:translate(-50%,-50%);
  }
  .centre{ position:absolute; box-shadow:inset 0 0 0 1px rgba(0,0,0,.15); }
  .centre .tri{ position:absolute; inset:0; }

  .token{
    position:absolute; width:6.1%; height:6.1%; border-radius:50%; z-index:5;
    transform:translate(-50%,-50%);
    transition:left .19s cubic-bezier(.34,1.35,.64,1), top .19s cubic-bezier(.34,1.35,.64,1), width .15s, height .15s;
    box-shadow:0 3px 6px rgba(0,0,0,.38), inset 0 -3px 5px rgba(0,0,0,.28), inset 0 2px 3px rgba(255,255,255,.5);
    border:2px solid rgba(255,255,255,.94);
    display:flex; align-items:center; justify-content:center;
  }
  .token::after{
    content:""; width:38%; height:38%; border-radius:50%;
    background:rgba(255,255,255,.9); box-shadow:inset 0 1px 2px rgba(0,0,0,.24);
  }
  .token.red{ background:radial-gradient(circle at 35% 30%, #f26e62, var(--red) 60%, var(--red-dark)); }
  .token.yellow{ background:radial-gradient(circle at 35% 30%, #ffd86b, var(--yellow) 60%, #b87707); }
  .token.movable{
    cursor:pointer; z-index:9; outline:3px solid #fff; outline-offset:1px;
    animation:pulse .95s ease-in-out infinite;
  }
  .token.movable-capture{ outline-color:#ff4d3d; }
  .token.movable-home{ outline-color:#35d46e; }
  @keyframes pulse{
    0%,100%{ transform:translate(-50%,-50%) scale(1.06); box-shadow:0 3px 8px rgba(0,0,0,.4), 0 0 0 0 rgba(255,255,255,.9); }
    50%{ transform:translate(-50%,-50%) scale(1.16); box-shadow:0 4px 10px rgba(0,0,0,.42), 0 0 0 6px rgba(255,255,255,0); }
  }
  @media (prefers-reduced-motion: reduce){
    .token{ transition:none; } .token.movable{ animation:none; outline:3px solid #fff; }
    .die.rolling{ animation:none !important; }
  }

  /* ---------- Ludo Controls & Tactile Dice ---------- */
  .controls{
    display:flex; align-items:center; gap:14px; margin-top:12px;
    background:var(--surface); border:1px solid var(--line); border-radius:16px;
    padding:10px 12px; box-shadow:var(--card-shadow);
  }
  .die{
    width:62px; height:62px; flex:none; border-radius:15px;
    background:linear-gradient(155deg, var(--surface), var(--surface-2));
    border:2px solid var(--line);
    box-shadow:0 4px 12px rgba(0,0,0,.14), inset 0 2px 3px rgba(255,255,255,.65), inset 0 -3px 5px rgba(0,0,0,.08);
    position:relative; transition:border-color .2s, transform .15s;
  }
  .die.turn-red{ border-color:rgba(223,60,45,.55); }
  .die.turn-yellow{ border-color:rgba(233,163,25,.65); }
  .die .pip{
    position:absolute; width:11px; height:11px; border-radius:50%;
    background:var(--text); transform:translate(-50%,-50%); display:none;
    box-shadow:inset 0 1px 2px rgba(0,0,0,.4);
  }
  .die.face-1 .pip:first-child{
    width:15px; height:15px; background:var(--red);
  }
  .die.rolling{ animation:diceTumble .48s cubic-bezier(.36,.07,.19,.97); }
  @keyframes diceTumble{
    0%{ transform:rotate(0deg) scale(1); }
    20%{ transform:rotate(-18deg) translate(-3px,-3px) scale(1.08); }
    45%{ transform:rotate(14deg) translate(3px,2px) scale(.96); }
    70%{ transform:rotate(-10deg) translate(-2px,2px) scale(1.05); }
    100%{ transform:rotate(0deg) scale(1); }
  }
  .roll-btn{
    flex:1; border:none; border-radius:13px; padding:15px; font-size:17px; font-weight:800;
    background:var(--button); color:var(--button-text); letter-spacing:.02em;
    box-shadow:0 4px 12px rgba(0,0,0,.16), inset 0 1px 0 rgba(255,255,255,.25);
    transition:transform .1s, opacity .15s;
  }
  .roll-btn:disabled{ opacity:.42; box-shadow:none; }
  .roll-btn:active:not(:disabled){ transform:scale(.98); }

  .log{ margin-top:10px; font-size:13px; color:var(--hint); text-align:center; min-height:20px; line-height:1.45; }
  .move-timer{ display:none; margin-top:8px; margin-bottom:8px; text-align:center; font-size:13.5px; font-weight:800; color:var(--hint); }
  .move-timer.show{ display:block; }
  .move-timer.low{ color:var(--red); animation:timerblink 1s steps(2) infinite; }
  @keyframes timerblink{ 50%{ opacity:.45; } }

  /* ---------- Ludo Dice Watch & Fairness Card ---------- */
  .dice-watch{ margin-top:12px; text-align:left; }
  .dice-watch-head{
    display:flex; align-items:center; justify-content:space-between; gap:8px;
    margin-bottom:10px; flex-wrap:wrap;
  }
  .dice-watch-title{ font-size:13.5px; font-weight:800; }
  .rng-badge{
    font-size:10.5px; font-weight:800; letter-spacing:.04em; text-transform:uppercase;
    padding:3px 8px; border-radius:999px; background:var(--green-soft); color:var(--green);
  }
  .dice-rolls{ display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px; min-height:26px; }
  .dice-chip{
    display:inline-flex; align-items:center; gap:4px;
    padding:3px 9px; border-radius:999px; font-size:12.5px; font-weight:800;
    border:1px solid var(--line);
  }
  .dice-chip.dice-red{ background:var(--red-soft); }
  .dice-chip.dice-yellow{ background:var(--yellow-soft); }
  .dice-dist{
    display:grid; grid-template-columns:repeat(6, 1fr); gap:6px;
    margin-top:8px; padding-top:10px; border-top:1px solid var(--line);
  }
  .dist-col{ display:flex; flex-direction:column; align-items:center; gap:4px; }
  .dist-bar-wrap{
    width:100%; height:44px; border-radius:7px; background:var(--bg);
    border:1px solid var(--line); display:flex; align-items:flex-end; overflow:hidden;
  }
  .dist-bar{
    width:100%; background:linear-gradient(180deg, var(--button), var(--yellow));
    border-radius:4px 4px 0 0; transition:height .25s ease; min-height:2px;
  }
  .dist-face{ font-size:11.5px; font-weight:800; }
  .dist-cnt{ font-size:10.5px; color:var(--hint); font-weight:700; }
  .dice-counts{ margin-top:8px; font-size:11.5px; color:var(--hint); line-height:1.55; word-break:break-word; }

  .rules{ margin-top:14px; font-size:12.5px; color:var(--hint); line-height:1.55; }
  .rules summary{ cursor:pointer; font-weight:700; color:var(--text); font-size:13.5px; padding:6px 0; }
  .rules ul{ margin:6px 0 0; padding-left:18px; }

  /* ---------- Dots and Boxes ---------- */
  .dots-frame{
    background:var(--dots-frame); border:2px solid var(--dots-border); border-radius:20px;
    box-shadow:var(--card-shadow); padding:10px; user-select:none;
  }
  .dots-board{ width:100%; aspect-ratio:1/1; display:block; border-radius:14px; overflow:hidden; background:var(--dots-bg); }
  .dots-board svg{ display:block; width:100%; height:100%; }
  .dots-scorebar{ display:flex; gap:10px; margin-bottom:10px; }
  .dots-score{
    flex:1; text-align:center; border-radius:999px; padding:8px 8px; font-weight:800; font-size:14.5px;
    border:2px solid var(--line); background:var(--surface); transition:transform .15s, box-shadow .15s;
  }
  .dots-score.red{ color:#d92c2c; border-color:#f3a8a0; background:var(--red-soft); }
  .dots-score.blue{ color:#1479b8; border-color:#9fd0f2; background:var(--blue-soft); }
  .dots-score.active-turn{ transform:translateY(-1px); box-shadow:0 4px 12px rgba(0,0,0,.1); }
  @media (prefers-color-scheme: dark){
    .dots-score.red{ color:#ff9a8a; border-color:rgba(255,154,138,.45); }
    .dots-score.blue{ color:#8ecfff; border-color:rgba(142,207,255,.45); }
  }
  @keyframes boxPop{
    from{ transform:scale(.6); opacity:0; }
    to{ transform:scale(1); opacity:.88; }
  }
  .dots-box-pop{ transform-box:fill-box; transform-origin:center; animation:boxPop .24s cubic-bezier(.34,1.5,.64,1); }

  /* ---------- Tic Tac Toe ---------- */
  .ttt-scorebar{
    display:grid; grid-template-columns:1fr auto 1fr; gap:8px; margin-bottom:10px; align-items:center;
  }
  .ttt-pill{
    text-align:center; border-radius:999px; padding:7px 10px; font-weight:800; font-size:13.5px;
    border:1.5px solid var(--line); background:var(--surface);
  }
  .ttt-pill.red{ color:var(--red); background:var(--red-soft); border-color:rgba(217,58,43,.35); }
  .ttt-pill.yel{ color:var(--yellow-dark); background:var(--yellow-soft); border-color:rgba(233,163,25,.4); }
  .ttt-pill.draw{ color:var(--hint); padding:7px 12px; }
  @media (prefers-color-scheme: dark){ .ttt-pill.yel{ color:var(--yellow); } }

  .ttt-mode-pill{
    text-align:center; font-size:11.5px; font-weight:750; color:var(--hint);
    margin:-2px 0 8px; letter-spacing:.05em; text-transform:uppercase;
  }
  .ttt-wrap{ position:relative; }
  .ttt-board{ display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; }
  .ttt-cell{
    aspect-ratio:1/1; border:1.5px solid var(--line); border-radius:16px;
    background:var(--bg); color:var(--text); padding:16%;
    display:flex; align-items:center; justify-content:center;
    box-shadow:inset 0 2px 4px rgba(0,0,0,.04);
    transition:transform .1s, background .2s, border-color .2s;
  }
  .ttt-cell svg{ width:100%; height:100%; display:block; overflow:visible; }
  .ttt-cell.playable{ cursor:pointer; }
  .ttt-cell.playable:active{ transform:scale(.95); }
  .ttt-cell.win-x{ background:var(--red-soft); border-color:var(--red); }
  .ttt-cell.win-o{ background:var(--yellow-soft); border-color:var(--yellow); }
  .ttt-cell.fading{ opacity:.42; border-style:dashed; animation:fadeHint 1.2s ease-in-out infinite; }
  @keyframes fadeHint{ 0%,100%{ opacity:.35; } 50%{ opacity:.6; } }
  .ttt-cell:disabled{ cursor:default; }
  .ttt-stroke{
    fill:none; stroke-width:11; stroke-linecap:round;
    stroke-dasharray:180; stroke-dashoffset:180;
    animation:drawMark .24s ease-out forwards;
  }
  .ttt-stroke.no-anim{ stroke-dashoffset:0; animation:none; }
  @keyframes drawMark{ to{ stroke-dashoffset:0; } }
  .ttt-win-overlay-svg{
    position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:4;
  }
  .ttt-strike{
    stroke-width:10; stroke-linecap:round; fill:none;
    stroke-dasharray:420; stroke-dashoffset:420;
    animation:drawStrike .32s ease-out forwards;
  }
  @keyframes drawStrike{ to{ stroke-dashoffset:0; } }

  /* ---------- Checkers ---------- */
  .dot.black{ background:#2f2923; }
  @media (prefers-color-scheme: dark){ .dot.black{ background:#d7cfc2; } }
  .chk-board{
    display:grid; grid-template-columns:repeat(8, 1fr);
    border-radius:12px; overflow:hidden; border:2.5px solid rgba(70,55,35,.4);
    aspect-ratio:1/1; width:100%; user-select:none;
  }
  .chk-sq{
    position:relative; display:flex; align-items:center; justify-content:center;
    padding:0; border:none; min-height:0;
  }
  .chk-sq.light{ background:#efe4cc; }
  .chk-sq.dark{ background:#6b5744; }
  @media (prefers-color-scheme: dark){
    .chk-sq.light{ background:#c7b89c; }
    .chk-sq.dark{ background:#46392c; }
  }
  .chk-sq.last{ box-shadow:inset 0 0 0 3px rgba(233,163,25,.75); }
  .chk-sq.dest{ cursor:pointer; }
  .chk-sq.dest::after{
    content:""; width:34%; height:34%; border-radius:50%;
    background:rgba(255,255,255,.82); box-shadow:0 0 0 4px rgba(47,163,87,.65);
  }
  .chk-sq.dest.cap::after{
    width:46%; height:46%; background:rgba(255,230,120,.95);
    box-shadow:0 0 0 4px rgba(223,60,45,.88);
  }
  .chk-piece{
    width:76%; height:76%; border-radius:50%; position:relative;
    display:flex; align-items:center; justify-content:center;
    border:2px solid rgba(255,255,255,.88);
    box-shadow:0 3px 6px rgba(0,0,0,.44), inset 0 -3px 5px rgba(0,0,0,.34), inset 0 2px 3px rgba(255,255,255,.35);
    transition:transform .14s;
  }
  .chk-piece.red{ background:radial-gradient(circle at 35% 30%, #f0665a, var(--red) 62%, var(--red-dark)); }
  .chk-piece.black{ background:radial-gradient(circle at 35% 30%, #5c534a, #2c2620 65%, #15120f); }
  .chk-piece.movable{ outline:2.5px solid rgba(255,255,255,.92); outline-offset:1px; }
  .chk-piece.must-jump{ outline:3px solid #ffd35c; animation:jumpPulse 1s ease-in-out infinite; }
  @keyframes jumpPulse{ 0%,100%{ transform:scale(1); } 50%{ transform:scale(1.08); } }
  .chk-piece.selected{ transform:scale(1.13); outline:3px solid #ffd35c; outline-offset:2px; z-index:3; animation:none; }
  .chk-crown{
    font-size:clamp(13px, 3.6vw, 19px); line-height:1; color:#ffd35c;
    text-shadow:0 1px 2px rgba(0,0,0,.6); pointer-events:none;
  }

  /* ---------- Win Overlay & Confetti ---------- */
  .overlay{
    position:fixed; inset:0; background:rgba(15,12,8,.62); display:none; z-index:50;
    align-items:center; justify-content:center; padding:20px; backdrop-filter:blur(4px);
    overflow:hidden;
  }
  .overlay.show{ display:flex; }
  .win-card{
    background:var(--surface); color:var(--text); border-radius:20px; padding:28px 22px;
    text-align:center; max-width:340px; width:100%; box-shadow:0 20px 50px rgba(0,0,0,.42);
    border:1px solid var(--line); position:relative; z-index:2;
    animation:popCard .28s cubic-bezier(.34,1.5,.64,1);
  }
  @keyframes popCard{ from{ transform:scale(.86); opacity:0; } to{ transform:scale(1); opacity:1; } }
  .win-card .trophy{ font-size:48px; }
  .win-card h2{ margin:10px 0 6px; font-size:23px; }
  .win-card p{ margin:0 0 18px; color:var(--hint); font-size:14px; line-height:1.45; }
  .win-card .btn{ margin-top:10px; }

  .confetti-layer{ position:fixed; inset:0; pointer-events:none; z-index:55; overflow:hidden; }
  .confetti-piece{
    position:absolute; top:-16px; width:9px; height:14px; border-radius:2px;
    animation:confettiFall 2.4s cubic-bezier(.2,.7,.3,1) forwards;
  }
  @keyframes confettiFall{
    0%{ transform:translateY(0) rotate(0deg); opacity:1; }
    85%{ opacity:1; }
    100%{ transform:translateY(105vh) rotate(620deg); opacity:0; }
  }
</style>
</head>
<body>
<div class="wrap">
  <div class="app-bar">
    <button class="back-btn" id="btn-global-back" type="button" style="visibility:hidden">← All games</button>
    <button class="sound-btn" id="btn-sound" type="button" aria-label="Toggle sound">🔊 Sound on</button>
  </div>

  <!-- ======== HUB (game list) ======== -->
  <section id="screen-hub">
    <div class="hub-hero">
      <div class="hero-dice"><span class="d-red"></span><span class="d-yel"></span></div>
      <h1>Tiny Games</h1>
      <p>Quick multiplayer games for your Telegram group — play live on separate phones, pass-and-play, or vs Bot.</p>
      <div class="hello" id="hello"></div>
    </div>

    <div class="game-list">
      <button class="game-card" id="card-ludo" type="button">
        <span class="motif" aria-hidden="true">
          <svg viewBox="0 0 60 60">
            <rect x="2" y="2" width="27" height="27" rx="6" fill="#df3c2d"/>
            <rect x="31" y="2" width="27" height="27" rx="6" fill="#2fa357"/>
            <rect x="2" y="31" width="27" height="27" rx="6" fill="#2f6fb4"/>
            <rect x="31" y="31" width="27" height="27" rx="6" fill="#e9a319"/>
            <circle cx="15.5" cy="15.5" r="5.5" fill="#fff"/>
            <circle cx="44.5" cy="15.5" r="5.5" fill="#fff"/>
            <circle cx="15.5" cy="44.5" r="5.5" fill="#fff"/>
            <circle cx="44.5" cy="44.5" r="5.5" fill="#fff"/>
          </svg>
        </span>
        <span class="game-info">
          <span class="game-name">Ludo <span class="tag-fair">True RNG</span></span>
          <span class="game-desc">Classic race home with unbiased CSPRNG dice, smart Bot &amp; live audit.</span>
          <span class="game-meta">Live online · Pass-and-play · vs Bot</span>
        </span>
        <span class="game-go">Play</span>
      </button>

      <button class="game-card" id="card-dots" type="button">
        <span class="motif" aria-hidden="true">
          <svg viewBox="0 0 60 60">
            <rect x="3" y="3" width="54" height="54" rx="12" fill="#fff8ec"/>
            <rect x="19" y="11" width="16" height="16" rx="3" fill="#ef4756"/>
            <rect x="19" y="27" width="16" height="16" rx="3" fill="#38a8e0"/>
            <path d="M19 11h16M19 27h16M19 43h16M11 19h8M35 19h8M11 35h8M35 35h8" stroke="#ef4756" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M19 11v32M35 11v32M11 19h8M11 35h8M43 19h-8M43 35h-8" stroke="#38a8e0" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
            <circle cx="11" cy="11" r="3.2" fill="#2b2b33"/><circle cx="27" cy="11" r="3.2" fill="#2b2b33"/><circle cx="43" cy="11" r="3.2" fill="#2b2b33"/>
            <circle cx="11" cy="27" r="3.2" fill="#2b2b33"/><circle cx="27" cy="27" r="3.2" fill="#2b2b33"/><circle cx="43" cy="27" r="3.2" fill="#2b2b33"/>
            <circle cx="11" cy="43" r="3.2" fill="#2b2b33"/><circle cx="27" cy="43" r="3.2" fill="#2b2b33"/><circle cx="43" cy="43" r="3.2" fill="#2b2b33"/>
            <circle cx="19" cy="19" r="3.2" fill="#2b2b33"/><circle cx="35" cy="19" r="3.2" fill="#2b2b33"/><circle cx="19" cy="35" r="3.2" fill="#2b2b33"/><circle cx="35" cy="35" r="3.2" fill="#2b2b33"/>
          </svg>
        </span>
        <span class="game-info">
          <span class="game-name">Dots and Boxes</span>
          <span class="game-desc">Join dots to close squares. Choose 3×3, 4×4, or 5×5 grids.</span>
          <span class="game-meta">Live online · Pass-and-play · vs Bot</span>
        </span>
        <span class="game-go">Play</span>
      </button>

      <button class="game-card" id="card-ttt" type="button">
        <span class="motif" aria-hidden="true">
          <svg viewBox="0 0 60 60">
            <rect x="3" y="3" width="54" height="54" rx="10" fill="#2f6fb4" fill-opacity=".14"/>
            <path d="M22 9v42M38 9v42M9 22h42M9 38h42" stroke="#2f6fb4" stroke-width="2.5" opacity=".5"/>
            <path d="M11 11l8 8M19 11l-8 8" stroke="#df3c2d" stroke-width="3" stroke-linecap="round"/>
            <circle cx="45" cy="45" r="5.5" fill="none" stroke="#e9a319" stroke-width="3"/>
          </svg>
        </span>
        <span class="game-info">
          <span class="game-name">Tic Tac Toe</span>
          <span class="game-desc">Classic 3×3 or Infinite (No-Draw 3-Mark Twist). Scoreboard &amp; smart Bot.</span>
          <span class="game-meta">Live online · Pass-and-play · vs Bot</span>
        </span>
        <span class="game-go">Play</span>
      </button>

      <button class="game-card" id="card-chk" type="button">
        <span class="motif" aria-hidden="true">
          <svg viewBox="0 0 60 60">
            <defs>
              <pattern id="chk" width="15" height="15" patternUnits="userSpaceOnUse">
                <rect width="15" height="15" fill="#e7dcc3"/>
                <rect width="7.5" height="7.5" fill="#57493a"/>
                <rect x="7.5" y="7.5" width="7.5" height="7.5" fill="#57493a"/>
              </pattern>
            </defs>
            <rect x="3" y="3" width="54" height="54" rx="8" fill="url(#chk)"/>
            <circle cx="19" cy="19" r="6" fill="#df3c2d" stroke="#fff" stroke-width="1.5"/>
            <circle cx="41" cy="41" r="6" fill="#2b2620" stroke="#fff" stroke-width="1.5"/>
          </svg>
        </span>
        <span class="game-info">
          <span class="game-name">Checkers <span class="tag-new">New</span></span>
          <span class="game-desc">Jump, capture, and crown your pieces in the classic 8×8 board duel.</span>
          <span class="game-meta">Live online · Pass-and-play · vs Bot</span>
        </span>
        <span class="game-go">Play</span>
      </button>
    </div>

    <div class="card">
      <h2>Got a room code?</h2>
      <p class="sub">Enter any 4-letter code from your group chat — it opens the right game automatically.</p>
      <div class="join-row">
        <input id="hub-join-code" maxlength="4" placeholder="CODE" autocomplete="off" autocapitalize="characters" />
        <button class="btn" id="btn-hub-join" type="button">Join</button>
      </div>
      <div class="err" id="hub-err"></div>
    </div>
  </section>

  <!-- ======== LUDO LOBBY ======== -->
  <section id="screen-home">
    <div class="hero">
      <div class="hero-dice"><span class="d-red"></span><span class="d-yel"></span></div>
      <h1>Ludo</h1>
      <p>The classic race home. Four tokens, unbiased true-random dice — first to bring them all home wins.</p>
    </div>

    <div class="card">
      <h2>Play live with your group</h2>
      <p class="sub">Create a room and share the one-tap invite link in your Telegram group or DM. Moves sync live on both phones.</p>
      <button class="btn" id="btn-create" type="button">Create live room</button>
      <div class="join-label">Got a room code?</div>
      <div class="join-row">
        <input id="join-code" maxlength="4" placeholder="CODE" autocomplete="off" autocapitalize="characters" />
        <button class="btn" id="btn-join" type="button">Join</button>
      </div>
      <div class="notice" id="live-notice">Live rooms are offline right now — pass-and-play and vs Bot below work fully!</div>
      <div class="err" id="home-err"></div>
    </div>

    <div class="divider">or play offline</div>

    <div class="card">
      <h2>Solo vs Bot or Pass-and-play</h2>
      <p class="sub">Challenge Tiny Bot on your own, or pass one phone with a friend.</p>
      <div class="name-grid">
        <input id="ludo-p1-name" maxlength="18" placeholder="Player 1" />
        <input id="ludo-p2-name" maxlength="18" placeholder="Player 2" />
      </div>
      <div class="btn-row">
        <button class="btn" id="btn-ludo-bot" type="button">Play vs Bot</button>
        <button class="btn secondary" id="btn-hotseat" type="button">Pass-and-play</button>
      </div>
    </div>
  </section>

  <!-- ======== LUDO GAME ======== -->
  <section id="screen-game">
    <div class="topbar">
      <span class="room-chip" id="room-chip">Pass-and-play</span>
      <div class="topbar-right">
        <button class="leave-btn" id="btn-leave" type="button">Leave</button>
      </div>
    </div>
    <div class="players">
      <div class="pcard" id="pcard-red">
        <div class="who">
          <span class="who-left"><span class="dot red"></span><span class="who-name" id="name-red">Player 1</span></span>
          <span class="turn-badge">Turn</span>
        </div>
        <div class="meta" id="meta-red">0 of 4 home</div>
      </div>
      <div class="pcard" id="pcard-yellow">
        <div class="who">
          <span class="who-left"><span class="dot yellow"></span><span class="who-name" id="name-yellow">Player 2</span></span>
          <span class="turn-badge">Turn</span>
        </div>
        <div class="meta" id="meta-yellow">0 of 4 home</div>
      </div>
    </div>
    <div class="banner" id="banner">Setting up…</div>
    <div class="move-timer" id="move-timer"></div>
    <div class="invite" id="invite-panel">
      <div class="invite-title">Your room is ready</div>
      <p>Send the invite to your Telegram group or friend — one tap to join.</p>
      <div class="btn-row">
        <button class="btn btn-sm" id="btn-invite" type="button">Share in Telegram</button>
        <button class="btn secondary btn-sm" id="btn-copy-invite" type="button">Copy invite</button>
      </div>
      <div class="invite-code" id="wrap-invite-code" title="Tap to copy code">Room code <b id="invite-code">····</b></div>
      <div class="invite-note" id="invite-note"></div>
    </div>
    <div class="board-frame">
      <div class="board" id="board"></div>
    </div>
    <div class="controls">
      <div class="die" id="die" aria-label="Dice"></div>
      <button class="roll-btn" id="btn-roll" type="button">Roll dice</button>
    </div>
    <div class="react-bar" id="ludo-react-bar"></div>
    <div class="log" id="log"></div>
    <div class="card dice-watch" id="dice-watch">
      <div class="dice-watch-head">
        <div class="dice-watch-title">🎲 Dice watch</div>
        <span class="rng-badge" id="rng-badge">CSPRNG · Unbiased 1/6</span>
      </div>
      <div class="dice-rolls" id="dice-rolls"></div>
      <div class="dice-dist" id="dice-dist"></div>
      <div class="dice-counts" id="dice-counts"></div>
    </div>
    <details class="rules">
      <summary>How it works</summary>
      <ul>
        <li>Roll a 6 to bring a token out of base.</li>
        <li>Land on an opponent's token to send it back to base — unless it's on a ★ safe square or a start square.</li>
        <li>Glowing red outline = capture move; green outline = reaches home!</li>
        <li>You get another roll after a 6, after a capture, and when a token reaches home.</li>
        <li>Three 6s in a row and the turn passes.</li>
        <li>60 seconds to move after a roll — if you don't tap, a random token moves for you. 3 auto-moves in a row and the game ends.</li>
        <li>Dice uses rejection-sampled cryptographic randomness (<code>crypto.getRandomValues</code>) with zero modulo bias.</li>
      </ul>
    </details>
  </section>

  <!-- ======== DOTS AND BOXES LOBBY ======== -->
  <section id="screen-dots-home">
    <div class="hero">
      <div class="hero-dice"><span class="d-red"></span><span class="d-yel"></span></div>
      <h1 class="small">Dots and Boxes</h1>
      <p>Join two dots on your turn. Close a square to score a point — and go again!</p>
    </div>

    <div class="card">
      <h2>Board size</h2>
      <div class="seg" id="dots-size-seg">
        <button type="button" data-size="3">3×3 Quick</button>
        <button type="button" data-size="4" class="active">4×4 Classic</button>
        <button type="button" data-size="5">5×5 Big</button>
      </div>
      <h2>Play live with your group</h2>
      <p class="sub">Create a room and share the invite link. Moves appear on both phones instantly.</p>
      <button class="btn" id="btn-dots-create" type="button">Create live room</button>
      <div class="join-label">Got a room code?</div>
      <div class="join-row">
        <input id="dots-join-code" maxlength="4" placeholder="CODE" autocomplete="off" autocapitalize="characters" />
        <button class="btn" id="btn-dots-join" type="button">Join</button>
      </div>
      <div class="notice" id="dots-live-notice">Live rooms are offline right now — pass-and-play and vs Bot below work fully!</div>
      <div class="err" id="dots-home-err"></div>
    </div>

    <div class="divider">or play offline</div>

    <div class="card">
      <h2>Solo vs Bot or Pass-and-play</h2>
      <p class="sub">Test your strategy against Tiny Bot, or play together on one phone.</p>
      <div class="name-grid">
        <input id="dots-p1-name" maxlength="18" placeholder="Player 1" />
        <input id="dots-p2-name" maxlength="18" placeholder="Player 2" />
      </div>
      <div class="btn-row">
        <button class="btn" id="btn-dots-bot" type="button">Play vs Bot</button>
        <button class="btn secondary" id="btn-dots-hotseat" type="button">Pass-and-play</button>
      </div>
    </div>
  </section>

  <!-- ======== DOTS AND BOXES GAME ======== -->
  <section id="screen-dots-game">
    <div class="topbar">
      <span class="room-chip" id="dots-room-chip">Pass-and-play</span>
      <div class="topbar-right">
        <button class="leave-btn" id="btn-dots-leave" type="button">Leave</button>
      </div>
    </div>
    <div class="players">
      <div class="pcard" id="dots-pcard-red">
        <div class="who">
          <span class="who-left"><span class="dot red"></span><span class="who-name" id="dots-name-red">Player 1</span></span>
          <span class="turn-badge">Turn</span>
        </div>
        <div class="meta" id="dots-meta-red">0 boxes</div>
      </div>
      <div class="pcard" id="dots-pcard-blue">
        <div class="who">
          <span class="who-left"><span class="dot blue"></span><span class="who-name" id="dots-name-blue">Player 2</span></span>
          <span class="turn-badge">Turn</span>
        </div>
        <div class="meta" id="dots-meta-blue">0 boxes</div>
      </div>
    </div>
    <div class="banner" id="dots-banner">Setting up…</div>
    <div class="invite" id="dots-invite-panel">
      <div class="invite-title">Your room is ready</div>
      <p>Send the invite to your Telegram group or friend — one tap to join.</p>
      <div class="btn-row">
        <button class="btn btn-sm" id="btn-dots-invite" type="button">Share in Telegram</button>
        <button class="btn secondary btn-sm" id="btn-dots-copy-invite" type="button">Copy invite</button>
      </div>
      <div class="invite-code" id="wrap-dots-invite-code" title="Tap to copy code">Room code <b id="dots-invite-code">····</b></div>
      <div class="invite-note" id="dots-invite-note"></div>
    </div>
    <div class="dots-scorebar">
      <div class="dots-score red" id="dots-score-red">Red · 0</div>
      <div class="dots-score blue" id="dots-score-blue">Blue · 0</div>
    </div>
    <div class="dots-frame">
      <div class="dots-board" id="dots-board"></div>
    </div>
    <div class="react-bar" id="dots-react-bar"></div>
    <div class="log" id="dots-log"></div>
    <details class="rules">
      <summary>How it works</summary>
      <ul>
        <li>Red plays first, Blue second. Tap a dashed line between two dots to claim it.</li>
        <li>Complete the 4th side of a square to claim that box (+1 point) and earn another turn!</li>
        <li>The highlighted line shows the latest move. Most boxes when the grid fills wins.</li>
      </ul>
    </details>
  </section>

  <!-- ======== TIC TAC TOE LOBBY ======== -->
  <section id="screen-ttt-home">
    <div class="hero">
      <div class="hero-dice"><span class="d-red"></span><span class="d-yel"></span></div>
      <h1 class="small">Tic Tac Toe</h1>
      <p>Three in a row wins! Play Classic or try Infinite (3-Mark Twist — zero draws).</p>
    </div>

    <div class="card">
      <h2>Game variant</h2>
      <div class="seg" id="ttt-variant-seg">
        <button type="button" data-var="classic" class="active">Classic 3×3</button>
        <button type="button" data-var="infinite">Infinite (No Draws)</button>
      </div>
      <h2>Play live with your group</h2>
      <p class="sub">Create a room and share the invite in your Telegram group. Starters alternate each round!</p>
      <button class="btn" id="btn-ttt-create" type="button">Create live room</button>
      <div class="join-label">Got a room code?</div>
      <div class="join-row">
        <input id="ttt-join-code" maxlength="4" placeholder="CODE" autocomplete="off" autocapitalize="characters" />
        <button class="btn" id="btn-ttt-join" type="button">Join</button>
      </div>
      <div class="notice" id="ttt-live-notice">Live rooms are offline right now — pass-and-play and vs Bot below work fully!</div>
      <div class="err" id="ttt-home-err"></div>
    </div>

    <div class="divider">or play offline</div>

    <div class="card">
      <h2>Solo vs Bot or Pass-and-play</h2>
      <p class="sub">Pick Bot difficulty or customize names for pass-and-play on one phone.</p>
      <div class="seg" id="ttt-bot-diff-seg">
        <button type="button" data-diff="casual">Bot: Casual</button>
        <button type="button" data-diff="smart" class="active">Bot: Smart</button>
      </div>
      <div class="name-grid">
        <input id="ttt-p1-name" maxlength="18" placeholder="Player 1" />
        <input id="ttt-p2-name" maxlength="18" placeholder="Player 2" />
      </div>
      <div class="btn-row">
        <button class="btn" id="btn-ttt-bot" type="button">Play vs Bot</button>
        <button class="btn secondary" id="btn-ttt-hotseat" type="button">Pass-and-play</button>
      </div>
    </div>
  </section>

  <!-- ======== TIC TAC TOE GAME ======== -->
  <section id="screen-ttt-game">
    <div class="topbar">
      <span class="room-chip" id="ttt-room-chip">Pass-and-play</span>
      <div class="topbar-right">
        <button class="leave-btn" id="btn-ttt-leave" type="button">Leave</button>
      </div>
    </div>
    <div class="players">
      <div class="pcard" id="ttt-pcard-red">
        <div class="who">
          <span class="who-left"><span class="dot red"></span><span class="who-name" id="ttt-name-red">Player 1</span></span>
          <span class="turn-badge">Turn</span>
        </div>
        <div class="meta" id="ttt-meta-red">Plays X · 0 wins</div>
      </div>
      <div class="pcard" id="ttt-pcard-yellow">
        <div class="who">
          <span class="who-left"><span class="dot yellow"></span><span class="who-name" id="ttt-name-yellow">Player 2</span></span>
          <span class="turn-badge">Turn</span>
        </div>
        <div class="meta" id="ttt-meta-yellow">Plays O · 0 wins</div>
      </div>
    </div>
    <div class="banner" id="ttt-banner">Setting up…</div>
    <div class="invite" id="ttt-invite-panel">
      <div class="invite-title">Your room is ready</div>
      <p>Send the invite to your Telegram group or friend — one tap to join.</p>
      <div class="btn-row">
        <button class="btn btn-sm" id="btn-ttt-invite" type="button">Share in Telegram</button>
        <button class="btn secondary btn-sm" id="btn-ttt-copy-invite" type="button">Copy invite</button>
      </div>
      <div class="invite-code" id="wrap-ttt-invite-code" title="Tap to copy code">Room code <b id="ttt-invite-code">····</b></div>
      <div class="invite-note" id="ttt-invite-note"></div>
    </div>
    <div class="ttt-scorebar">
      <div class="ttt-pill red" id="ttt-score-red">X · 0</div>
      <div class="ttt-pill draw" id="ttt-score-draws">Draws · 0</div>
      <div class="ttt-pill yel" id="ttt-score-yellow">O · 0</div>
    </div>
    <div class="ttt-mode-pill" id="ttt-mode-pill">Classic 3×3</div>
    <div class="board-frame ttt-wrap">
      <div class="ttt-board" id="ttt-board"></div>
      <svg class="ttt-win-overlay-svg" id="ttt-win-svg" viewBox="0 0 300 300" aria-hidden="true"></svg>
    </div>
    <div class="react-bar" id="ttt-react-bar"></div>
    <div class="log" id="ttt-log"></div>
    <details class="rules">
      <summary>How it works</summary>
      <ul>
        <li><strong>Classic:</strong> Get 3 in a row (across, down, or diagonal) to win.</li>
        <li><strong>Infinite (No Draws):</strong> Each player holds at most 3 marks on the board. When you place a 4th, your oldest (dashed) mark vanishes!</li>
        <li>Starting player alternates after every round so matches stay fair.</li>
      </ul>
    </details>
  </section>

  <!-- ======== CHECKERS LOBBY ======== -->
  <section id="screen-chk-home">
    <div class="hero">
      <div class="hero-dice"><span class="d-red"></span><span class="d-yel"></span></div>
      <h1 class="small">Checkers</h1>
      <p>Jump diagonally, chain multi-captures, and crown kings on the far side.</p>
    </div>

    <div class="card">
      <h2>Play live with your group</h2>
      <p class="sub">Create a room and share the invite in your Telegram group. Each player sees their pieces at the bottom.</p>
      <button class="btn" id="btn-chk-create" type="button">Create live room</button>
      <div class="join-label">Got a room code?</div>
      <div class="join-row">
        <input id="chk-join-code" maxlength="4" placeholder="CODE" autocomplete="off" autocapitalize="characters" />
        <button class="btn" id="btn-chk-join" type="button">Join</button>
      </div>
      <div class="notice" id="chk-live-notice">Live rooms are offline right now — pass-and-play and vs Bot below work fully!</div>
      <div class="err" id="chk-home-err"></div>
    </div>

    <div class="divider">or play offline</div>

    <div class="card">
      <h2>Solo vs Bot or Pass-and-play</h2>
      <p class="sub">Challenge Tiny Bot or play together on one phone.</p>
      <div class="seg" id="chk-bot-diff-seg">
        <button type="button" data-diff="casual">Bot: Casual</button>
        <button type="button" data-diff="smart" class="active">Bot: Smart</button>
      </div>
      <div class="name-grid">
        <input id="chk-p1-name" maxlength="18" placeholder="Player 1" />
        <input id="chk-p2-name" maxlength="18" placeholder="Player 2" />
      </div>
      <div class="btn-row">
        <button class="btn" id="btn-chk-bot" type="button">Play vs Bot</button>
        <button class="btn secondary" id="btn-chk-hotseat" type="button">Pass-and-play</button>
      </div>
    </div>
  </section>

  <!-- ======== CHECKERS GAME ======== -->
  <section id="screen-chk-game">
    <div class="topbar">
      <span class="room-chip" id="chk-room-chip">Pass-and-play</span>
      <div class="topbar-right">
        <button class="leave-btn" id="btn-chk-leave" type="button">Leave</button>
      </div>
    </div>
    <div class="players">
      <div class="pcard" id="chk-pcard-red">
        <div class="who">
          <span class="who-left"><span class="dot red"></span><span class="who-name" id="chk-name-red">Player 1</span></span>
          <span class="turn-badge">Turn</span>
        </div>
        <div class="meta" id="chk-meta-red">12 pieces</div>
      </div>
      <div class="pcard" id="chk-pcard-black">
        <div class="who">
          <span class="who-left"><span class="dot black"></span><span class="who-name" id="chk-name-black">Player 2</span></span>
          <span class="turn-badge">Turn</span>
        </div>
        <div class="meta" id="chk-meta-black">12 pieces</div>
      </div>
    </div>
    <div class="banner" id="chk-banner">Setting up…</div>
    <div class="invite" id="chk-invite-panel">
      <div class="invite-title">Your room is ready</div>
      <p>Send the invite to your Telegram group or friend — one tap to join.</p>
      <div class="btn-row">
        <button class="btn btn-sm" id="btn-chk-invite" type="button">Share in Telegram</button>
        <button class="btn secondary btn-sm" id="btn-chk-copy-invite" type="button">Copy invite</button>
      </div>
      <div class="invite-code" id="wrap-chk-invite-code" title="Tap to copy code">Room code <b id="chk-invite-code">····</b></div>
      <div class="invite-note" id="chk-invite-note"></div>
    </div>
    <div class="board-frame">
      <div class="chk-board" id="chk-board"></div>
    </div>
    <div class="react-bar" id="chk-react-bar"></div>
    <div class="log" id="chk-log"></div>
    <details class="rules">
      <summary>How it works</summary>
      <ul>
        <li>Red moves first. Regular pieces move diagonally forward; Kings (♛) move diagonally forward or backward.</li>
        <li><strong>Mandatory jumps:</strong> If a capture jump is available, you must take it (highlighted in gold). Chain multi-jumps continue with the same piece.</li>
        <li>Reach the far row to crown a King (crowning ends a jump chain).</li>
        <li>Capture all opponent pieces or leave them with no legal moves to win.</li>
      </ul>
    </details>
  </section>
</div>

<!-- ======== WIN OVERLAYS ======== -->
<div class="overlay" id="win-overlay">
  <div class="win-card">
    <div class="trophy">🏆</div>
    <h2 id="win-title">Red wins!</h2>
    <p id="win-sub">All four tokens are home.</p>
    <button class="btn" id="btn-again" type="button">Play again</button>
    <button class="btn secondary" id="btn-menu" type="button">Back to menu</button>
  </div>
</div>

<div class="overlay" id="win-overlay-dots">
  <div class="win-card">
    <div class="trophy">🏆</div>
    <h2 id="dots-win-title">Red wins!</h2>
    <p id="dots-win-sub">Most boxes wins.</p>
    <button class="btn" id="btn-dots-again" type="button">Play again</button>
    <button class="btn secondary" id="btn-dots-menu" type="button">Back to menu</button>
  </div>
</div>

<div class="overlay" id="win-overlay-ttt">
  <div class="win-card">
    <div class="trophy">🏆</div>
    <h2 id="ttt-win-title">X wins!</h2>
    <p id="ttt-win-sub">Three in a row.</p>
    <button class="btn" id="btn-ttt-again" type="button">Next round</button>
    <button class="btn secondary" id="btn-ttt-menu" type="button">Back to menu</button>
  </div>
</div>

<div class="overlay" id="win-overlay-chk">
  <div class="win-card">
    <div class="trophy">🏆</div>
    <h2 id="chk-win-title">Red wins!</h2>
    <p id="chk-win-sub">All opponent pieces captured.</p>
    <button class="btn" id="btn-chk-again" type="button">Play again</button>
    <button class="btn secondary" id="btn-chk-menu" type="button">Back to menu</button>
  </div>
</div>

<div class="confetti-layer" id="confetti-layer"></div>
<div class="react-pop" id="react-pop"></div>
<div class="toast" id="toast"></div>

<script>
/* =====================================================================
   FIREBASE_CONFIG & BOT_USERNAME
   ===================================================================== */
var FIREBASE_CONFIG = {
  apiKey: "AIzaSyB2faiOHLaPWzCq5ESviBzWRUhCdfLw-ws",
  authDomain: "telegram-ludo-fb803.firebaseapp.com",
  databaseURL: "https://telegram-ludo-fb803-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "telegram-ludo-fb803",
  storageBucket: "telegram-ludo-fb803.firebasestorage.app",
  messagingSenderId: "388463995771",
  appId: "1:388463995771:web:a4d525f73887387e2f2bde"
};
var LIVE_READY = FIREBASE_CONFIG.apiKey.indexOf("YOUR_") !== 0 &&
                 FIREBASE_CONFIG.databaseURL.indexOf("YOUR_") === -1;
var BOT_USERNAME = "tiny_games_play_bot";

/* ---------------- Cryptographically Unbiased Randomness ---------------- */
var HAS_CSPRNG = !!(window.crypto && window.crypto.getRandomValues);
function cryptoInt(max) {
  if (max <= 1) return 0;
  if (HAS_CSPRNG) {
    /* Rejection sampling eliminates modulo bias (2^32 is not divisible by 6, etc.) */
    var limit = Math.floor(0x100000000 / max) * max;
    var buf = new Uint32Array(1);
    var r;
    do {
      window.crypto.getRandomValues(buf);
      r = buf[0];
    } while (r >= limit);
    return r % max;
  }
  return Math.floor(Math.random() * max);
}
function secureDie() { return 1 + cryptoInt(6); }
function securePick(n) { return cryptoInt(n); }

/* ---------------- Telegram & Client Identity ---------------- */
var tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
var localName = "Player 1";
var tgUserId = null;
if (tg) {
  try {
    tg.ready(); tg.expand();
    var u = tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (u) {
      if (u.first_name) localName = u.first_name + (u.last_name ? " " + u.last_name : "");
      if (u.id) tgUserId = String(u.id);
    }
  } catch (e) {}
}

function getClientId() {
  if (tgUserId) return "tg_" + tgUserId;
  try {
    var k = "tinygames_cid_v1";
    var saved = localStorage.getItem(k);
    if (saved) return saved;
    var fresh = "web_" + cryptoInt(0x7fffffff).toString(36) + Date.now().toString(36);
    localStorage.setItem(k, fresh);
    return fresh;
  } catch (e) {
    return "mem_" + cryptoInt(0x7fffffff).toString(36);
  }
}
var localClientId = getClientId();

function haptic(kind) {
  if (tg && tg.HapticFeedback) {
    try {
      if (kind === "win") tg.HapticFeedback.notificationOccurred("success");
      else if (kind === "capture") tg.HapticFeedback.notificationOccurred("warning");
      else tg.HapticFeedback.impactOccurred(kind === "roll" ? "light" : "medium");
      return;
    } catch (e) {}
  }
  if (navigator.vibrate) navigator.vibrate(kind === "win" ? [60, 40, 120] : 22);
}

/* ---------------- Sound Effects (Web Audio API) ---------------- */
var soundOn = true;
try { soundOn = localStorage.getItem("tinygames_sfx") !== "0"; } catch (e) {}
var audioCtx = null;
function ensureAudio() {
  if (!soundOn) return null;
  if (!audioCtx) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (AC) try { audioCtx = new AC(); } catch (e) {}
  }
  if (audioCtx && audioCtx.state === "suspended") {
    try { audioCtx.resume(); } catch (e) {}
  }
  return audioCtx;
}
function tone(freq, dur, type, vol, delay) {
  var ctx = ensureAudio();
  if (!ctx) return;
  try {
    var t0 = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(vol || 0.08, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch (e) {}
}
function sfx(kind) {
  if (!soundOn) return;
  if (kind === "roll") { tone(260, 0.05, "triangle", 0.06, 0); tone(330, 0.05, "triangle", 0.06, 0.07); }
  else if (kind === "hop") tone(520, 0.05, "sine", 0.06, 0);
  else if (kind === "mark" || kind === "line") tone(440, 0.07, "triangle", 0.08, 0);
  else if (kind === "box") { tone(587, 0.09, "sine", 0.09, 0); tone(784, 0.12, "sine", 0.09, 0.07); }
  else if (kind === "capture") { tone(320, 0.08, "sawtooth", 0.06, 0); tone(210, 0.14, "sawtooth", 0.06, 0.07); }
  else if (kind === "win") {
    tone(523, 0.11, "triangle", 0.09, 0);
    tone(659, 0.11, "triangle", 0.09, 0.1);
    tone(784, 0.14, "triangle", 0.09, 0.2);
    tone(1046, 0.24, "triangle", 0.1, 0.32);
  }
}
var soundBtn = document.getElementById("btn-sound");
function syncSoundBtn() {
  soundBtn.textContent = soundOn ? "🔊 Sound on" : "🔇 Muted";
}
soundBtn.addEventListener("click", function () {
  soundOn = !soundOn;
  try { localStorage.setItem("tinygames_sfx", soundOn ? "1" : "0"); } catch (e) {}
  syncSoundBtn();
  if (soundOn) sfx("mark");
});
syncSoundBtn();

/* ---------------- Confetti Celebration ---------------- */
var confettiLayer = document.getElementById("confetti-layer");
function launchConfetti() {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  confettiLayer.innerHTML = "";
  var palette = ["#df3c2d", "#e9a319", "#2fa357", "#1f8fd0", "#ffffff"];
  for (var i = 0; i < 34; i++) {
    var p = document.createElement("span");
    p.className = "confetti-piece";
    p.style.left = cryptoInt(100) + "%";
    p.style.background = palette[cryptoInt(palette.length)];
    p.style.animationDelay = (cryptoInt(500)) + "ms";
    p.style.animationDuration = (1800 + cryptoInt(900)) + "ms";
    confettiLayer.appendChild(p);
  }
  setTimeout(function () { confettiLayer.innerHTML = ""; }, 3200);
}

/* ---------------- Toast & Clipboard ---------------- */
var toastEl = document.getElementById("toast");
var toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
}
function copyText(text, okMsg, fallbackEl) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () {
      showToast(okMsg || "Copied!");
      if (fallbackEl) fallbackEl.textContent = okMsg || "Copied!";
    }).catch(function () {
      if (fallbackEl) fallbackEl.textContent = text;
      else showToast(text);
    });
  } else {
    if (fallbackEl) fallbackEl.textContent = text;
    else showToast(text);
  }
}

/* ---------------- Shared Session / Navigation State ---------------- */
var mode = "hotseat";        /* hotseat | bot | live */
var myRole = null;           /* red | yellow | blue | black (live mode) */
var roomCode = null;
var activeGame = null;       /* null | ludo | dots | ttt | chk */
var currentScreen = "hub";
var sessionSeq = 0;
var pendingTimers = [];
var pendingIntervals = [];
function regTimer(fn, ms) {
  var seq = sessionSeq;
  var id = setTimeout(function () { if (seq === sessionSeq) fn(); }, ms);
  pendingTimers.push(id);
  return id;
}
function regInterval(fn, ms) {
  var seq = sessionSeq;
  var id = setInterval(function () { if (seq === sessionSeq) fn(); else clearInterval(id); }, ms);
  pendingIntervals.push(id);
  return id;
}
function clearAsyncTasks() {
  sessionSeq++;
  pendingTimers.forEach(clearTimeout); pendingTimers = [];
  pendingIntervals.forEach(clearInterval); pendingIntervals = [];
}

var screens = {
  hub: document.getElementById("screen-hub"),
  "ludo-lobby": document.getElementById("screen-home"),
  "ludo-game": document.getElementById("screen-game"),
  "dots-lobby": document.getElementById("screen-dots-home"),
  "dots-game": document.getElementById("screen-dots-game"),
  "ttt-lobby": document.getElementById("screen-ttt-home"),
  "ttt-game": document.getElementById("screen-ttt-game"),
  "chk-lobby": document.getElementById("screen-chk-home"),
  "chk-game": document.getElementById("screen-chk-game")
};
var globalBackBtn = document.getElementById("btn-global-back");

function showScreen(key) {
  currentScreen = key;
  Object.keys(screens).forEach(function (k) {
    var active = (k === key);
    screens[k].style.display = active ? "block" : "none";
    screens[k].classList.toggle("active-screen", active);
  });
  var inHub = (key === "hub");
  var inLobby = (key.indexOf("-lobby") !== -1);
  globalBackBtn.style.visibility = inLobby ? "visible" : "hidden";
  if (tg && tg.BackButton) {
    try {
      if (inHub) tg.BackButton.hide();
      else tg.BackButton.show();
    } catch (e) {}
  }
  window.scrollTo(0, 0);
}
function handleBackNav() {
  if (currentScreen.indexOf("-game") !== -1) leaveGame();
  else if (currentScreen !== "hub") showScreen("hub");
}
globalBackBtn.addEventListener("click", handleBackNav);
if (tg && tg.BackButton) {
  try { tg.BackButton.onClick(handleBackNav); } catch (e) {}
}

document.getElementById("card-ludo").addEventListener("click", function () { showScreen("ludo-lobby"); });
document.getElementById("card-dots").addEventListener("click", function () { showScreen("dots-lobby"); });
document.getElementById("card-ttt").addEventListener("click", function () { showScreen("ttt-lobby"); });
document.getElementById("card-chk").addEventListener("click", function () { showScreen("chk-lobby"); });

["ludo-p1-name", "dots-p1-name", "ttt-p1-name", "chk-p1-name"].forEach(function (id) {
  var el = document.getElementById(id);
  if (el) el.value = localName;
});
function readLobbyNames(prefix, secondDefault) {
  var n1 = (document.getElementById(prefix + "-p1-name").value || "").trim() || localName;
  var n2 = (document.getElementById(prefix + "-p2-name").value || "").trim() || secondDefault;
  return [n1, n2];
}

var helloEl = document.getElementById("hello");
if (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) {
  helloEl.textContent = "";
  helloEl.appendChild(document.createTextNode("Signed in as "));
  var st = document.createElement("strong");
  st.textContent = localName;
  helloEl.appendChild(st);
}
if (!LIVE_READY) {
  document.getElementById("live-notice").classList.add("show");
  document.getElementById("dots-live-notice").classList.add("show");
  document.getElementById("ttt-live-notice").classList.add("show");
  document.getElementById("chk-live-notice").classList.add("show");
}

/* ---------------- Firebase Live Rooms & Reactions ---------------- */
var db = null, roomRef = null, reactRef = null, lastReactTs = Date.now();
if (LIVE_READY && window.firebase) {
  try { firebase.initializeApp(FIREBASE_CONFIG); db = firebase.database(); } catch (e) { db = null; }
}
function genCode() {
  var chars = "ABCDEFGHJKMNPQRSTUVWXYZ", s = "";
  for (var i = 0; i < 4; i++) s += chars[cryptoInt(chars.length)];
  return s;
}
var REACT_EMOJIS = ["👋", "🔥", "😂", "😮", "👏", "🏆", "😢", "😡", "🤔", "🎉"];
var REACT_STICKERS = ["🎲", "😤", "👑", "🐢", "⚡", "💥"];
var reactPopEl = document.getElementById("react-pop");
var reactPopTimer = null;
function showReactionPop(name, emoji, big) {
  reactPopEl.textContent = emoji + " " + name;
  reactPopEl.classList.toggle("big", !!big);
  reactPopEl.classList.add("show");
  clearTimeout(reactPopTimer);
  reactPopTimer = setTimeout(function () { reactPopEl.classList.remove("show"); }, 2100);
}
function sendReaction(emoji, big) {
  haptic("move");
  if (mode === "live" && roomRef) {
    roomRef.child("react").set({
      by: localClientId,
      name: localName,
      emoji: emoji,
      big: !!big,
      ts: Date.now()
    }).catch(function () {});
  } else {
    var activeState = activeGame === "ludo" ? G : (activeGame === "dots" ? DG : (activeGame === "ttt" ? TG : CG));
    var who = (mode === "hotseat" && activeState && activeState.names) ? (activeState.names[activeState.turn] || localName) : localName;
    showReactionPop(who, emoji, big);
  }
}
["ludo-react-bar", "dots-react-bar", "ttt-react-bar", "chk-react-bar"].forEach(function (id) {
  var bar = document.getElementById(id);
  REACT_EMOJIS.forEach(function (em) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "react-btn";
    b.textContent = em;
    b.setAttribute("aria-label", "Send " + em);
    b.addEventListener("click", function () { sendReaction(em, false); });
    bar.appendChild(b);
  });
  REACT_STICKERS.forEach(function (st) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "react-btn sticker-btn";
    b.textContent = st;
    b.setAttribute("aria-label", "Send sticker " + st);
    b.addEventListener("click", function () { sendReaction(st, true); });
    bar.appendChild(b);
  });
});
function syncReactBars() {
  ["ludo-react-bar", "dots-react-bar", "ttt-react-bar", "chk-react-bar"].forEach(function (id) {
    document.getElementById(id).classList.add("show");
  });
}

function setRoomChip(elId, code, roleLabel) {
  var el = document.getElementById(elId);
  el.textContent = "";
  if (mode === "live" && code) {
    el.classList.add("clickable");
    el.title = "Tap to copy room code";
    el.appendChild(document.createTextNode("Room "));
    var b = document.createElement("b");
    b.textContent = code;
    el.appendChild(b);
    el.appendChild(document.createTextNode(" · " + roleLabel));
  } else {
    el.classList.remove("clickable");
    el.title = "";
    el.textContent = roleLabel;
  }
}
["room-chip", "dots-room-chip", "ttt-room-chip", "chk-room-chip"].forEach(function (id) {
  document.getElementById(id).addEventListener("click", function () {
    if (mode === "live" && roomCode) copyText(roomCode, "Room code " + roomCode + " copied!");
  });
});

function setJoinErr(t) {
  ["home-err", "dots-home-err", "ttt-home-err", "chk-home-err", "hub-err"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.textContent = t;
  });
}
function inviteLink() {
  return BOT_USERNAME ? "https://t.me/" + BOT_USERNAME + "?startapp=" + roomCode : "";
}
function inviteMessage(gameTitle) {
  var link = inviteLink();
  return link
    ? "Play " + gameTitle + " with me! Tap to join: " + link
    : "Play " + gameTitle + " with me! Open Tiny Games, tap Join and enter code " + roomCode + ".";
}
function shareInvite(gameTitle) {
  var link = inviteLink();
  if (link) {
    var share = "https://t.me/share/url?url=" + encodeURIComponent(link) +
                "&text=" + encodeURIComponent("Play " + gameTitle + " with me! Tap to join:");
    if (tg && tg.openTelegramLink) tg.openTelegramLink(share);
    else window.open(share, "_blank");
  } else {
    copyText(inviteMessage(gameTitle), "Invite copied! Paste it in your group.");
  }
}

function watchRoom() {
  if (!roomRef) return;
  lastReactTs = Date.now();
  reactRef = roomRef.child("react");
  reactRef.on("value", function (snap) {
    var r = snap.val();
    if (!r || !r.ts || r.ts <= lastReactTs) return;
    lastReactTs = r.ts;
    showReactionPop(r.name || "Player", r.emoji || "👋", r.big);
  });
  roomRef.on("value", function (snap) {
    var room = snap.val();
    if (!room) return;
    if (room.gameType === "chk") {
      if (room.game) {
        var wasOverC = !!CG.over;
        CG = normChk(room.game);
        if (CG.over && !wasOverC) { haptic("win"); sfx("win"); launchConfetti(); }
      }
      if (room.players) {
        if (room.players.red && room.players.red.name) CG.names.red = room.players.red.name;
        if (room.players.black && room.players.black.name) CG.names.black = room.players.black.name;
        else if (!room.players.black) CG.names.black = "Waiting…";
      }
      syncChkUI();
      return;
    }
    if (room.gameType === "ttt") {
      if (room.game) {
        var wasOverT = !!TG.over;
        TG = normTtt(room.game);
        if (TG.over && !wasOverT) { haptic("win"); sfx("win"); if (!TG.draw) launchConfetti(); }
      }
      if (room.players) {
        if (room.players.red && room.players.red.name) TG.names.red = room.players.red.name;
        if (room.players.yellow && room.players.yellow.name) TG.names.yellow = room.players.yellow.name;
        else if (!room.players.yellow) TG.names.yellow = "Waiting…";
      }
      syncTttUI();
      return;
    }
    if (room.gameType === "dots") {
      if (room.game) {
        var wasOverD = !!DG.over;
        DG = normDots(room.game);
        if (DG.over && !wasOverD) { haptic("win"); sfx("win"); if (DG.winner !== "draw") launchConfetti(); }
      }
      if (room.players) {
        if (room.players.red && room.players.red.name) DG.names.red = room.players.red.name;
        if (room.players.blue && room.players.blue.name) DG.names.blue = room.players.blue.name;
        else if (room.players.yellow && room.players.yellow.name) DG.names.blue = room.players.yellow.name;
        else if (!room.players.blue && !room.players.yellow) DG.names.blue = "Waiting…";
      }
      syncDotsUI();
      return;
    }
    if (room.game) {
      var wasOver = G.phase === "over";
      G = normLudo(room.game);
      if (G.phase === "over" && !wasOver) { haptic("win"); sfx("win"); launchConfetti(); }
    }
    if (room.players) {
      if (room.players.red && room.players.red.name) G.names.red = room.players.red.name;
      if (room.players.yellow && room.players.yellow.name) G.names.yellow = room.players.yellow.name;
      else if (!room.players.yellow) G.names.yellow = "Waiting…";
    }
    syncUI();
  });
}

function playerMatches(slotObj) {
  if (!slotObj) return false;
  if (slotObj.id) return slotObj.id === localClientId;
  return slotObj.name === localName;
}

function joinRoom(code) {
  setJoinErr("");
  if (!LIVE_READY || !db) {
    document.getElementById("live-notice").classList.add("show");
    document.getElementById("dots-live-notice").classList.add("show");
    document.getElementById("ttt-live-notice").classList.add("show");
    document.getElementById("chk-live-notice").classList.add("show");
    setJoinErr("Live rooms are offline right now — try vs Bot or pass-and-play.");
    return;
  }
  if (!code || code.length !== 4) { setJoinErr("Enter a 4-letter room code."); return; }
  var ref = db.ref("rooms/" + code);
  ref.once("value").then(function (snap) {
    var room = snap.val();
    if (!room) { setJoinErr("No room found with code " + code + "."); return; }
    var isDots = room.gameType === "dots";
    var isTtt = room.gameType === "ttt";
    var isChk = room.gameType === "chk";
    var slot2 = isDots ? "blue" : (isChk ? "black" : "yellow");
    var players = room.players || {};

    function enter(role) {
      roomCode = code; myRole = role; mode = "live"; roomRef = ref;
      if (isChk) {
        if (room.game) CG = normChk(room.game);
        enterGameChk("you are " + (role === "red" ? "Red" : "Black"));
      } else if (isTtt) {
        if (room.game) TG = normTtt(room.game);
        enterGameTtt("you are " + (role === "red" ? "X (Red)" : "O (Yellow)"));
      } else if (isDots) {
        if (room.game) DG = normDots(room.game);
        enterGameDots("you are " + (role === "red" ? "Red" : "Blue"));
      } else {
        if (room.game) G = normLudo(room.game);
        enterGame("you are " + (role === "red" ? "Red" : "Yellow"));
      }
      watchRoom();
    }

    if (playerMatches(players.red)) { enter("red"); return; }
    var p2 = players[slot2] || (isDots ? players.yellow : null);
    if (playerMatches(p2)) { enter(slot2); return; }
    if (p2 && p2.name) { setJoinErr("That room already has two players."); return; }

    ref.child("players/" + slot2).set({ name: localName, id: localClientId }).then(function () {
      enter(slot2);
    }).catch(function () { setJoinErr("Could not join the room. Try again."); });
  }).catch(function () { setJoinErr("Could not reach the game server. Try again."); });
}

document.getElementById("btn-hub-join").addEventListener("click", function () {
  joinRoom(document.getElementById("hub-join-code").value.trim().toUpperCase());
});
document.getElementById("btn-join").addEventListener("click", function () {
  joinRoom(document.getElementById("join-code").value.trim().toUpperCase());
});
document.getElementById("btn-dots-join").addEventListener("click", function () {
  joinRoom(document.getElementById("dots-join-code").value.trim().toUpperCase());
});
document.getElementById("btn-ttt-join").addEventListener("click", function () {
  joinRoom(document.getElementById("ttt-join-code").value.trim().toUpperCase());
});
document.getElementById("btn-chk-join").addEventListener("click", function () {
  joinRoom(document.getElementById("chk-join-code").value.trim().toUpperCase());
});

function leaveGame() {
  clearAsyncTasks();
  stopMoveTimer();
  rolling = false; animating = false;
  if (reactRef) { try { reactRef.off(); } catch (e) {} reactRef = null; }
  if (roomRef) { try { roomRef.off(); } catch (e) {} roomRef = null; }
  roomCode = null; myRole = null; activeGame = null;
  confettiLayer.innerHTML = "";
  document.getElementById("win-overlay").classList.remove("show");
  document.getElementById("win-overlay-dots").classList.remove("show");
  document.getElementById("win-overlay-ttt").classList.remove("show");
  document.getElementById("win-overlay-chk").classList.remove("show");
  syncReactBars();
  showScreen("hub");
}

/* =====================================================================
   GAME 1: LUDO
   ===================================================================== */
var TRACK = [
  [6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],
  [1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],
  [8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],
  [13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]
];
var SAFE = {0:true, 8:true, 13:true, 21:true, 26:true, 34:true, 39:true, 47:true};
var START = { red: 0, yellow: 26 };
var HOME_COL = {
  red:    [[7,1],[7,2],[7,3],[7,4],[7,5]],
  yellow: [[7,13],[7,12],[7,11],[7,10],[7,9]]
};
var BASE_SLOTS = {
  red:    [[1.7,1.7],[1.7,3.6],[3.6,1.7],[3.6,3.6]],
  yellow: [[10.7,10.7],[10.7,12.6],[12.6,10.7],[12.6,12.6]]
};
var FINISH_SPOT = { red: [7,6.55], yellow: [7,7.45] };
var COLORS = { red: "#df3c2d", yellow: "#e9a319", green: "#2fa357", blue: "#2f6fb4" };
var GRAD_LIGHT = { red: "#f26e62", yellow: "#ffd86b", green: "#6cc184", blue: "#6ea8dd" };
function gradFor(name) {
  return "linear-gradient(135deg, " + (GRAD_LIGHT[name] || "#ffffff") + ", " + (COLORS[name] || "#888888") + ")";
}

function tokenCoord(player, p, idx) {
  if (p === -1) return BASE_SLOTS[player][idx];
  if (p >= 56) return FINISH_SPOT[player];
  if (p >= 51) return HOME_COL[player][p - 51];
  return TRACK[(START[player] + p) % 52];
}
function trackIndexOf(player, p) { return (START[player] + p) % 52; }

function freshGame(nameRed, nameYellow) {
  return {
    names: { red: nameRed, yellow: nameYellow },
    tokens: { red: [-1,-1,-1,-1], yellow: [-1,-1,-1,-1] },
    turn: "red", dice: 0, phase: "roll", sixes: 0, winner: "", msg: "",
    rolls: [],
    rollTotals: { red: [0,0,0,0,0,0], yellow: [0,0,0,0,0,0] },
    rollSeq: 0,
    idle: { red: 0, yellow: 0 }, winReason: ""
  };
}
function normLudo(g) {
  var out = freshGame("Player 1", "Player 2");
  if (!g) return out;
  if (g.names) { out.names.red = g.names.red || out.names.red; out.names.yellow = g.names.yellow || out.names.yellow; }
  if (g.tokens) {
    ["red", "yellow"].forEach(function (pl) {
      if (g.tokens[pl]) for (var i = 0; i < 4; i++) {
        var v = g.tokens[pl][i];
        out.tokens[pl][i] = (typeof v === "number") ? v : -1;
      }
    });
  }
  out.turn = g.turn || "red";
  out.dice = g.dice || 0;
  out.phase = g.phase || "roll";
  out.sixes = g.sixes || 0;
  out.winner = g.winner || "";
  out.msg = g.msg || "";
  if (g.idle) { out.idle.red = g.idle.red || 0; out.idle.yellow = g.idle.yellow || 0; }
  out.winReason = g.winReason || "";
  if (Array.isArray(g.rolls)) {
    out.rolls = g.rolls.filter(function (r) { return r && (r.who === "red" || r.who === "yellow") && r.v >= 1 && r.v <= 6; }).slice(-24);
  }
  if (g.rollTotals) {
    ["red", "yellow"].forEach(function (pl) {
      if (Array.isArray(g.rollTotals[pl])) {
        for (var k = 0; k < 6; k++) out.rollTotals[pl][k] = Number(g.rollTotals[pl][k]) || 0;
      }
    });
  }
  out.rollSeq = typeof g.rollSeq === "number" ? g.rollSeq : out.rolls.length;
  return out;
}

var G = freshGame(localName, "Player 2");
var rolling = false;
var animating = false;
var autoMoveTimer = null;

var MOVE_TIME_LIMIT = 60;
var moveTimerEl = document.getElementById("move-timer");
var moveTimerKey = "";
var moveTimerLeft = MOVE_TIME_LIMIT;
var moveTimerIv = null;
var idleAutoMove = false;
function stopMoveTimer() {
  moveTimerKey = "";
  if (moveTimerIv) { clearInterval(moveTimerIv); moveTimerIv = null; }
  if (moveTimerEl) { moveTimerEl.classList.remove("show", "low"); moveTimerEl.textContent = ""; }
}
function autoPlayMove() {
  if (activeGame !== "ludo" || G.phase !== "move" || !canPlay() || animating) return;
  var me = G.turn;
  if ((G.idle[me] || 0) + 1 >= 3) {
    G.idle[me] = (G.idle[me] || 0) + 1;
    G.winner = other(me);
    G.phase = "over";
    G.winReason = "idle";
    G.dice = 0;
    stopMoveTimer();
    commitState(G.names[me] + " is not active at the moment — " + G.names[G.winner] + " wins.");
    return;
  }
  var mv = movableTokens(G);
  if (!mv.length) return;
  idleAutoMove = true;
  performMove(mv[securePick(mv.length)], false);
}
function syncMoveTimer() {
  if (activeGame !== "ludo" || G.phase !== "move" || !canPlay() || rolling || animating) { stopMoveTimer(); return; }
  var key = G.turn + "|" + G.dice + "|" + (G.rollSeq || 0);
  if (key === moveTimerKey) return;
  stopMoveTimer();
  moveTimerKey = key;
  moveTimerLeft = MOVE_TIME_LIMIT;
  moveTimerEl.textContent = "⏱ " + moveTimerLeft + "s — move or a random token moves";
  moveTimerEl.classList.add("show");
  moveTimerIv = regInterval(function () {
    if (animating) return;
    moveTimerLeft--;
    if (moveTimerLeft <= 0) { stopMoveTimer(); autoPlayMove(); return; }
    moveTimerEl.textContent = "⏱ " + moveTimerLeft + "s — move or a random token moves";
    moveTimerEl.classList.toggle("low", moveTimerLeft <= 10);
  }, 1000);
}

function other(p) { return p === "red" ? "yellow" : "red"; }
function movableTokens(g) {
  if (g.phase !== "move" || !g.dice) return [];
  var out = [];
  for (var i = 0; i < 4; i++) {
    var p = g.tokens[g.turn][i];
    if (p === -1) { if (g.dice === 6) out.push(i); }
    else if (p + g.dice <= 56) out.push(i);
  }
  return out;
}
function moveCapturesOpponent(g, idx) {
  var me = g.turn, op = other(me), d = g.dice, p = g.tokens[me][idx];
  if (p < 0) return false;
  var np = p + d;
  if (np > 50) return false;
  var ti = trackIndexOf(me, np);
  if (SAFE[ti]) return false;
  for (var j = 0; j < 4; j++) {
    var op_p = g.tokens[op][j];
    if (op_p >= 0 && op_p <= 50 && trackIndexOf(op, op_p) === ti) return true;
  }
  return false;
}

function applyMove(g, idx) {
  var me = g.turn, op = other(me), d = g.dice, events = { captured:false, reachedHome:false, leftBase:false };
  var p = g.tokens[me][idx];
  if (p === -1) { g.tokens[me][idx] = 0; events.leftBase = true; }
  else {
    p = p + d; g.tokens[me][idx] = p;
    if (p === 56) events.reachedHome = true;
    if (p <= 50) {
      var ti = trackIndexOf(me, p);
      if (!SAFE[ti]) {
        for (var j = 0; j < 4; j++) {
          var op_p = g.tokens[op][j];
          if (op_p >= 0 && op_p <= 50 && trackIndexOf(op, op_p) === ti) {
            g.tokens[op][j] = -1; events.captured = true;
          }
        }
      }
    }
  }
  if (g.tokens[me].every(function (v) { return v === 56; })) {
    g.winner = me; g.phase = "over"; g.dice = 0; return events;
  }
  var extra = (d === 6) || events.captured || events.reachedHome;
  if (extra) { g.phase = "roll"; }
  else { g.turn = op; g.sixes = 0; g.phase = "roll"; }
  g.dice = 0;
  return events;
}
function applyRoll(g, value) {
  g.dice = value;
  if (value === 6) {
    g.sixes += 1;
    if (g.sixes >= 3) {
      g.dice = 0; g.sixes = 0; g.turn = other(g.turn); g.phase = "roll";
      return "forfeit";
    }
  } else g.sixes = 0;
  g.phase = "move";
  if (movableTokens(g).length === 0) {
    g.dice = 0; g.turn = other(g.turn); g.phase = "roll";
    return "nomove";
  }
  return "move";
}

var boardEl = document.getElementById("board");
var CELL = 100 / 15;
function cellDiv(r, c, bg, star, arrowChar) {
  var d = document.createElement("div");
  d.className = "cell" + (star ? " star" : "") + (arrowChar ? " start-arrow" : "");
  d.style.left = (c * CELL) + "%"; d.style.top = (r * CELL) + "%";
  d.style.width = CELL + "%"; d.style.height = CELL + "%";
  if (bg) d.style.background = bg;
  if (star) d.textContent = "★";
  else if (arrowChar) d.textContent = arrowChar;
  boardEl.appendChild(d);
}
function buildBoard() {
  boardEl.innerHTML = "";
  var bases = [
    { r:0, c:0, color:COLORS.red, slots:BASE_SLOTS.red, active:true },
    { r:0, c:9, color:COLORS.green, slots:null, active:false },
    { r:9, c:9, color:COLORS.yellow, slots:BASE_SLOTS.yellow, active:true },
    { r:9, c:0, color:COLORS.blue, slots:null, active:false }
  ];
  bases.forEach(function (b) {
    var d = document.createElement("div");
    d.className = "base" + (b.active ? "" : " inactive-corner");
    d.style.left = (b.c * CELL) + "%"; d.style.top = (b.r * CELL) + "%";
    d.style.width = (6 * CELL) + "%"; d.style.height = (6 * CELL) + "%";
    d.style.background = b.color;
    var inner = document.createElement("div");
    inner.className = "base-inner";
    if (b.slots) {
      b.slots.forEach(function (s) {
        var slot = document.createElement("div");
        slot.className = "base-slot";
        slot.style.background = b.color; slot.style.opacity = ".36";
        slot.style.left = ((s[1] - b.c + 0.5) / 6 * 100) + "%";
        slot.style.top = ((s[0] - b.r + 0.5) / 6 * 100) + "%";
        inner.appendChild(slot);
      });
    }
    d.appendChild(inner); boardEl.appendChild(d);
  });
  TRACK.forEach(function (rc, i) {
    var bg = "", arrow = "";
    if (i === 0) { bg = gradFor("red"); arrow = "→"; }
    else if (i === 13) { bg = gradFor("green"); arrow = "↓"; }
    else if (i === 26) { bg = gradFor("yellow"); arrow = "←"; }
    else if (i === 39) { bg = gradFor("blue"); arrow = "↑"; }
    cellDiv(rc[0], rc[1], bg, !!SAFE[i] && i !== 0 && i !== 13 && i !== 26 && i !== 39, arrow);
  });
  var homes = [
    { cells: HOME_COL.red, color: gradFor("red") },
    { cells: [[1,7],[2,7],[3,7],[4,7],[5,7]], color: gradFor("green") },
    { cells: HOME_COL.yellow, color: gradFor("yellow") },
    { cells: [[13,7],[12,7],[11,7],[10,7],[9,7]], color: gradFor("blue") }
  ];
  homes.forEach(function (h) { h.cells.forEach(function (rc) { cellDiv(rc[0], rc[1], h.color, false, ""); }); });
  var cen = document.createElement("div");
  cen.className = "centre";
  cen.style.left = (6 * CELL) + "%"; cen.style.top = (6 * CELL) + "%";
  cen.style.width = (3 * CELL) + "%"; cen.style.height = (3 * CELL) + "%";
  [
    { color: COLORS.red,    grad: gradFor("red"),    clip: "polygon(0 0, 50% 50%, 0 100%)" },
    { color: COLORS.green,  grad: gradFor("green"),  clip: "polygon(0 0, 100% 0, 50% 50%)" },
    { color: COLORS.yellow, grad: gradFor("yellow"), clip: "polygon(100% 0, 50% 50%, 100% 100%)" },
    { color: COLORS.blue,   grad: gradFor("blue"),   clip: "polygon(0 100%, 50% 50%, 100% 100%)" }
  ].forEach(function (t) {
    var d = document.createElement("div");
    d.className = "tri"; d.style.background = t.grad || t.color; d.style.clipPath = t.clip;
    cen.appendChild(d);
  });
  boardEl.appendChild(cen);
  ["red", "yellow"].forEach(function (pl) {
    for (var i = 0; i < 4; i++) {
      var t = document.createElement("div");
      t.className = "token " + pl;
      t.id = "tok-" + pl + "-" + i;
      t.setAttribute("data-player", pl);
      t.setAttribute("data-idx", i);
      t.addEventListener("click", onTokenTap);
      boardEl.appendChild(t);
    }
  });
}

function renderTokens() {
  var movable = (canPlay() && !animating) ? movableTokens(G) : [];
  var positions = {};
  ["red", "yellow"].forEach(function (pl) {
    for (var i = 0; i < 4; i++) {
      var p = G.tokens[pl][i];
      var coord = tokenCoord(pl, p, i);
      var key = coord[0].toFixed(1) + "," + coord[1].toFixed(1) + (p === -1 ? "-b" + pl + i : "");
      positions[key] = positions[key] || [];
      positions[key].push(pl + "-" + i);
    }
  });
  ["red", "yellow"].forEach(function (pl) {
    for (var i = 0; i < 4; i++) {
      var p = G.tokens[pl][i];
      var coord = tokenCoord(pl, p, i);
      var el = document.getElementById("tok-" + pl + "-" + i);
      if (!el) continue;
      var key = coord[0].toFixed(1) + "," + coord[1].toFixed(1) + (p === -1 ? "-b" + pl + i : "");
      var group = positions[key];
      var gi = group.indexOf(pl + "-" + i);
      var off = 0, scale = 1;
      if (group.length > 1 && p !== -1) {
        scale = 0.72;
        off = (gi - (group.length - 1) / 2) * 1.9;
      }
      el.style.left = ((coord[1] + 0.5) / 15 * 100 + off) + "%";
      el.style.top = ((coord[0] + 0.5) / 15 * 100 + (group.length > 1 && p !== -1 ? off * 0.6 : 0)) + "%";
      el.style.width = (6.1 * scale) + "%"; el.style.height = (6.1 * scale) + "%";
      var isMov = pl === G.turn && movable.indexOf(i) !== -1;
      el.classList.toggle("movable", isMov);
      el.classList.toggle("movable-capture", isMov && moveCapturesOpponent(G, i));
      el.classList.toggle("movable-home", isMov && p >= 0 && p + G.dice === 56);
    }
  });
}

var PIPS = {
  1: [[50,50]], 2: [[28,28],[72,72]], 3: [[26,26],[50,50],[74,74]],
  4: [[28,28],[72,28],[28,72],[72,72]], 5: [[26,26],[74,26],[50,50],[26,74],[74,74]],
  6: [[28,24],[72,24],[28,50],[72,50],[28,76],[72,76]]
};
var dieEl = document.getElementById("die");
(function initDie() {
  for (var i = 0; i < 6; i++) {
    var p = document.createElement("span"); p.className = "pip"; dieEl.appendChild(p);
  }
  showDie(6);
})();
function showDie(v) {
  var pips = dieEl.querySelectorAll(".pip");
  var on = PIPS[v] || [];
  dieEl.classList.toggle("face-1", v === 1);
  pips.forEach(function (p, i) {
    if (i < on.length) { p.style.display = "block"; p.style.left = on[i][0] + "%"; p.style.top = on[i][1] + "%"; }
    else p.style.display = "none";
  });
}

var bannerEl = document.getElementById("banner");
var logEl = document.getElementById("log");
var rollBtn = document.getElementById("btn-roll");
var overlay = document.getElementById("win-overlay");

function roomPlayersReady() {
  return !!(G.names.red && G.names.yellow && G.names.yellow !== "Waiting…");
}
function canPlay() {
  if (G.phase === "over") return false;
  if (mode === "bot") return G.turn === "red";
  if (mode === "live") {
    if (!roomPlayersReady()) return false;
    return myRole === G.turn;
  }
  return true;
}

function renderDiceWatch() {
  var wrap = document.getElementById("dice-rolls");
  var distEl = document.getElementById("dice-dist");
  var counts = document.getElementById("dice-counts");
  var badge = document.getElementById("rng-badge");
  if (!wrap || !counts || !distEl) return;
  if (badge) badge.textContent = HAS_CSPRNG ? "CSPRNG · Unbiased 1/6" : "Standard RNG";

  var rolls = G.rolls || [];
  if (!rolls.length) {
    wrap.textContent = "No rolls yet — roll the dice to start the live audit.";
  } else {
    wrap.innerHTML = "";
    rolls.slice(-12).forEach(function (r) {
      var chip = document.createElement("span");
      chip.className = "dice-chip " + (r.who === "red" ? "dice-red" : "dice-yellow");
      chip.textContent = (r.who === "red" ? "🔴 " : "🟡 ") + r.v;
      wrap.appendChild(chip);
    });
  }

  var tally = G.rollTotals || { red: [0,0,0,0,0,0], yellow: [0,0,0,0,0,0] };
  var combined = [0,0,0,0,0,0], totalN = 0, weightedSum = 0;
  for (var f = 0; f < 6; f++) {
    combined[f] = (tally.red[f] || 0) + (tally.yellow[f] || 0);
    totalN += combined[f];
    weightedSum += combined[f] * (f + 1);
  }
  var maxFace = Math.max(1, Math.max.apply(null, combined));
  distEl.innerHTML = "";
  for (var i = 0; i < 6; i++) {
    var col = document.createElement("div");
    col.className = "dist-col";
    var bw = document.createElement("div");
    bw.className = "dist-bar-wrap";
    var bar = document.createElement("div");
    bar.className = "dist-bar";
    bar.style.height = (totalN ? Math.round((combined[i] / maxFace) * 100) : 0) + "%";
    bw.appendChild(bar);
    var fc = document.createElement("div");
    fc.className = "dist-face";
    fc.textContent = String(i + 1);
    var ct = document.createElement("div");
    ct.className = "dist-cnt";
    ct.textContent = combined[i] + "×";
    col.appendChild(bw); col.appendChild(fc); col.appendChild(ct);
    distEl.appendChild(col);
  }

  if (!totalN) {
    counts.textContent = "Full-match distribution appears here after the first roll.";
  } else {
    var avg = (weightedSum / totalN).toFixed(2);
    function line(who, label) {
      return label + " " + tally[who].map(function (c, idx) { return (idx + 1) + "×" + c; }).join("  ");
    }
    counts.textContent = "Total " + totalN + " rolls (Avg " + avg + " vs 3.50) · " +
      line("red", "🔴 " + (G.names.red || "P1") + ":") + " • " +
      line("yellow", "🟡 " + (G.names.yellow || "P2") + ":");
  }
}

function syncUI() {
  document.getElementById("name-red").textContent = G.names.red || "Player 1";
  document.getElementById("name-yellow").textContent = G.names.yellow || "Player 2";
  ["red", "yellow"].forEach(function (pl) {
    var home = G.tokens[pl].filter(function (v) { return v === 56; }).length;
    var out = G.tokens[pl].filter(function (v) { return v >= 0 && v < 56; }).length;
    document.getElementById("meta-" + pl).textContent =
      home + " of 4 home" + (out ? " · " + out + " on board" : " · all in base");
    var card = document.getElementById("pcard-" + pl);
    card.className = "pcard" + (G.turn === pl && G.phase !== "over" ? " turn-" + pl : " dim");
  });
  dieEl.classList.remove("turn-red", "turn-yellow");
  if (G.phase !== "over") dieEl.classList.add("turn-" + G.turn);

  bannerEl.className = "banner " + (G.phase === "over" ? "" : G.turn);
  if (mode === "live" && !roomPlayersReady()) {
    bannerEl.textContent = myRole === "red"
      ? "Waiting for opponent — share the invite below."
      : "Joining the room…";
  } else if (G.phase === "over") {
    bannerEl.textContent = "🏆 " + G.names[G.winner] + " wins the game!";
  } else if (mode === "bot" && G.turn === "yellow") {
    bannerEl.textContent = "🤖 Tiny Bot is thinking…";
  } else if (!canPlay()) {
    bannerEl.textContent = G.names[G.turn] + " is playing…";
  } else if (G.phase === "roll") {
    bannerEl.textContent = (mode === "hotseat" ? G.names[G.turn] + " — " : "") + "your turn. Roll the dice!";
  } else {
    bannerEl.textContent = "Rolled " + G.dice + " — tap a glowing token.";
  }
  var invitePanel = document.getElementById("invite-panel");
  var showInvite = mode === "live" && myRole === "red" && !roomPlayersReady() && G.phase !== "over";
  invitePanel.classList.toggle("show", !!showInvite);
  if (showInvite) document.getElementById("invite-code").textContent = roomCode || "····";
  if (G.dice) showDie(G.dice);
  rollBtn.disabled = !(canPlay() && G.phase === "roll" && !rolling && !animating);
  rollBtn.textContent = G.phase === "over" ? "Game over" :
    (!canPlay() && mode !== "hotseat" ? "Waiting…" : "Roll dice");
  logEl.textContent = G.msg || "";
  renderTokens();
  renderDiceWatch();
  syncMoveTimer();
  if (G.phase === "over") showWin();
  else overlay.classList.remove("show");
}

function commitState(extraMsg) {
  if (extraMsg) G.msg = extraMsg;
  if (mode === "live" && roomRef) {
    roomRef.child("game").set(G).catch(function () {});
  }
  syncUI();
  if (mode === "bot" && activeGame === "ludo" && G.phase !== "over" && G.turn === "yellow" && !rolling && !animating) {
    regTimer(runLudoBotTurn, 600);
  }
}

function countThreatsAt(g, me, trackPos) {
  if (SAFE[trackPos]) return 0;
  var op = other(me), threats = 0;
  for (var j = 0; j < 4; j++) {
    var op_p = g.tokens[op][j];
    if (op_p < 0 || op_p > 50) continue;
    var opTi = trackIndexOf(op, op_p);
    var dist = (trackPos - opTi + 52) % 52;
    if (dist >= 1 && dist <= 6) threats++;
  }
  return threats;
}

function pickLudoBotMove() {
  var mv = movableTokens(G);
  if (!mv.length) return -1;
  var d = G.dice, bestIdx = mv[0], bestScore = -9999;
  mv.forEach(function (idx) {
    var p = G.tokens.yellow[idx];
    var score = 0;
    if (p === -1) {
      score += 85;
    } else {
      var np = p + d;
      if (np === 56) score += 140;
      else if (np >= 51) score += 70 + np;
      else {
        var ti = trackIndexOf("yellow", np);
        var captures = false;
        if (!SAFE[ti]) {
          for (var j = 0; j < 4; j++) {
            var rp = G.tokens.red[j];
            if (rp >= 0 && rp <= 50 && trackIndexOf("red", rp) === ti) captures = true;
          }
        }
        if (captures) score += 115;
        if (SAFE[ti]) score += 42;
        else score -= countThreatsAt(G, "yellow", ti) * 26;

        if (p <= 50) {
          var curTi = trackIndexOf("yellow", p);
          if (SAFE[curTi]) score -= 18;
          else score += countThreatsAt(G, "yellow", curTi) * 20;
        }
        score += np * 0.65;
      }
    }
    if (score > bestScore) { bestScore = score; bestIdx = idx; }
  });
  return bestIdx;
}

function runLudoBotTurn() {
  if (activeGame !== "ludo" || mode !== "bot" || G.turn !== "yellow" || G.phase === "over") return;
  if (G.phase === "roll" && !rolling && !animating) {
    performRoll(true);
  } else if (G.phase === "move" && !animating) {
    var idx = pickLudoBotMove();
    if (idx !== -1) performMove(idx, true);
  }
}

function performRoll(isBot) {
  if (rolling || animating || G.phase !== "roll") return;
  if (!isBot && !canPlay()) return;
  rolling = true; syncUI();
  haptic("roll"); sfx("roll");
  dieEl.classList.add("rolling");
  var value = secureDie();
  var ticks = 0, lastShown = 0;
  var iv = regInterval(function () {
    ticks++;
    var preview;
    do { preview = secureDie(); } while (preview === lastShown);
    lastShown = preview;
    showDie(preview);
    if (ticks >= 6) {
      clearInterval(iv);
      dieEl.classList.remove("rolling");
      showDie(value);
      rolling = false;
      var roller = G.turn;
      if (!G.rolls) G.rolls = [];
      G.rolls.push({ who: roller, v: value });
      if (G.rolls.length > 24) G.rolls = G.rolls.slice(-24);
      if (!G.rollTotals) G.rollTotals = { red: [0,0,0,0,0,0], yellow: [0,0,0,0,0,0] };
      G.rollTotals[roller][value - 1] = (G.rollTotals[roller][value - 1] || 0) + 1;
      G.rollSeq = (G.rollSeq || 0) + 1;

      var res = applyRoll(G, value);
      if (res === "forfeit") commitState(G.names[other(G.turn)] + " rolled three 6s — turn passed.");
      else if (res === "nomove") commitState(G.names[other(G.turn)] + " rolled " + value + " (no moves).");
      else commitState(G.names[G.turn] + " rolled " + value + ".");

      if (G.phase === "move" && !isBot) {
        var mv = movableTokens(G);
        if (mv.length === 1) {
          clearTimeout(autoMoveTimer);
          autoMoveTimer = regTimer(function () {
            if (activeGame === "ludo" && G.phase === "move" && canPlay() && !animating) {
              performMove(mv[0], false);
            }
          }, 480);
        }
      }
    }
  }, 65);
}

function performMove(idx, isBot) {
  if (animating || G.phase !== "move") return;
  if (!isBot && !canPlay()) return;
  if (movableTokens(G).indexOf(idx) === -1) return;
  clearTimeout(autoMoveTimer);
  if (idleAutoMove) { G.idle[G.turn] = (G.idle[G.turn] || 0) + 1; }
  else { G.idle[G.turn] = 0; }
  idleAutoMove = false;
  var me = G.turn, from = G.tokens[me][idx], d = G.dice;
  animating = true;
  function finish() {
    var ev = applyMove(G, idx);
    animating = false;
    if (G.phase === "over") { haptic("win"); sfx("win"); launchConfetti(); commitState(G.names[me] + " brought all 4 tokens home!"); }
    else if (ev.captured) { haptic("capture"); sfx("capture"); commitState(G.names[me] + " captured a token! Extra roll."); }
    else if (ev.reachedHome) { haptic("win"); sfx("box"); commitState(G.names[me] + " reached home! Extra roll."); }
    else if (ev.leftBase) { sfx("hop"); commitState(G.names[me] + " left base — extra roll for 6!"); }
    else commitState(d === 6 ? G.names[me] + " rolled 6 — extra roll!" : G.names[G.turn] + " to play.");
  }
  if (from >= 0 && d > 0) {
    var step = 0;
    var hop = regInterval(function () {
      step++;
      sfx("hop");
      var np = from + step;
      var coord = np >= 56 ? FINISH_SPOT[me] : (np >= 51 ? HOME_COL[me][np - 51] : TRACK[trackIndexOf(me, np)]);
      var el = document.getElementById("tok-" + me + "-" + idx);
      if (el) {
        el.style.left = ((coord[1] + 0.5) / 15 * 100) + "%";
        el.style.top = ((coord[0] + 0.5) / 15 * 100) + "%";
      }
      if (step >= d) { clearInterval(hop); finish(); }
    }, 175);
  } else finish();
}

function onTokenTap(e) {
  var pl = e.currentTarget.getAttribute("data-player");
  var idx = parseInt(e.currentTarget.getAttribute("data-idx"), 10);
  if (pl !== G.turn) return;
  performMove(idx, false);
}
rollBtn.addEventListener("click", function () { performRoll(false); });

function showWin() {
  document.getElementById("win-title").textContent = (G.names[G.winner] || "Winner") + " wins! 🎉";
  document.getElementById("win-sub").textContent =
    G.winReason === "idle"
      ? (G.names[other(G.winner)] || "The other player") + " wasn't active — 3 moves in a row were auto-played."
      : (G.names[G.winner] || "They") + " got all four tokens home first.";
  overlay.classList.add("show");
}
document.getElementById("btn-again").addEventListener("click", function () {
  overlay.classList.remove("show");
  confettiLayer.innerHTML = "";
  var ng = freshGame(G.names.red, G.names.yellow);
  ng.msg = "New game — " + ng.names.red + " starts.";
  G = ng; commitState(ng.msg);
});
document.getElementById("btn-menu").addEventListener("click", leaveGame);
document.getElementById("btn-leave").addEventListener("click", leaveGame);

function enterGame(roleLabel) {
  activeGame = "ludo";
  setRoomChip("room-chip", roomCode, roleLabel);
  syncReactBars();
  showScreen("ludo-game");
  syncUI();
}
document.getElementById("btn-hotseat").addEventListener("click", function () {
  var names = readLobbyNames("ludo", "Player 2");
  mode = "hotseat"; myRole = null; roomCode = null;
  G = freshGame(names[0], names[1]);
  G.msg = G.names.red + " starts — roll a 6 to leave base.";
  enterGame("Pass-and-play · one phone");
});
document.getElementById("btn-ludo-bot").addEventListener("click", function () {
  var names = readLobbyNames("ludo", "Tiny Bot");
  mode = "bot"; myRole = null; roomCode = null;
  G = freshGame(names[0], "Tiny Bot 🤖");
  G.msg = G.names.red + " vs Tiny Bot — roll a 6 to start!";
  enterGame("Solo vs Bot");
});
document.getElementById("btn-create").addEventListener("click", function () {
  setJoinErr("");
  if (!LIVE_READY || !db) {
    document.getElementById("live-notice").classList.add("show");
    setJoinErr("Live rooms are offline right now — try vs Bot or pass-and-play.");
    return;
  }
  var code = genCode();
  roomCode = code; myRole = "red"; mode = "live";
  roomRef = db.ref("rooms/" + code);
  G = freshGame(localName, "Waiting…");
  G.msg = "Room created — share the invite in your group!";
  roomRef.set({
    createdAt: Date.now(), gameType: "ludo",
    players: { red: { name: localName, id: localClientId } },
    game: G
  }).then(function () {
    enterGame("you are Red");
    watchRoom();
  }).catch(function () { setJoinErr("Could not create room. Check connection."); });
});
document.getElementById("btn-invite").addEventListener("click", function () { shareInvite("Ludo"); });
document.getElementById("btn-copy-invite").addEventListener("click", function () {
  copyText(inviteMessage("Ludo"), "Invite copied!", document.getElementById("invite-note"));
});
document.getElementById("wrap-invite-code").addEventListener("click", function () {
  if (roomCode) copyText(roomCode, "Code " + roomCode + " copied!");
});

/* =====================================================================
   GAME 2: DOTS AND BOXES (3x3, 4x4, or 5x5)
   ===================================================================== */
var selectedDotsSize = 4;
document.querySelectorAll("#dots-size-seg button").forEach(function (btn) {
  btn.addEventListener("click", function () {
    selectedDotsSize = parseInt(btn.getAttribute("data-size"), 10) || 4;
    document.querySelectorAll("#dots-size-seg button").forEach(function (b) {
      b.classList.toggle("active", b === btn);
    });
  });
});

function freshDots(nameRed, nameBlue, size) {
  var sz = size || 4;
  var hCount = (sz + 1) * sz;
  var vCount = sz * (sz + 1);
  var bCount = sz * sz;
  var h = [], v = [], boxes = [];
  for (var i = 0; i < hCount; i++) h.push("");
  for (var k = 0; k < vCount; k++) v.push("");
  for (var j = 0; j < bCount; j++) boxes.push("");
  return {
    size: sz,
    names: { red: nameRed, blue: nameBlue },
    h: h, v: v, boxes: boxes,
    turn: "red",
    scores: { red: 0, blue: 0 },
    lastEdge: null,
    winner: "", over: false, msg: ""
  };
}
var DG = freshDots(localName, "Player 2", 4);
var prevDotsBoxes = [];
function normDots(g) {
  var sz = (g && (g.size === 3 || g.size === 4 || g.size === 5)) ? g.size : 4;
  var out = freshDots("Player 1", "Player 2", sz);
  if (!g) return out;
  out.names = g.names ? { red: g.names.red || out.names.red, blue: g.names.blue || g.names.yellow || out.names.blue } : out.names;
  var hCount = (sz + 1) * sz, vCount = sz * (sz + 1), bCount = sz * sz;
  if (g.h) for (var i = 0; i < hCount; i++) out.h[i] = g.h[i] === "yellow" ? "blue" : (g.h[i] || "");
  if (g.v) for (var k = 0; k < vCount; k++) out.v[k] = g.v[k] === "yellow" ? "blue" : (g.v[k] || "");
  if (g.boxes) for (var j = 0; j < bCount; j++) out.boxes[j] = g.boxes[j] === "yellow" ? "blue" : (g.boxes[j] || "");
  out.turn = g.turn === "yellow" ? "blue" : (g.turn || "red");
  out.scores = {
    red: out.boxes.filter(function (x) { return x === "red"; }).length,
    blue: out.boxes.filter(function (x) { return x === "blue"; }).length
  };
  out.lastEdge = g.lastEdge || null;
  out.winner = g.winner || "";
  out.over = !!g.over;
  out.msg = g.msg || "";
  return out;
}
function hIdx(r, c, sz) { return r * sz + c; }
function vIdx(r, c, sz) { return r * (sz + 1) + c; }
function boxIdx(br, bc, sz) { return br * sz + bc; }
function boxSidesCount(br, bc, g) {
  var sz = g.size;
  var n = 0;
  if (g.h[hIdx(br, bc, sz)]) n++;
  if (g.h[hIdx(br + 1, bc, sz)]) n++;
  if (g.v[vIdx(br, bc, sz)]) n++;
  if (g.v[vIdx(br, bc + 1, sz)]) n++;
  return n;
}
function dotsOther(pl) { return pl === "red" ? "blue" : "red"; }
function dotsRoomReady() {
  return !!(DG.names.red && DG.names.blue && DG.names.blue !== "Waiting…");
}
function dotsCanPlay() {
  if (DG.over) return false;
  if (mode === "bot") return DG.turn === "red";
  if (mode === "live") {
    if (!dotsRoomReady()) return false;
    return myRole === DG.turn;
  }
  return true;
}

var dotsBoardEl = document.getElementById("dots-board");
var SVGNS = "http://www.w3.org/2000/svg";
function renderDots() {
  dotsBoardEl.innerHTML = "";
  var sz = DG.size || 4;
  var pad = 42;
  var step = (400 - pad * 2) / sz;
  function dp(i) { return pad + i * step; }

  var svg = document.createElementNS(SVGNS, "svg");
  svg.setAttribute("viewBox", "0 0 400 400");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Dots and Boxes board");

  var can = dotsCanPlay();
  var rInit = (DG.names.red || "R").trim().charAt(0).toUpperCase() || "R";
  var bInit = (DG.names.blue || "B").trim().charAt(0).toUpperCase() || "B";
  if (rInit === bInit) { rInit = "R"; bInit = "B"; }

  for (var br = 0; br < sz; br++) {
    for (var bc = 0; bc < sz; bc++) {
      var bi = boxIdx(br, bc, sz);
      var owner = DG.boxes[bi];
      if (!owner) continue;
      var justWon = prevDotsBoxes[bi] !== owner;
      var bx = dp(bc) + 5, by = dp(br) + 5, bw = step - 10;
      var rect = document.createElementNS(SVGNS, "rect");
      rect.setAttribute("x", bx); rect.setAttribute("y", by);
      rect.setAttribute("width", bw); rect.setAttribute("height", bw);
      rect.setAttribute("rx", Math.max(6, Math.round(bw * 0.14)));
      rect.setAttribute("fill", owner === "red" ? "#ef4756" : "#38a8e0");
      rect.setAttribute("fill-opacity", "0.86");
      if (justWon) rect.setAttribute("class", "dots-box-pop");
      svg.appendChild(rect);

      var txt = document.createElementNS(SVGNS, "text");
      txt.setAttribute("x", dp(bc) + step / 2);
      txt.setAttribute("y", dp(br) + step / 2 + bw * 0.16);
      txt.setAttribute("text-anchor", "middle");
      txt.setAttribute("fill", "#ffffff");
      txt.setAttribute("font-weight", "800");
      txt.setAttribute("font-size", Math.round(bw * 0.44));
      txt.textContent = owner === "red" ? rInit : bInit;
      svg.appendChild(txt);
    }
  }
  prevDotsBoxes = DG.boxes.slice();

  function drawEdge(x1, y1, x2, y2, owner, isLast) {
    if (isLast) {
      var glow = document.createElementNS(SVGNS, "line");
      glow.setAttribute("x1", x1); glow.setAttribute("y1", y1);
      glow.setAttribute("x2", x2); glow.setAttribute("y2", y2);
      glow.setAttribute("stroke", owner === "red" ? "#ef4756" : "#38a8e0");
      glow.setAttribute("stroke-opacity", "0.35");
      glow.setAttribute("stroke-width", "16"); glow.setAttribute("stroke-linecap", "round");
      svg.appendChild(glow);
    }
    var ln = document.createElementNS(SVGNS, "line");
    ln.setAttribute("x1", x1); ln.setAttribute("y1", y1);
    ln.setAttribute("x2", x2); ln.setAttribute("y2", y2);
    ln.setAttribute("stroke", owner === "red" ? "#ef4756" : "#38a8e0");
    ln.setAttribute("stroke-width", sz === 5 ? "7" : "8");
    ln.setAttribute("stroke-linecap", "round");
    svg.appendChild(ln);
  }
  var r, c, idx;
  for (r = 0; r <= sz; r++) for (c = 0; c < sz; c++) {
    idx = hIdx(r, c, sz);
    if (DG.h[idx]) {
      var isLastH = DG.lastEdge && DG.lastEdge.type === "h" && DG.lastEdge.idx === idx;
      drawEdge(dp(c), dp(r), dp(c + 1), dp(r), DG.h[idx], isLastH);
    }
  }
  for (r = 0; r < sz; r++) for (c = 0; c <= sz; c++) {
    idx = vIdx(r, c, sz);
    if (DG.v[idx]) {
      var isLastV = DG.lastEdge && DG.lastEdge.type === "v" && DG.lastEdge.idx === idx;
      drawEdge(dp(c), dp(r), dp(c), dp(r + 1), DG.v[idx], isLastV);
    }
  }

  function hitEdge(x1, y1, x2, y2, type, edgeIdx) {
    var guide = document.createElementNS(SVGNS, "line");
    guide.setAttribute("x1", x1); guide.setAttribute("y1", y1);
    guide.setAttribute("x2", x2); guide.setAttribute("y2", y2);
    guide.setAttribute("stroke", "var(--dots-guide)");
    guide.setAttribute("stroke-width", "3"); guide.setAttribute("stroke-linecap", "round");
    guide.setAttribute("stroke-dasharray", "2 7");
    svg.appendChild(guide);
    var hit = document.createElementNS(SVGNS, "line");
    hit.setAttribute("x1", x1); hit.setAttribute("y1", y1);
    hit.setAttribute("x2", x2); hit.setAttribute("y2", y2);
    hit.setAttribute("stroke", "transparent"); hit.setAttribute("stroke-width", sz === 5 ? "24" : "30");
    hit.setAttribute("stroke-linecap", "round");
    if (can) {
      hit.style.cursor = "pointer";
      hit.addEventListener("click", function () { doClaim(type, edgeIdx, false); });
    }
    svg.appendChild(hit);
  }
  for (r = 0; r <= sz; r++) for (c = 0; c < sz; c++) {
    idx = hIdx(r, c, sz);
    if (!DG.h[idx]) hitEdge(dp(c), dp(r), dp(c + 1), dp(r), "h", idx);
  }
  for (r = 0; r < sz; r++) for (c = 0; c <= sz; c++) {
    idx = vIdx(r, c, sz);
    if (!DG.v[idx]) hitEdge(dp(c), dp(r), dp(c), dp(r + 1), "v", idx);
  }

  var dotR = sz === 5 ? 8.5 : 10;
  for (r = 0; r <= sz; r++) for (c = 0; c <= sz; c++) {
    var cir = document.createElementNS(SVGNS, "circle");
    cir.setAttribute("cx", dp(c)); cir.setAttribute("cy", dp(r));
    cir.setAttribute("r", dotR);
    cir.setAttribute("fill", "var(--dots-dot)");
    cir.setAttribute("stroke", "var(--surface)"); cir.setAttribute("stroke-width", "2.2");
    svg.appendChild(cir);
  }
  dotsBoardEl.appendChild(svg);
}

var dotsBannerEl = document.getElementById("dots-banner");
var dotsLogEl = document.getElementById("dots-log");
var dotsOverlay = document.getElementById("win-overlay-dots");

function syncDotsUI() {
  var total = (DG.size || 4) * (DG.size || 4);
  document.getElementById("dots-name-red").textContent = DG.names.red || "Player 1";
  document.getElementById("dots-name-blue").textContent = DG.names.blue || "Player 2";
  var sr = DG.boxes.filter(function (x) { return x === "red"; }).length;
  var sb = DG.boxes.filter(function (x) { return x === "blue"; }).length;
  DG.scores = { red: sr, blue: sb };
  document.getElementById("dots-meta-red").textContent = sr + (sr === 1 ? " box" : " boxes");
  document.getElementById("dots-meta-blue").textContent = sb + (sb === 1 ? " box" : " boxes");
  var sRedEl = document.getElementById("dots-score-red");
  var sBlueEl = document.getElementById("dots-score-blue");
  sRedEl.textContent = (DG.names.red || "Red") + " · " + sr;
  sBlueEl.textContent = (DG.names.blue || "Blue") + " · " + sb;
  sRedEl.classList.toggle("active-turn", !DG.over && DG.turn === "red");
  sBlueEl.classList.toggle("active-turn", !DG.over && DG.turn === "blue");
  ["red", "blue"].forEach(function (pl) {
    var card = document.getElementById("dots-pcard-" + pl);
    card.className = "pcard" + (DG.turn === pl && !DG.over ? " turn-" + pl : " dim");
  });
  var filled = sr + sb;
  dotsBannerEl.className = "banner " + (DG.over ? "" : DG.turn);
  if (mode === "live" && !dotsRoomReady()) {
    dotsBannerEl.textContent = myRole === "red"
      ? "Waiting for opponent — share the invite below."
      : "Joining the room…";
  } else if (DG.over) {
    dotsBannerEl.textContent = DG.winner === "draw"
      ? "It's a draw — " + sr + " boxes each!"
      : "🏆 " + DG.names[DG.winner] + " wins " + Math.max(sr, sb) + "–" + Math.min(sr, sb) + "!";
  } else if (mode === "bot" && DG.turn === "blue") {
    dotsBannerEl.textContent = "🤖 Tiny Bot is thinking…";
  } else if (!dotsCanPlay()) {
    dotsBannerEl.textContent = DG.names[DG.turn] + " is playing…";
  } else {
    dotsBannerEl.textContent = (mode === "hotseat" ? DG.names[DG.turn] + " — " : "") +
      "tap a line (" + filled + "/" + total + " boxes)";
  }
  var invitePanel = document.getElementById("dots-invite-panel");
  var showInvite = mode === "live" && myRole === "red" && !dotsRoomReady() && !DG.over;
  invitePanel.classList.toggle("show", !!showInvite);
  if (showInvite) document.getElementById("dots-invite-code").textContent = roomCode || "····";
  dotsLogEl.textContent = DG.msg || "";
  renderDots();
  if (DG.over) showDotsWin();
  else dotsOverlay.classList.remove("show");
}

function commitDots(extraMsg) {
  if (extraMsg) DG.msg = extraMsg;
  if (mode === "live" && roomRef) {
    roomRef.child("game").set(DG).catch(function () {});
  }
  syncDotsUI();
  if (mode === "bot" && activeGame === "dots" && !DG.over && DG.turn === "blue") {
    regTimer(runDotsBotTurn, 420);
  }
}

function edgeTouchingBoxes(type, idx, sz) {
  var list = [];
  if (type === "h") {
    var hr = Math.floor(idx / sz), hc = idx % sz;
    if (hr > 0) list.push([hr - 1, hc]);
    if (hr < sz) list.push([hr, hc]);
  } else {
    var vr = Math.floor(idx / (sz + 1)), vc = idx % (sz + 1);
    if (vc > 0) list.push([vr, vc - 1]);
    if (vc < sz) list.push([vr, vc]);
  }
  return list;
}

function estimateDotsChainGift(g, firstEdge) {
  var sz = g.size || 4;
  var simH = g.h.slice(), simV = g.v.slice();
  if (firstEdge.type === "h") simH[firstEdge.idx] = "blue";
  else simV[firstEdge.idx] = "blue";
  var given = 0, progressed = true;
  while (progressed) {
    progressed = false;
    for (var br = 0; br < sz; br++) {
      for (var bc = 0; bc < sz; bc++) {
        var sides = [
          { t: "h", i: hIdx(br, bc, sz), on: !!simH[hIdx(br, bc, sz)] },
          { t: "h", i: hIdx(br + 1, bc, sz), on: !!simH[hIdx(br + 1, bc, sz)] },
          { t: "v", i: vIdx(br, bc, sz), on: !!simV[vIdx(br, bc, sz)] },
          { t: "v", i: vIdx(br, bc + 1, sz), on: !!simV[vIdx(br, bc + 1, sz)] }
        ];
        var open = sides.filter(function (s) { return !s.on; });
        if (open.length === 1) {
          if (open[0].t === "h") simH[open[0].i] = "red";
          else simV[open[0].i] = "red";
          given++;
          progressed = true;
        }
      }
    }
  }
  return given;
}

function runDotsBotTurn() {
  if (activeGame !== "dots" || mode !== "bot" || DG.over || DG.turn !== "blue") return;
  var sz = DG.size || 4;
  var moves = [];
  for (var i = 0; i < DG.h.length; i++) if (!DG.h[i]) moves.push({ type: "h", idx: i });
  for (var k = 0; k < DG.v.length; k++) if (!DG.v[k]) moves.push({ type: "v", idx: k });
  if (!moves.length) return;

  var scoring = [], safe = [], risky = [];
  moves.forEach(function (m) {
    var boxes = edgeTouchingBoxes(m.type, m.idx, sz);
    var completes = false, createsThree = false;
    boxes.forEach(function (b) {
      var sides = boxSidesCount(b[0], b[1], DG);
      if (sides === 3) completes = true;
      else if (sides === 2) createsThree = true;
    });
    if (completes) scoring.push(m);
    else if (!createsThree) safe.push(m);
    else risky.push(m);
  });

  var pick;
  if (scoring.length) {
    pick = scoring[cryptoInt(scoring.length)];
  } else if (safe.length) {
    pick = safe[cryptoInt(safe.length)];
  } else {
    var minGift = 999, bestRisky = [];
    risky.forEach(function (m) {
      var gift = estimateDotsChainGift(DG, m);
      if (gift < minGift) { minGift = gift; bestRisky = [m]; }
      else if (gift === minGift) bestRisky.push(m);
    });
    pick = bestRisky[cryptoInt(bestRisky.length)];
  }
  doClaim(pick.type, pick.idx, true);
}

function doClaim(type, idx, isBot) {
  if (DG.over) return;
  if (!isBot && !dotsCanPlay()) return;
  if (type === "h") { if (DG.h[idx]) return; } else { if (DG.v[idx]) return; }
  var sz = DG.size || 4, total = sz * sz;
  var me = DG.turn;
  if (type === "h") DG.h[idx] = me; else DG.v[idx] = me;
  DG.lastEdge = { type: type, idx: idx };
  haptic("move");

  var candidates = edgeTouchingBoxes(type, idx, sz);
  var scored = 0;
  candidates.forEach(function (b) {
    var bi = boxIdx(b[0], b[1], sz);
    if (!DG.boxes[bi] && boxSidesCount(b[0], b[1], DG) === 4) { DG.boxes[bi] = me; scored++; }
  });
  var sr = DG.boxes.filter(function (x) { return x === "red"; }).length;
  var sb = DG.boxes.filter(function (x) { return x === "blue"; }).length;
  DG.scores = { red: sr, blue: sb };
  if (sr + sb >= total) {
    DG.over = true;
    DG.winner = sr > sb ? "red" : (sb > sr ? "blue" : "draw");
    haptic("win"); sfx("win");
    if (DG.winner !== "draw") launchConfetti();
    commitDots(DG.winner === "draw"
      ? "All " + total + " boxes filled — draw at " + sr + " each!"
      : DG.names[DG.winner] + " wins " + Math.max(sr, sb) + "–" + Math.min(sr, sb) + "!");
    return;
  }
  if (scored > 0) {
    sfx("box");
    commitDots(DG.names[me] + " closed " + (scored === 1 ? "a box" : scored + " boxes") + "! Goes again.");
  } else {
    sfx("line");
    DG.turn = dotsOther(me);
    commitDots(DG.names[me] + " drew a line. " + DG.names[DG.turn] + " to play.");
  }
}

function showDotsWin() {
  var sz = DG.size || 4, total = sz * sz;
  var sr = DG.boxes.filter(function (x) { return x === "red"; }).length;
  var sb = DG.boxes.filter(function (x) { return x === "blue"; }).length;
  if (DG.winner === "draw") {
    document.getElementById("dots-win-title").textContent = "It's a draw!";
    document.getElementById("dots-win-sub").textContent = "All " + total + " boxes filled — " + sr + " boxes each.";
  } else {
    document.getElementById("dots-win-title").textContent = DG.names[DG.winner] + " wins! 🎉";
    document.getElementById("dots-win-sub").textContent = DG.names.red + " " + sr + " – " + sb + " " + DG.names.blue + ".";
  }
  dotsOverlay.classList.add("show");
}
document.getElementById("btn-dots-again").addEventListener("click", function () {
  dotsOverlay.classList.remove("show");
  confettiLayer.innerHTML = "";
  prevDotsBoxes = [];
  var ng = freshDots(DG.names.red, DG.names.blue, DG.size || 4);
  ng.msg = "New game — " + ng.names.red + " starts.";
  DG = ng; commitDots(ng.msg);
});
document.getElementById("btn-dots-menu").addEventListener("click", leaveGame);
document.getElementById("btn-dots-leave").addEventListener("click", leaveGame);

function enterGameDots(roleLabel) {
  activeGame = "dots";
  prevDotsBoxes = DG.boxes.slice();
  setRoomChip("dots-room-chip", roomCode, roleLabel);
  syncReactBars();
  showScreen("dots-game");
  syncDotsUI();
}
document.getElementById("btn-dots-hotseat").addEventListener("click", function () {
  var names = readLobbyNames("dots", "Player 2");
  mode = "hotseat"; myRole = null; roomCode = null;
  DG = freshDots(names[0], names[1], selectedDotsSize);
  DG.msg = DG.names.red + " starts — tap a line between two dots.";
  enterGameDots("Pass-and-play · " + selectedDotsSize + "×" + selectedDotsSize);
});
document.getElementById("btn-dots-bot").addEventListener("click", function () {
  var names = readLobbyNames("dots", "Tiny Bot");
  mode = "bot"; myRole = null; roomCode = null;
  DG = freshDots(names[0], "Tiny Bot 🤖", selectedDotsSize);
  DG.msg = DG.names.red + " vs Tiny Bot — tap any dashed line!";
  enterGameDots("Solo vs Bot · " + selectedDotsSize + "×" + selectedDotsSize);
});
document.getElementById("btn-dots-create").addEventListener("click", function () {
  setJoinErr("");
  if (!LIVE_READY || !db) {
    document.getElementById("dots-live-notice").classList.add("show");
    setJoinErr("Live rooms are offline right now — try vs Bot or pass-and-play.");
    return;
  }
  var code = genCode();
  roomCode = code; myRole = "red"; mode = "live";
  roomRef = db.ref("rooms/" + code);
  DG = freshDots(localName, "Waiting…", selectedDotsSize);
  DG.msg = "Room created — share the invite in your group!";
  roomRef.set({
    createdAt: Date.now(), gameType: "dots",
    players: { red: { name: localName, id: localClientId } },
    game: DG
  }).then(function () {
    enterGameDots("you are Red");
    watchRoom();
  }).catch(function () { setJoinErr("Could not create room. Check connection."); });
});
document.getElementById("btn-dots-invite").addEventListener("click", function () { shareInvite("Dots and Boxes"); });
document.getElementById("btn-dots-copy-invite").addEventListener("click", function () {
  copyText(inviteMessage("Dots and Boxes"), "Invite copied!", document.getElementById("dots-invite-note"));
});
document.getElementById("wrap-dots-invite-code").addEventListener("click", function () {
  if (roomCode) copyText(roomCode, "Code " + roomCode + " copied!");
});

/* =====================================================================
   GAME 3: TIC TAC TOE (Classic + Infinite 3-Mark Twist + Minimax Bot)
   ===================================================================== */
var TTT_LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
var selectedTttVariant = "classic";
var selectedTttDiff = "smart";

document.querySelectorAll("#ttt-variant-seg button").forEach(function (btn) {
  btn.addEventListener("click", function () {
    selectedTttVariant = btn.getAttribute("data-var") || "classic";
    document.querySelectorAll("#ttt-variant-seg button").forEach(function (b) {
      b.classList.toggle("active", b === btn);
    });
  });
});
document.querySelectorAll("#ttt-bot-diff-seg button").forEach(function (btn) {
  btn.addEventListener("click", function () {
    selectedTttDiff = btn.getAttribute("data-diff") || "smart";
    document.querySelectorAll("#ttt-bot-diff-seg button").forEach(function (b) {
      b.classList.toggle("active", b === btn);
    });
  });
});

function freshTtt(nameRed, nameYellow, variant, starter) {
  var st = starter || "red";
  return {
    variant: variant || "classic",
    names: { red: nameRed, yellow: nameYellow },
    board: ["","","","","","","","",""],
    queue: { red: [], yellow: [] },
    starter: st,
    turn: st,
    winner: "",
    winLine: [],
    over: false,
    draw: false,
    lastIdx: -1,
    scores: { red: 0, yellow: 0, draws: 0 },
    msg: ""
  };
}
var TG = freshTtt(localName, "Player 2", "classic", "red");
var prevBoardSnap = ["","","","","","","","",""];

function normTtt(g) {
  var out = freshTtt("Player 1", "Player 2", (g && g.variant) || "classic", (g && g.starter) || "red");
  if (!g) return out;
  if (g.names) { out.names.red = g.names.red || out.names.red; out.names.yellow = g.names.yellow || out.names.yellow; }
  if (g.board) for (var i = 0; i < 9; i++) out.board[i] = g.board[i] || "";
  if (g.queue) {
    out.queue.red = Array.isArray(g.queue.red) ? g.queue.red.slice() : [];
    out.queue.yellow = Array.isArray(g.queue.yellow) ? g.queue.yellow.slice() : [];
  }
  out.turn = g.turn || out.starter;
  out.winner = g.winner || "";
  if (g.winLine) for (var j = 0; j < g.winLine.length && j < 3; j++) out.winLine.push(g.winLine[j]);
  out.over = !!g.over;
  out.draw = !!g.draw;
  out.lastIdx = (typeof g.lastIdx === "number") ? g.lastIdx : -1;
  if (g.scores) {
    out.scores.red = g.scores.red || 0;
    out.scores.yellow = g.scores.yellow || 0;
    out.scores.draws = g.scores.draws || 0;
  }
  out.msg = g.msg || "";
  return out;
}
function tttOther(pl) { return pl === "red" ? "yellow" : "red"; }
function tttMark(pl) { return pl === "red" ? "X" : "O"; }
function tttRoomReady() {
  return !!(TG.names.red && TG.names.yellow && TG.names.yellow !== "Waiting…");
}
function tttCanPlay() {
  if (TG.over) return false;
  if (mode === "bot") return TG.turn === "red";
  if (mode === "live") {
    if (!tttRoomReady()) return false;
    return myRole === TG.turn;
  }
  return true;
}
function tttWinLineOnBoard(board, pl) {
  for (var i = 0; i < TTT_LINES.length; i++) {
    var L = TTT_LINES[i];
    if (board[L[0]] === pl && board[L[1]] === pl && board[L[2]] === pl) return L;
  }
  return null;
}

var tttBoardEl = document.getElementById("ttt-board");
var tttWinSvg = document.getElementById("ttt-win-svg");
function makeMarkSvg(owner, animate) {
  var svg = document.createElementNS(SVGNS, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  var cls = "ttt-stroke" + (animate ? "" : " no-anim");
  if (owner === "red") {
    var l1 = document.createElementNS(SVGNS, "line");
    l1.setAttribute("x1", "16"); l1.setAttribute("y1", "16"); l1.setAttribute("x2", "84"); l1.setAttribute("y2", "84");
    l1.setAttribute("stroke", "var(--red)"); l1.setAttribute("class", cls);
    var l2 = document.createElementNS(SVGNS, "line");
    l2.setAttribute("x1", "84"); l2.setAttribute("y1", "16"); l2.setAttribute("x2", "16"); l2.setAttribute("y2", "84");
    l2.setAttribute("stroke", "var(--red)"); l2.setAttribute("class", cls);
    svg.appendChild(l1); svg.appendChild(l2);
  } else {
    var cir = document.createElementNS(SVGNS, "circle");
    cir.setAttribute("cx", "50"); cir.setAttribute("cy", "50"); cir.setAttribute("r", "34");
    cir.setAttribute("stroke", "var(--yellow)"); cir.setAttribute("class", cls);
    svg.appendChild(cir);
  }
  return svg;
}
function renderTttWinLine() {
  tttWinSvg.innerHTML = "";
  if (!TG.over || TG.draw || TG.winLine.length !== 3) return;
  var a = TG.winLine[0], c = TG.winLine[2];
  function centerOf(idx) {
    var col = idx % 3, row = Math.floor(idx / 3);
    return [50 + col * 100, 50 + row * 100];
  }
  var p1 = centerOf(a), p2 = centerOf(c);
  var ln = document.createElementNS(SVGNS, "line");
  ln.setAttribute("x1", p1[0]); ln.setAttribute("y1", p1[1]);
  ln.setAttribute("x2", p2[0]); ln.setAttribute("y2", p2[1]);
  ln.setAttribute("stroke", TG.winner === "red" ? "var(--red)" : "var(--yellow)");
  ln.setAttribute("class", "ttt-strike");
  tttWinSvg.appendChild(ln);
}

function renderTtt() {
  tttBoardEl.innerHTML = "";
  var can = tttCanPlay();
  var fadingIdx = -1;
  if (TG.variant === "infinite" && !TG.over && TG.queue[TG.turn] && TG.queue[TG.turn].length >= 3) {
    fadingIdx = TG.queue[TG.turn][0];
  }
  for (var i = 0; i < 9; i++) {
    (function (idx) {
      var cell = document.createElement("button");
      cell.type = "button";
      var owner = TG.board[idx];
      var inWin = TG.winLine.indexOf(idx) !== -1;
      cell.className = "ttt-cell" +
        (inWin && owner ? " win-" + (owner === "red" ? "x" : "o") : "") +
        (idx === fadingIdx ? " fading" : "") +
        (!owner && can ? " playable" : "");
      if (owner) {
        var justPlaced = (idx === TG.lastIdx && prevBoardSnap[idx] !== owner);
        cell.appendChild(makeMarkSvg(owner, justPlaced));
      }
      cell.setAttribute("aria-label", "Square " + (idx + 1) + (owner ? ", " + tttMark(owner) : ", empty"));
      if (owner || !can) cell.disabled = true;
      else cell.addEventListener("click", function () { doTttMove(idx, false); });
      tttBoardEl.appendChild(cell);
    })(i);
  }
  prevBoardSnap = TG.board.slice();
  renderTttWinLine();
}

var tttBannerEl = document.getElementById("ttt-banner");
var tttLogEl = document.getElementById("ttt-log");
var tttOverlay = document.getElementById("win-overlay-ttt");

function syncTttUI() {
  document.getElementById("ttt-name-red").textContent = TG.names.red || "Player 1";
  document.getElementById("ttt-name-yellow").textContent = TG.names.yellow || "Player 2";
  document.getElementById("ttt-meta-red").textContent =
    "Plays X · " + TG.scores.red + (TG.scores.red === 1 ? " win" : " wins");
  document.getElementById("ttt-meta-yellow").textContent =
    "Plays O · " + TG.scores.yellow + (TG.scores.yellow === 1 ? " win" : " wins");
  document.getElementById("ttt-score-red").textContent = "X · " + TG.scores.red;
  document.getElementById("ttt-score-draws").textContent = "Draws · " + (TG.scores.draws || 0);
  document.getElementById("ttt-score-yellow").textContent = "O · " + TG.scores.yellow;
  document.getElementById("ttt-mode-pill").textContent =
    TG.variant === "infinite" ? "Infinite Mode · 3 marks max (dashed mark vanishes next)" : "Classic 3×3 Mode";

  ["red", "yellow"].forEach(function (pl) {
    var card = document.getElementById("ttt-pcard-" + pl);
    card.className = "pcard" + (TG.turn === pl && !TG.over ? " turn-" + pl : " dim");
  });
  tttBannerEl.className = "banner " + (TG.over ? "" : TG.turn);
  if (mode === "live" && !tttRoomReady()) {
    tttBannerEl.textContent = myRole === "red"
      ? "Waiting for opponent — share the invite below."
      : "Joining the room…";
  } else if (TG.over) {
    tttBannerEl.textContent = TG.draw
      ? "It's a draw — no line this round."
      : "🏆 " + TG.names[TG.winner] + " (" + tttMark(TG.winner) + ") wins!";
  } else if (mode === "bot" && TG.turn === "yellow") {
    tttBannerEl.textContent = "🤖 Tiny Bot is thinking…";
  } else if (!tttCanPlay()) {
    tttBannerEl.textContent = TG.names[TG.turn] + " (" + tttMark(TG.turn) + ") is playing…";
  } else {
    tttBannerEl.textContent = (mode === "hotseat" ? TG.names[TG.turn] + " — " : "") +
      "tap a square for " + tttMark(TG.turn) + ".";
  }
  var invitePanel = document.getElementById("ttt-invite-panel");
  var showInvite = mode === "live" && myRole === "red" && !tttRoomReady() && !TG.over;
  invitePanel.classList.toggle("show", !!showInvite);
  if (showInvite) document.getElementById("ttt-invite-code").textContent = roomCode || "····";
  tttLogEl.textContent = TG.msg || "";
  renderTtt();
  if (TG.over) showTttWin();
  else tttOverlay.classList.remove("show");
}

function commitTtt(extraMsg) {
  if (extraMsg) TG.msg = extraMsg;
  if (mode === "live" && roomRef) {
    roomRef.child("game").set(TG).catch(function () {});
  }
  syncTttUI();
  if (mode === "bot" && activeGame === "ttt" && !TG.over && TG.turn === "yellow") {
    regTimer(runTttBotTurn, 420);
  }
}

function minimaxClassic(board, isMax, depth) {
  if (tttWinLineOnBoard(board, "yellow")) return 10 - depth;
  if (tttWinLineOnBoard(board, "red")) return depth - 10;
  var empty = [];
  for (var i = 0; i < 9; i++) if (!board[i]) empty.push(i);
  if (!empty.length) return 0;
  var best = isMax ? -99 : 99;
  for (var k = 0; k < empty.length; k++) {
    var idx = empty[k];
    board[idx] = isMax ? "yellow" : "red";
    var score = minimaxClassic(board, !isMax, depth + 1);
    board[idx] = "";
    if (isMax) { if (score > best) best = score; }
    else { if (score < best) best = score; }
  }
  return best;
}

function simTttInf(board, q, pl, idx) {
  var nb = board.slice(), nq = { red: q.red.slice(), yellow: q.yellow.slice() };
  if (nq[pl].length >= 3) {
    var rm = nq[pl].shift();
    nb[rm] = "";
  }
  nb[idx] = pl;
  nq[pl].push(idx);
  return { b: nb, q: nq };
}

function minimaxInfinite(board, q, isMax, depth, maxDepth) {
  if (tttWinLineOnBoard(board, "yellow")) return 100 - depth;
  if (tttWinLineOnBoard(board, "red")) return depth - 100;
  if (depth >= maxDepth) {
    var score = 0;
    if (board[4] === "yellow") score += 4;
    else if (board[4] === "red") score -= 4;
    return score;
  }
  var pl = isMax ? "yellow" : "red";
  var empty = [];
  for (var i = 0; i < 9; i++) if (!board[i]) empty.push(i);
  var best = isMax ? -999 : 999;
  for (var k = 0; k < empty.length; k++) {
    var s = simTttInf(board, q, pl, empty[k]);
    var sc = minimaxInfinite(s.b, s.q, !isMax, depth + 1, maxDepth);
    if (isMax) { if (sc > best) best = sc; }
    else { if (sc < best) best = sc; }
  }
  return best;
}

function pickTttBotMove() {
  var empty = [];
  for (var i = 0; i < 9; i++) if (!TG.board[i]) empty.push(i);
  if (!empty.length) return -1;
  if (selectedTttDiff === "casual" && cryptoInt(100) < 45) {
    return empty[cryptoInt(empty.length)];
  }

  if (TG.variant === "classic") {
    var bestScore = -99, bestMoves = [];
    for (var k = 0; k < empty.length; k++) {
      var idx = empty[k];
      var copy = TG.board.slice();
      copy[idx] = "yellow";
      var sc = minimaxClassic(copy, false, 0);
      if (sc > bestScore) { bestScore = sc; bestMoves = [idx]; }
      else if (sc === bestScore) bestMoves.push(idx);
    }
    return bestMoves[cryptoInt(bestMoves.length)];
  }

  /* Infinite mode: depth-4 minimax ensures oldest-mark removal doesn't expose a win */
  var infBest = -999, infMoves = [];
  for (var m = 0; m < empty.length; m++) {
    var s = simTttInf(TG.board, TG.queue, "yellow", empty[m]);
    var val = minimaxInfinite(s.b, s.q, false, 1, 4);
    if (val > infBest) { infBest = val; infMoves = [empty[m]]; }
    else if (val === infBest) infMoves.push(empty[m]);
  }
  return infMoves[cryptoInt(infMoves.length)];
}

function runTttBotTurn() {
  if (activeGame !== "ttt" || mode !== "bot" || TG.over || TG.turn !== "yellow") return;
  var idx = pickTttBotMove();
  if (idx !== -1) doTttMove(idx, true);
}

function doTttMove(idx, isBot) {
  if (TG.over || TG.board[idx]) return;
  if (!isBot && !tttCanPlay()) return;
  var me = TG.turn;
  if (TG.variant === "infinite") {
    if (!TG.queue[me]) TG.queue[me] = [];
    if (TG.queue[me].length >= 3) {
      var oldIdx = TG.queue[me].shift();
      TG.board[oldIdx] = "";
    }
    TG.queue[me].push(idx);
  }
  TG.board[idx] = me;
  TG.lastIdx = idx;
  haptic("move"); sfx("mark");

  var line = tttWinLineOnBoard(TG.board, me);
  if (line) {
    TG.winner = me; TG.winLine = line; TG.over = true;
    TG.scores[me] += 1;
    haptic("win"); sfx("win"); launchConfetti();
    commitTtt(TG.names[me] + " got three " + tttMark(me) + "s in a row!");
    return;
  }
  if (TG.variant === "classic" && TG.board.every(function (c) { return !!c; })) {
    TG.over = true; TG.draw = true;
    TG.scores.draws = (TG.scores.draws || 0) + 1;
    commitTtt("All squares filled — it's a draw.");
    return;
  }
  TG.turn = tttOther(me);
  commitTtt(TG.names[me] + " played " + tttMark(me) + ". " + TG.names[TG.turn] + " to play.");
}

function showTttWin() {
  if (TG.draw) {
    document.getElementById("ttt-win-title").textContent = "It's a draw!";
    document.getElementById("ttt-win-sub").textContent = "Score: " +
      TG.scores.red + " – " + TG.scores.yellow + " (Draws: " + (TG.scores.draws || 0) + ").";
  } else {
    document.getElementById("ttt-win-title").textContent = TG.names[TG.winner] + " wins! 🎉";
    document.getElementById("ttt-win-sub").textContent = "Three " + tttMark(TG.winner) +
      "s in a row. Score: " + TG.names.red + " " + TG.scores.red + " – " +
      TG.scores.yellow + " " + TG.names.yellow + ".";
  }
  tttOverlay.classList.add("show");
}
document.getElementById("btn-ttt-again").addEventListener("click", function () {
  tttOverlay.classList.remove("show");
  confettiLayer.innerHTML = "";
  var nextStarter = tttOther(TG.starter || "red");
  var ng = freshTtt(TG.names.red, TG.names.yellow, TG.variant, nextStarter);
  ng.scores = { red: TG.scores.red, yellow: TG.scores.yellow, draws: TG.scores.draws || 0 };
  ng.msg = "New round — " + ng.names[nextStarter] + " (" + tttMark(nextStarter) + ") starts!";
  prevBoardSnap = ["","","","","","","","",""];
  TG = ng; commitTtt(ng.msg);
  if (mode === "bot" && nextStarter === "yellow") regTimer(runTttBotTurn, 480);
});
document.getElementById("btn-ttt-menu").addEventListener("click", leaveGame);
document.getElementById("btn-ttt-leave").addEventListener("click", leaveGame);

function enterGameTtt(roleLabel) {
  activeGame = "ttt";
  prevBoardSnap = TG.board.slice();
  setRoomChip("ttt-room-chip", roomCode, roleLabel);
  syncReactBars();
  showScreen("ttt-game");
  syncTttUI();
}
document.getElementById("btn-ttt-hotseat").addEventListener("click", function () {
  var names = readLobbyNames("ttt", "Player 2");
  mode = "hotseat"; myRole = null; roomCode = null;
  TG = freshTtt(names[0], names[1], selectedTttVariant, "red");
  TG.msg = TG.names.red + " starts — X goes first.";
  enterGameTtt("Pass-and-play");
});
document.getElementById("btn-ttt-bot").addEventListener("click", function () {
  var names = readLobbyNames("ttt", "Tiny Bot");
  mode = "bot"; myRole = null; roomCode = null;
  TG = freshTtt(names[0], "Tiny Bot 🤖", selectedTttVariant, "red");
  TG.msg = TG.names.red + " vs Tiny Bot — tap any square!";
  enterGameTtt("Solo vs Bot (" + selectedTttDiff + ")");
});
document.getElementById("btn-ttt-create").addEventListener("click", function () {
  setJoinErr("");
  if (!LIVE_READY || !db) {
    document.getElementById("ttt-live-notice").classList.add("show");
    setJoinErr("Live rooms are offline right now — try vs Bot or pass-and-play.");
    return;
  }
  var code = genCode();
  roomCode = code; myRole = "red"; mode = "live";
  roomRef = db.ref("rooms/" + code);
  TG = freshTtt(localName, "Waiting…", selectedTttVariant, "red");
  TG.msg = "Room created — share the invite in your group!";
  roomRef.set({
    createdAt: Date.now(), gameType: "ttt",
    players: { red: { name: localName, id: localClientId } },
    game: TG
  }).then(function () {
    enterGameTtt("you are X (Red)");
    watchRoom();
  }).catch(function () { setJoinErr("Could not create room. Check connection."); });
});
document.getElementById("btn-ttt-invite").addEventListener("click", function () { shareInvite("Tic Tac Toe"); });
document.getElementById("btn-ttt-copy-invite").addEventListener("click", function () {
  copyText(inviteMessage("Tic Tac Toe"), "Invite copied!", document.getElementById("ttt-invite-note"));
});
document.getElementById("wrap-ttt-invite-code").addEventListener("click", function () {
  if (roomCode) copyText(roomCode, "Code " + roomCode + " copied!");
});

/* =====================================================================
   GAME 4: CHECKERS (8x8, mandatory jumps, multi-jump chains, Smart Bot)
   ===================================================================== */
var selectedChkDiff = "smart";
document.querySelectorAll("#chk-bot-diff-seg button").forEach(function (btn) {
  btn.addEventListener("click", function () {
    selectedChkDiff = btn.getAttribute("data-diff") || "smart";
    document.querySelectorAll("#chk-bot-diff-seg button").forEach(function (b) {
      b.classList.toggle("active", b === btn);
    });
  });
});

function freshChk(nameRed, nameBlack) {
  var b = [];
  for (var r = 0; r < 8; r++) {
    for (var c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) {
        if (r < 3) b.push("b");
        else if (r > 4) b.push("r");
        else b.push("");
      } else b.push("");
    }
  }
  return {
    names: { red: nameRed, black: nameBlack },
    board: b,
    turn: "red",
    mustJumpIdx: -1,
    lastFrom: -1,
    lastTo: -1,
    quiet: 0,
    winner: "",
    over: false,
    draw: false,
    msg: ""
  };
}
var CG = freshChk(localName, "Player 2");
var chkSelectedIdx = -1;

function normChk(g) {
  var out = freshChk("Player 1", "Player 2");
  if (!g) return out;
  if (g.names) { out.names.red = g.names.red || out.names.red; out.names.black = g.names.black || out.names.black; }
  if (g.board) for (var i = 0; i < 64; i++) out.board[i] = g.board[i] || "";
  out.turn = g.turn || "red";
  out.mustJumpIdx = (typeof g.mustJumpIdx === "number") ? g.mustJumpIdx : -1;
  out.lastFrom = (typeof g.lastFrom === "number") ? g.lastFrom : -1;
  out.lastTo = (typeof g.lastTo === "number") ? g.lastTo : -1;
  out.quiet = g.quiet || 0;
  out.winner = g.winner || "";
  out.over = !!g.over;
  out.draw = !!g.draw;
  out.msg = g.msg || "";
  return out;
}
function chkOther(pl) { return pl === "red" ? "black" : "red"; }
function chkOwner(p) { return (p === "r" || p === "R") ? "red" : ((p === "b" || p === "B") ? "black" : ""); }
function chkIsKing(p) { return p === "R" || p === "B"; }
function chkDirs(p) {
  if (p === "r") return [[-1,-1],[-1,1]];
  if (p === "b") return [[1,-1],[1,1]];
  return [[-1,-1],[-1,1],[1,-1],[1,1]];
}
function chkCapturesFrom(board, idx) {
  var p = board[idx];
  if (!p) return [];
  var me = chkOwner(p), r = Math.floor(idx / 8), c = idx % 8, out = [];
  chkDirs(p).forEach(function (d) {
    var mr = r + d[0], mc = c + d[1];
    var tr = r + d[0] * 2, tc = c + d[1] * 2;
    if (tr >= 0 && tr < 8 && tc >= 0 && tc < 8) {
      var mid = mr * 8 + mc, to = tr * 8 + tc;
      if (chkOwner(board[mid]) === chkOther(me) && !board[to]) {
        out.push({ from: idx, to: to, cap: mid });
      }
    }
  });
  return out;
}
function chkSimpleFrom(board, idx) {
  var p = board[idx];
  if (!p) return [];
  var r = Math.floor(idx / 8), c = idx % 8, out = [];
  chkDirs(p).forEach(function (d) {
    var tr = r + d[0], tc = c + d[1];
    if (tr >= 0 && tr < 8 && tc >= 0 && tc < 8) {
      var to = tr * 8 + tc;
      if (!board[to]) out.push({ from: idx, to: to, cap: -1 });
    }
  });
  return out;
}
function chkAllMoves(board, player, mustJumpIdx) {
  if (typeof mustJumpIdx === "number" && mustJumpIdx >= 0) {
    return chkCapturesFrom(board, mustJumpIdx);
  }
  var caps = [], simples = [];
  for (var i = 0; i < 64; i++) {
    if (chkOwner(board[i]) !== player) continue;
    var cs = chkCapturesFrom(board, i);
    for (var j = 0; j < cs.length; j++) caps.push(cs[j]);
  }
  if (caps.length) return caps;
  for (var k = 0; k < 64; k++) {
    if (chkOwner(board[k]) !== player) continue;
    var ss = chkSimpleFrom(board, k);
    for (var m = 0; m < ss.length; m++) simples.push(ss[m]);
  }
  return simples;
}
function applyChkMove(g, move) {
  var me = g.turn, p = g.board[move.from], crowned = false;
  g.board[move.from] = "";
  g.board[move.to] = p;
  g.lastFrom = move.from;
  g.lastTo = move.to;
  if (move.cap >= 0) g.board[move.cap] = "";
  var toR = Math.floor(move.to / 8);
  if (p === "r" && toR === 0) { g.board[move.to] = "R"; crowned = true; }
  else if (p === "b" && toR === 7) { g.board[move.to] = "B"; crowned = true; }

  if (move.cap >= 0 || p === "r" || p === "b") g.quiet = 0;
  else g.quiet += 1;

  if (move.cap >= 0 && !crowned && chkCapturesFrom(g.board, move.to).length > 0) {
    g.mustJumpIdx = move.to;
    return { captured: true, crowned: false, chain: true };
  }
  g.mustJumpIdx = -1;
  var op = chkOther(me);
  if (chkAllMoves(g.board, op, -1).length === 0) {
    g.over = true; g.winner = me;
  } else if (g.quiet >= 40) {
    g.over = true; g.draw = true; g.winner = "draw";
  } else {
    g.turn = op;
  }
  return { captured: move.cap >= 0, crowned: crowned, chain: false };
}

function chkRoomReady() {
  return !!(CG.names.red && CG.names.black && CG.names.black !== "Waiting…");
}
function chkCanPlay() {
  if (CG.over) return false;
  if (mode === "bot") return CG.turn === "red";
  if (mode === "live") {
    if (!chkRoomReady()) return false;
    return myRole === CG.turn;
  }
  return true;
}

var chkBoardEl = document.getElementById("chk-board");
var chkBannerEl = document.getElementById("chk-banner");
var chkLogEl = document.getElementById("chk-log");
var chkOverlay = document.getElementById("win-overlay-chk");

function renderChk() {
  chkBoardEl.innerHTML = "";
  var can = chkCanPlay();
  var legal = can ? chkAllMoves(CG.board, CG.turn, CG.mustJumpIdx) : [];
  if (CG.mustJumpIdx >= 0 && can) chkSelectedIdx = CG.mustJumpIdx;
  var movableSet = {};
  var hasMandatoryJump = false;
  legal.forEach(function (m) {
    movableSet[m.from] = true;
    if (m.cap >= 0) hasMandatoryJump = true;
  });
  if (chkSelectedIdx >= 0 && !movableSet[chkSelectedIdx]) chkSelectedIdx = -1;

  var destMap = {};
  if (chkSelectedIdx >= 0) {
    legal.forEach(function (m) {
      if (m.from === chkSelectedIdx) destMap[m.to] = m;
    });
  }
  var flip = (mode === "live" && myRole === "black");
  for (var vr = 0; vr < 8; vr++) {
    for (var vc = 0; vc < 8; vc++) {
      var r = flip ? 7 - vr : vr;
      var c = flip ? 7 - vc : vc;
      var idx = r * 8 + c;
      var isDark = (r + c) % 2 === 1;
      var sq = document.createElement("button");
      sq.type = "button";
      var mv = destMap[idx];
      var isLast = (idx === CG.lastFrom || idx === CG.lastTo);
      sq.className = "chk-sq " + (isDark ? "dark" : "light") +
        (isLast ? " last" : "") +
        (mv ? " dest" + (mv.cap >= 0 ? " cap" : "") : "");
      var p = CG.board[idx];
      if (p) {
        var piece = document.createElement("span");
        piece.className = "chk-piece " + chkOwner(p) +
          (can && movableSet[idx] ? (hasMandatoryJump ? " must-jump" : " movable") : "") +
          (chkSelectedIdx === idx ? " selected" : "");
        if (chkIsKing(p)) {
          var cr = document.createElement("span");
          cr.className = "chk-crown";
          cr.textContent = "♛";
          piece.appendChild(cr);
        }
        sq.appendChild(piece);
      }
      (function (cellIdx, moveObj, hasMovable) {
        if (moveObj) {
          sq.addEventListener("click", function () { doChkMove(moveObj, false); });
        } else if (can && hasMovable) {
          sq.style.cursor = "pointer";
          sq.addEventListener("click", function () {
            chkSelectedIdx = (chkSelectedIdx === cellIdx && CG.mustJumpIdx < 0) ? -1 : cellIdx;
            renderChk();
          });
        } else {
          sq.disabled = true;
        }
      })(idx, mv, !!movableSet[idx]);
      chkBoardEl.appendChild(sq);
    }
  }
}

function syncChkUI() {
  document.getElementById("chk-name-red").textContent = CG.names.red || "Player 1";
  document.getElementById("chk-name-black").textContent = CG.names.black || "Player 2";
  var cnt = { red: 0, redK: 0, black: 0, blackK: 0 };
  CG.board.forEach(function (p) {
    if (p === "r") cnt.red++;
    else if (p === "R") { cnt.red++; cnt.redK++; }
    else if (p === "b") cnt.black++;
    else if (p === "B") { cnt.black++; cnt.blackK++; }
  });
  var redCaps = 12 - cnt.black;
  var blkCaps = 12 - cnt.red;
  document.getElementById("chk-meta-red").textContent =
    cnt.red + " left" + (cnt.redK ? " · " + cnt.redK + "♛" : "") +
    (redCaps ? " · " + redCaps + " cap" : "");
  document.getElementById("chk-meta-black").textContent =
    cnt.black + " left" + (cnt.blackK ? " · " + cnt.blackK + "♛" : "") +
    (blkCaps ? " · " + blkCaps + " cap" : "");

  ["red", "black"].forEach(function (pl) {
    var card = document.getElementById("chk-pcard-" + pl);
    card.className = "pcard" + (CG.turn === pl && !CG.over ? " turn-" + pl : " dim");
  });
  chkBannerEl.className = "banner " + (CG.over ? "" : CG.turn);
  if (mode === "live" && !chkRoomReady()) {
    chkBannerEl.textContent = myRole === "red"
      ? "Waiting for opponent — share the invite below."
      : "Joining the room…";
  } else if (CG.over) {
    chkBannerEl.textContent = CG.draw
      ? "It's a draw (40 quiet moves)."
      : "🏆 " + CG.names[CG.winner] + " wins the match!";
  } else if (mode === "bot" && CG.turn === "black") {
    chkBannerEl.textContent = "🤖 Tiny Bot is thinking…";
  } else if (!chkCanPlay()) {
    chkBannerEl.textContent = CG.names[CG.turn] + " is playing…";
  } else if (CG.mustJumpIdx >= 0) {
    chkBannerEl.textContent = "Multi-jump! Capture again with the glowing piece.";
  } else {
    var hasCap = chkAllMoves(CG.board, CG.turn, -1).some(function (m) { return m.cap >= 0; });
    chkBannerEl.textContent = (mode === "hotseat" ? CG.names[CG.turn] + " — " : "") +
      (hasCap ? "Jump available! Tap a gold-ringed piece." : "your turn. Tap a piece to move.");
  }
  var invitePanel = document.getElementById("chk-invite-panel");
  var showInvite = mode === "live" && myRole === "red" && !chkRoomReady() && !CG.over;
  invitePanel.classList.toggle("show", !!showInvite);
  if (showInvite) document.getElementById("chk-invite-code").textContent = roomCode || "····";
  chkLogEl.textContent = CG.msg || "";
  renderChk();
  if (CG.over) showChkWin();
  else chkOverlay.classList.remove("show");
}

function commitChk(extraMsg) {
  if (extraMsg) CG.msg = extraMsg;
  if (mode === "live" && roomRef) {
    roomRef.child("game").set(CG).catch(function () {});
  }
  syncChkUI();
  if (mode === "bot" && activeGame === "chk" && !CG.over && CG.turn === "black") {
    regTimer(runChkBotTurn, 460);
  }
}

function evalChkBoard(board) {
  var sc = 0;
  for (var i = 0; i < 64; i++) {
    var p = board[i];
    if (!p) continue;
    var r = Math.floor(i / 8), c = i % 8;
    var center = (c >= 2 && c <= 5 && r >= 2 && r <= 5) ? 10 : 0;
    if (p === "b") sc += 100 + r * 6 + center + (r === 0 ? 12 : 0);
    else if (p === "B") sc += 175 + center;
    else if (p === "r") sc -= 100 + (7 - r) * 6 + center + (r === 7 ? 12 : 0);
    else if (p === "R") sc -= 175 + center;
  }
  return sc;
}

function chkMinimax(board, turn, mustJumpIdx, depth, alpha, beta) {
  var moves = chkAllMoves(board, turn, mustJumpIdx);
  if (!moves.length) return turn === "black" ? -9000 - depth : 9000 + depth;
  if (depth <= 0) return evalChkBoard(board);
  var isMax = (turn === "black");
  var best = isMax ? -99999 : 99999;
  for (var i = 0; i < moves.length; i++) {
    var m = moves[i];
    var nb = board.slice(), p = nb[m.from], crowned = false;
    nb[m.from] = ""; nb[m.to] = p;
    if (m.cap >= 0) nb[m.cap] = "";
    var toR = Math.floor(m.to / 8);
    if (p === "r" && toR === 0) { nb[m.to] = "R"; crowned = true; }
    else if (p === "b" && toR === 7) { nb[m.to] = "B"; crowned = true; }
    var chain = (m.cap >= 0 && !crowned && chkCapturesFrom(nb, m.to).length > 0);
    var nextTurn = chain ? turn : chkOther(turn);
    var nextMust = chain ? m.to : -1;
    var val = chkMinimax(nb, nextTurn, nextMust, chain ? depth : depth - 1, alpha, beta);
    if (isMax) {
      if (val > best) best = val;
      if (best > alpha) alpha = best;
    } else {
      if (val < best) best = val;
      if (best < beta) beta = best;
    }
    if (beta <= alpha) break;
  }
  return best;
}

function pickChkBotMove() {
  var moves = chkAllMoves(CG.board, "black", CG.mustJumpIdx);
  if (!moves.length) return null;
  if (selectedChkDiff === "casual" && cryptoInt(100) < 45) {
    return moves[cryptoInt(moves.length)];
  }
  var bestScore = -99999, bestList = [];
  for (var i = 0; i < moves.length; i++) {
    var m = moves[i];
    var nb = CG.board.slice(), p = nb[m.from], crowned = false;
    nb[m.from] = ""; nb[m.to] = p;
    if (m.cap >= 0) nb[m.cap] = "";
    var toR = Math.floor(m.to / 8);
    if (p === "b" && toR === 7) { nb[m.to] = "B"; crowned = true; }
    var chain = (m.cap >= 0 && !crowned && chkCapturesFrom(nb, m.to).length > 0);
    var sc = chkMinimax(nb, chain ? "black" : "red", chain ? m.to : -1, 3, -99999, 99999);
    if (sc > bestScore) { bestScore = sc; bestList = [m]; }
    else if (sc === bestScore) bestList.push(m);
  }
  return bestList[cryptoInt(bestList.length)];
}

function runChkBotTurn() {
  if (activeGame !== "chk" || mode !== "bot" || CG.over || CG.turn !== "black") return;
  var m = pickChkBotMove();
  if (m) doChkMove(m, true);
}

function doChkMove(move, isBot) {
  if (CG.over) return;
  if (!isBot && !chkCanPlay()) return;
  var me = CG.turn;
  var ev = applyChkMove(CG, move);
  chkSelectedIdx = ev.chain ? CG.mustJumpIdx : -1;

  if (CG.over) {
    haptic("win"); sfx("win");
    if (!CG.draw) launchConfetti();
    commitChk(CG.draw ? "40 quiet moves — match drawn!" : CG.names[CG.winner] + " wins!");
    return;
  }
  if (ev.chain) {
    haptic("capture"); sfx("capture");
    commitChk(CG.names[me] + " captured a piece — jump again!");
  } else if (ev.crowned) {
    haptic("win"); sfx("box");
    commitChk(CG.names[me] + " crowned a King! " + CG.names[CG.turn] + " to play.");
  } else if (ev.captured) {
    haptic("capture"); sfx("capture");
    commitChk(CG.names[me] + " captured a piece! " + CG.names[CG.turn] + " to play.");
  } else {
    haptic("move"); sfx("hop");
    commitChk(CG.names[me] + " moved. " + CG.names[CG.turn] + " to play.");
  }
}

function showChkWin() {
  if (CG.draw) {
    document.getElementById("chk-win-title").textContent = "It's a draw!";
    document.getElementById("chk-win-sub").textContent = "40 quiet moves without a capture or pawn advance.";
  } else {
    document.getElementById("chk-win-title").textContent = CG.names[CG.winner] + " wins! 🎉";
    document.getElementById("chk-win-sub").textContent =
      CG.names[CG.winner] + " defeated " + CG.names[chkOther(CG.winner)] + ".";
  }
  chkOverlay.classList.add("show");
}
document.getElementById("btn-chk-again").addEventListener("click", function () {
  chkOverlay.classList.remove("show");
  confettiLayer.innerHTML = "";
  chkSelectedIdx = -1;
  var ng = freshChk(CG.names.red, CG.names.black);
  ng.msg = "New game — " + ng.names.red + " starts.";
  CG = ng; commitChk(ng.msg);
});
document.getElementById("btn-chk-menu").addEventListener("click", leaveGame);
document.getElementById("btn-chk-leave").addEventListener("click", leaveGame);

function enterGameChk(roleLabel) {
  activeGame = "chk";
  chkSelectedIdx = -1;
  setRoomChip("chk-room-chip", roomCode, roleLabel);
  syncReactBars();
  showScreen("chk-game");
  syncChkUI();
}
document.getElementById("btn-chk-hotseat").addEventListener("click", function () {
  var names = readLobbyNames("chk", "Player 2");
  mode = "hotseat"; myRole = null; roomCode = null;
  CG = freshChk(names[0], names[1]);
  CG.msg = CG.names.red + " starts — tap a piece to move.";
  enterGameChk("Pass-and-play · one phone");
});
document.getElementById("btn-chk-bot").addEventListener("click", function () {
  var names = readLobbyNames("chk", "Tiny Bot");
  mode = "bot"; myRole = null; roomCode = null;
  CG = freshChk(names[0], "Tiny Bot 🤖");
  CG.msg = CG.names.red + " vs Tiny Bot — tap a Red piece!";
  enterGameChk("Solo vs Bot (" + selectedChkDiff + ")");
});
document.getElementById("btn-chk-create").addEventListener("click", function () {
  setJoinErr("");
  if (!LIVE_READY || !db) {
    document.getElementById("chk-live-notice").classList.add("show");
    setJoinErr("Live rooms are offline right now — try vs Bot or pass-and-play.");
    return;
  }
  var code = genCode();
  roomCode = code; myRole = "red"; mode = "live";
  roomRef = db.ref("rooms/" + code);
  CG = freshChk(localName, "Waiting…");
  CG.msg = "Room created — share the invite in your group!";
  roomRef.set({
    createdAt: Date.now(), gameType: "chk",
    players: { red: { name: localName, id: localClientId } },
    game: CG
  }).then(function () {
    enterGameChk("you are Red");
    watchRoom();
  }).catch(function () { setJoinErr("Could not create room. Check connection."); });
});
document.getElementById("btn-chk-invite").addEventListener("click", function () { shareInvite("Checkers"); });
document.getElementById("btn-chk-copy-invite").addEventListener("click", function () {
  copyText(inviteMessage("Checkers"), "Invite copied!", document.getElementById("chk-invite-note"));
});
document.getElementById("wrap-chk-invite-code").addEventListener("click", function () {
  if (roomCode) copyText(roomCode, "Code " + roomCode + " copied!");
});

/* ---------------- Boot & Deep-link Invite ---------------- */
function getInviteCode() {
  var sp = null;
  try {
    var q = new URLSearchParams(window.location.search);
    sp = q.get("room") || q.get("startapp") || q.get("start_param") || q.get("tgWebAppStartParam");
  } catch (e) {}
  if (!sp && tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) sp = tg.initDataUnsafe.start_param;
  if (!sp) return null;
  var m = String(sp).toUpperCase().match(/[A-Z]{4}/);
  return m ? m[0] : null;
}

buildBoard();
renderDots();
showDie(6);
showScreen("hub");

var bootInvite = getInviteCode();
if (bootInvite) {
  if (LIVE_READY && db) joinRoom(bootInvite);
  else setJoinErr("Invite is for room " + bootInvite + ", but live play isn't reachable right now.");
}
</script>
</body>
</html>
// Self-contained HTML dashboard for the attacker collector.
// Polls /log every second and renders captured loot. Shares the lure site's
// design language: IBM Plex, a near-monochrome palette and hairline borders.
export function dashboardHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Collector</title>
<style>
  @font-face{font-family:'IBM Plex Sans';font-weight:400;font-display:swap;src:url(/fonts/ibm-plex-sans-latin-400-normal.woff2) format('woff2');}
  @font-face{font-family:'IBM Plex Sans';font-weight:600;font-display:swap;src:url(/fonts/ibm-plex-sans-latin-600-normal.woff2) format('woff2');}
  @font-face{font-family:'IBM Plex Mono';font-weight:400;font-display:swap;src:url(/fonts/ibm-plex-mono-latin-400-normal.woff2) format('woff2');}
  @font-face{font-family:'IBM Plex Mono';font-weight:500;font-display:swap;src:url(/fonts/ibm-plex-mono-latin-500-normal.woff2) format('woff2');}

  :root{
    --paper:#faf9f6; --ink:#1a1a1a; --muted:#6f6a60; --line:#e6e1d6; --subtle:#f2eee5; --accent:#a23a2c;
  }
  *{box-sizing:border-box;}
  body{
    margin:0; background:var(--paper); color:var(--ink);
    font-family:'IBM Plex Sans',system-ui,sans-serif; line-height:1.6;
    -webkit-font-smoothing:antialiased;
  }
  header{
    border-bottom:1px solid var(--line);
  }
  .bar{
    max-width:980px; margin:0 auto; padding:18px 24px;
    display:flex; align-items:baseline; gap:16px;
  }
  .bar .name{font-family:'IBM Plex Mono',monospace; font-weight:500; font-size:14px;}
  .bar .sub{margin-left:auto; font-family:'IBM Plex Mono',monospace; font-size:12px; color:var(--muted);}
  button{
    font-family:'IBM Plex Mono',monospace; font-size:12px; color:var(--ink);
    background:var(--paper); border:1px solid var(--line); border-radius:8px;
    padding:5px 10px; cursor:pointer;
  }
  button:hover{background:var(--subtle);}
  main{max-width:980px; margin:0 auto; padding:24px;}
  .empty{
    border:1px solid var(--line); border-radius:10px; padding:48px 24px;
    text-align:center; color:var(--muted); font-family:'IBM Plex Mono',monospace; font-size:13px;
  }
  .card{
    border:1px solid var(--line); border-radius:10px; margin-bottom:16px; overflow:hidden;
  }
  .meta{
    display:flex; gap:14px; align-items:center; padding:10px 14px;
    background:var(--subtle); border-bottom:1px solid var(--line);
    font-family:'IBM Plex Mono',monospace; font-size:12px; color:var(--muted);
  }
  .meta .tag{
    border:1px solid var(--accent); color:var(--accent); border-radius:6px;
    padding:1px 7px; font-weight:500; letter-spacing:.04em;
  }
  pre{
    margin:0; padding:14px 16px; font-family:'IBM Plex Mono',monospace;
    font-size:12.5px; line-height:1.55; white-space:pre-wrap; word-break:break-word;
    color:var(--ink);
  }
</style>
</head>
<body>
<header>
  <div class="bar">
    <span class="name">collector</span>
    <span class="sub">exfiltrated data appears here &nbsp;·&nbsp; <button onclick="clearLoot()">clear</button></span>
  </div>
</header>
<main>
  <div id="root"></div>
</main>
<script>
  function esc(s){return String(s).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c];});}
  async function clearLoot(){ await fetch('/clear',{method:'POST'}); render(); }
  async function render(){
    let items = [];
    try { items = await (await fetch('/log')).json(); } catch(e){}
    var root = document.getElementById('root');
    if(!items.length){
      root.innerHTML = '<div class="empty">waiting for exfiltrated data — run the attack in the victim browser</div>';
      return;
    }
    root.innerHTML = items.map(function(it){
      return '<div class="card">'
        + '<div class="meta"><span class="tag">STOLEN</span>'
        + '<span>received ' + esc(it.receivedAt) + '</span>'
        + '<span>origin ' + esc(it.origin) + '</span></div>'
        + '<pre>' + esc(JSON.stringify(it.data, null, 2)) + '</pre>'
        + '</div>';
    }).join('');
  }
  render();
  setInterval(render, 1000);
</script>
</body>
</html>`;
}

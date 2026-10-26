// Self-contained HTML dashboard for the attacker collector.
// Polls /log every second and renders captured loot.
export function dashboardHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Attacker Collector — Captured Data</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body {
    margin: 0; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    background: #0b0f14; color: #e6edf3;
  }
  header {
    padding: 20px 24px; border-bottom: 1px solid #1f2733;
    background: #11161d; display: flex; align-items: center; gap: 14px;
  }
  header h1 { font-size: 18px; margin: 0; font-weight: 700; letter-spacing: .3px; }
  .skull { font-size: 26px; }
  .sub { color: #8b98a9; font-size: 13px; margin-left: auto; }
  main { padding: 24px; max-width: 980px; margin: 0 auto; }
  .empty {
    border: 1px dashed #2a3442; border-radius: 10px; padding: 40px;
    text-align: center; color: #8b98a9;
  }
  .card {
    border: 1px solid #243244; border-radius: 10px; margin-bottom: 16px;
    overflow: hidden; background: #0f141b;
  }
  .card .meta {
    display: flex; gap: 16px; padding: 10px 14px; background: #141b24;
    border-bottom: 1px solid #243244; font-size: 12px; color: #9fb0c3;
  }
  .card .meta .tag {
    background: #3b1d1d; color: #ff9a9a; padding: 2px 8px; border-radius: 6px;
    font-weight: 700;
  }
  pre {
    margin: 0; padding: 14px; font-size: 12.5px; line-height: 1.5;
    white-space: pre-wrap; word-break: break-word; color: #c8ffd0;
  }
  button {
    background: #1b2430; color: #e6edf3; border: 1px solid #2a3442;
    padding: 6px 12px; border-radius: 7px; cursor: pointer; font-family: inherit;
  }
  button:hover { background: #22303f; }
</style>
</head>
<body>
<header>
  <span class="skull">&#x1F480;</span>
  <h1>Attacker Collector</h1>
  <span class="sub">exfiltrated data appears here in real time &nbsp;·&nbsp; <button onclick="clearLoot()">clear</button></span>
</header>
<main>
  <div id="root"><div class="empty">Waiting for exfiltrated data&hellip;<br/>Run the attack in the victim browser.</div></div>
</main>
<script>
  function esc(s){return String(s).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c];});}
  async function clearLoot(){ await fetch('/clear',{method:'POST'}); render(); }
  async function render(){
    let items = [];
    try { items = await (await fetch('/log')).json(); } catch(e){}
    const root = document.getElementById('root');
    if(!items.length){
      root.innerHTML = '<div class="empty">Waiting for exfiltrated data&hellip;<br/>Run the attack in the victim browser.</div>';
      return;
    }
    root.innerHTML = items.map(function(it){
      return '<div class="card">'
        + '<div class="meta"><span class="tag">STOLEN</span>'
        + '<span>received: ' + esc(it.receivedAt) + '</span>'
        + '<span>origin: ' + esc(it.origin) + '</span></div>'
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

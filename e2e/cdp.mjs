// Mini-cliente do Chrome DevTools Protocol (sem dependências) para testes de ponta a ponta.
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
export async function abrir(largura = 1000, altura = 900) {
  const dir = mkdtempSync(join(tmpdir(), "cdp-"));
  const porta = 9400 + Math.floor(Math.random() * 400);
  const proc = spawn(CHROME, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${porta}`, `--user-data-dir=${dir}`, `--window-size=${largura},${altura}`, "about:blank"], { stdio: "ignore" });
  let alvo;
  for (let i = 0; i < 60; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${porta}/json`)).json(); alvo = l.find((t) => t.type === "page"); if (alvo) break; } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  if (!alvo) throw new Error("Chrome não abriu");
  const ws = new WebSocket(alvo.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(); const erros = []; const logs = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const { res, rej } = pend.get(d.id); pend.delete(d.id); d.error ? rej(new Error(d.error.message)) : res(d.result); }
    else if (d.method === "Runtime.exceptionThrown") erros.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
    else if (d.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(d.params.type)) logs.push(`${d.params.type}: ` + d.params.args.map((a) => a.value ?? a.description).join(" "));
  };
  const cmd = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  await cmd("Page.enable"); await cmd("Runtime.enable");
  await cmd("Emulation.setDeviceMetricsOverride", { width: largura, height: altura, deviceScaleFactor: 1, mobile: false });
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  const api = {
    erros, logs, cmd, esperar,
    async ir(url) { await cmd("Page.navigate", { url }); await esperar(1500); },
    async js(expr) { const r = await cmd("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; },
    async foto(arquivo) { const r = await cmd("Page.captureScreenshot", { format: "png", captureBeyondViewport: true }); (await import("node:fs")).writeFileSync(arquivo, Buffer.from(r.data, "base64")); },
    async fotoTela(arquivo) { const r = await cmd("Page.captureScreenshot", { format: "png" }); (await import("node:fs")).writeFileSync(arquivo, Buffer.from(r.data, "base64")); },
    // tenta por até 3 s (no modo dev a primeira renderização pode demorar)
    async clicarTexto(texto, sel = "button, a, label, summary") {
      for (let i = 0; i < 15; i++) {
        const ok = await api.js(`(()=>{const el=[...document.querySelectorAll(${JSON.stringify(sel)})].find(e=>e.textContent.trim().startsWith(${JSON.stringify(texto)})&&!e.disabled);if(!el)return false;el.click();return true})()`);
        if (ok) { await esperar(300); return; }
        await esperar(200);
      }
      throw new Error("não achei: " + texto);
    },
    async digitar(sel, valor) { await api.js(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});const set=Object.getOwnPropertyDescriptor(el.constructor.prototype,'value').set;set.call(el,${JSON.stringify(valor)});el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))})()`); await esperar(150); },
    fechar() { ws.close(); proc.kill(); },
  };
  return api;
}

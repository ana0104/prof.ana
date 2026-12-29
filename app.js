// Versão app: ícone na tela do aparelho. Nada da família fica guardado aqui, só a página "sem internet".
(() => {
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  const ua = navigator.userAgent;
  const macToque = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const noApp = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

  // Aparelho e navegador. null = dali não dá para instalar.
  const aparelho = (() => {
    if (/Instagram|FBAN|FBAV|; wv\)|GSA\/|Line\//.test(ua)) return null;
    if (/iPhone|iPod|iPad/.test(ua) || macToque) {
      if (/CriOS/.test(ua)) return "ios-alto";
      const v = /Version\/(\d+).*Safari/.exec(ua);
      if (!v) return null;
      if (macToque || /iPad/.test(ua)) return "ios-alto";
      return +v[1] >= 26 ? "iphone26" : "iphone";
    }
    if (/Android/.test(ua)) return /SamsungBrowser/.test(ua) ? "samsung" : /Chrome\//.test(ua) ? "android" : null;
    if (/Mobile|OPR\/|Firefox/.test(ua)) return null;
    return /Chrome\//.test(ua) ? "pc" : null;
  })();
  const ios = /^i/.test(aparelho || "");
  const CHAVE = "app_faixa_fechada";
  const fechada = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
  const fecha = () => { try { localStorage.setItem(CHAVE, "1"); } catch {} faixas.forEach((f) => (f.hidden = true)); };
  const faixas = [...document.querySelectorAll(".app-faixa")];
  if (!aparelho || noApp) return;

  let convite = null, instalado = false;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); convite = e; });
  addEventListener("appinstalled", () => {
    try { localStorage.setItem(CHAVE, "1"); } catch {}
    instalado = true;
    lousa()?.querySelector("#baixar-app")?.remove();
    faixas.forEach((f) => (f.innerHTML = '<img src="icones/icone-192.png" alt=""><p role="status">App instalado<small>Abra pelo ícone novo.</small></p>'));
    if (janela.open) janela.close();
  });

  const ic = (d, g = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const COMPARTILHAR = ic("M12 15V3m0 0L8 7m4-4 4 4M7 11H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1");
  const MAIS = ic("M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm6 4v8m-4-4h8");
  const PONTOS = ic("M5 12h.01M12 12h.01M19 12h.01", 4), PONTOS_EM_PE = ic("M12 5h.01M12 12h.01M12 19h.01", 4);
  const RISCOS = ic("M4 7h16M4 12h16M4 17h16"), PC = ic("M12 4H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2M8 21h8M17 3v7m0 0-3-3m3 3 3-3");
  const passo = (titulo, texto, rotulo, icone) => ({ titulo, texto, rotulo, icone });
  const inicio = passo("Toque em “Adicionar à Tela de Início”", "Role a lista para baixo até achar. Depois confirme em Adicionar.", "Adicionar à Tela de Início", MAIS);
  const abra = passo("Abra pelo ícone novo", ios ? "Peça o seu acesso por lá: no iPhone, o app não aproveita o acesso do navegador." : "Ele fica junto dos seus outros aplicativos.", "6º ano", '<img src="icones/icone-192.png" alt="">');
  const instalar = passo("Confirme em Instalar", "", "Instalar", MAIS);
  const PASSOS = {
    iphone: [passo("Toque em Compartilhar", "É o quadradinho com a seta, no meio da barra de baixo.", "Compartilhar", COMPARTILHAR), inicio, abra],
    iphone26: [passo("Toque nos três pontinhos", "Ficam na barra do Safari, ao lado do endereço.", "Mais", PONTOS), passo("Toque em Compartilhar", "", "Compartilhar", COMPARTILHAR), inicio, abra],
    "ios-alto": [passo("Toque em Compartilhar", "É o quadradinho com a seta, no alto da tela, ao lado do endereço.", "Compartilhar", COMPARTILHAR), inicio, abra],
    android: [passo("Toque nos três pontinhos", "Ficam no alto da tela, no canto direito.", "Menu", PONTOS_EM_PE), passo("Toque em “Adicionar à tela inicial”", "Em alguns aparelhos aparece “Instalar app”.", "Adicionar à tela inicial", MAIS), instalar, abra],
    samsung: [passo("Toque nos três risquinhos", "Ficam na barra de baixo, no canto direito.", "Menu", RISCOS), passo("Toque em “Adicionar página a”", "Depois escolha “Tela inicial” e confirme.", "Adicionar página a", MAIS), abra],
    pc: [passo("Clique no ícone de instalar", "Fica no fim da barra de endereço, no alto da janela.", "Instalar", PC), instalar, abra],
  };
  const janela = document.createElement("dialog");
  janela.id = "app-passos";
  janela.setAttribute("aria-labelledby", "app-titulo");
  janela.innerHTML = `<h2 id="app-titulo">Instalar o app</h2><p>${ios ? "A Apple não deixa instalar com um botão só. " : ""}Siga os passos com esta janela aberta.</p><ol>${PASSOS[aparelho].map((p, i) =>
    `<li><b aria-hidden="true">${i + 1}</b><div><strong>${p.titulo}</strong>${p.texto ? `<small>${p.texto}</small>` : ""}<div class="app-linha" aria-hidden="true">${p.rotulo}${p.icone}</div></div></li>`).join("")}</ol><button class="btn" type="button">Entendi</button>`;
  document.body.append(janela);
  janela.querySelector("button").onclick = () => janela.close();
  janela.onclick = (e) => { if (e.target === janela) janela.close(); };

  const instala = async () => {
    if (!convite) return janela.showModal();
    const c = convite;
    convite = null; // cada convite do navegador só vale uma vez
    await c.prompt();
  };

  // Botão "Baixar o app" na lousa (menu verde) da plataforma, que abre dentro do #quadro.
  // A plataforma redesenha o menu a cada tela, então o botão é recolocado sempre que ele sumir.
  const quadro = document.getElementById("quadro");
  const lousa = () => { try { return quadro.contentDocument?.getElementById("lado"); } catch { return null; } };
  const naLousa = () => {
    const menu = lousa(), contato = menu?.querySelector(".fim");
    if (!contato || instalado || menu.querySelector("#baixar-app")) return;
    const b = menu.ownerDocument.createElement("button");
    b.id = "baixar-app";
    b.type = "button";
    b.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>Baixar o app`;
    b.style.cssText = "margin-top:auto;flex:none;justify-content:center;color:#1B1F3B;background:#FFD23F";
    contato.style.marginTop = "4px";
    b.onclick = () => { menu.ownerDocument.body.classList.remove("aberto"); instala(); };
    contato.before(b);
  };
  quadro.addEventListener("load", () => {
    const menu = lousa();
    if (!menu) return;
    naLousa();
    new MutationObserver(naLousa).observe(menu, { childList: true });
  });

  if (!fechada()) faixas.forEach((f) => {
    const aviso = ios && f.dataset.onde === "lista" ? "No iPhone, o app pede a aprovação uma vez." : "É grátis.";
    f.innerHTML = `<img src="icones/icone-192.png" alt=""><p>Baixe o app<small>${aviso}</small></p><button class="app-instalar" type="button">Instalar</button><button class="app-fechar" type="button" aria-label="Fechar">×</button>`;
    f.querySelector(".app-fechar").onclick = fecha;
    f.querySelector(".app-instalar").onclick = instala;
    f.hidden = false;
  });
})();

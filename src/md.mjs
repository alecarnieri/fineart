// Conversor Markdown mínimo e previsível (títulos, parágrafos, listas, ênfase, links).
// Blocos de citação que começam com "Nota interna" são ignorados: nunca vão a público.

export const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function inline(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

/** Converte markdown em HTML. opts.shift desloca o nível dos títulos; opts.semTitulo remove o primeiro "# ". */
export function md(src, { shift = 0, semTitulo = true } = {}) {
  const linhas = src.replace(/\r/g, "").split("\n");
  const out = [];
  let par = [], lista = null, cit = [];
  const fechaPar = () => { if (par.length) { out.push(`<p>${inline(par.join(" "))}</p>`); par = []; } };
  const fechaLista = () => { if (lista) { out.push(`<${lista.tipo}>${lista.itens.map(i => `<li>${inline(i)}</li>`).join("")}</${lista.tipo}>`); lista = null; } };
  const fechaCit = () => {
    if (cit.length) {
      const t = cit.join(" ");
      if (!/^nota interna/i.test(t.trim())) out.push(`<blockquote><p>${inline(t)}</p></blockquote>`);
      cit = [];
    }
  };
  let primeiroTitulo = true;
  for (const l of linhas) {
    const h = l.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      fechaPar(); fechaLista(); fechaCit();
      if (h[1].length === 1 && semTitulo && primeiroTitulo) { primeiroTitulo = false; continue; }
      const n = Math.min(6, h[1].length + shift);
      out.push(`<h${n}>${inline(h[2])}</h${n}>`);
      continue;
    }
    const li = l.match(/^\s*(?:[-*]|(\d+)\.)\s+(.*)$/);
    if (li) {
      fechaPar(); fechaCit();
      const tipo = li[1] ? "ol" : "ul";
      if (!lista || lista.tipo !== tipo) { fechaLista(); lista = { tipo, itens: [] }; }
      lista.itens.push(li[2]); continue;
    }
    const q = l.match(/^>\s?(.*)$/);
    if (q) { fechaPar(); fechaLista(); cit.push(q[1]); continue; }
    if (!l.trim()) { fechaPar(); fechaLista(); fechaCit(); continue; }
    if (lista) { lista.itens[lista.itens.length - 1] += " " + l.trim(); continue; }
    par.push(l.trim());
  }
  fechaPar(); fechaLista(); fechaCit();
  return out.join("\n");
}

/** Divide um markdown em seções pelos títulos de nível 2 ou 3. */
export function secoes(src, nivel = 3) {
  const re = new RegExp(`^#{${nivel}}\\s+(.*)$`, "m");
  const partes = src.split(new RegExp(`^(?=#{${nivel}}\\s)`, "m"));
  return partes.filter(p => re.test(p)).map(p => {
    const [, titulo] = p.match(re);
    return { titulo, corpo: p.replace(re, "").trim() };
  });
}

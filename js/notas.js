// Aba Anotações: horas extras que ainda serão feitas ("A fazer") e as que já foram ("Feitas").
// Uma anotação é só um lembrete: não entra nos totais. O botão "Lançar horas" cria o registro de verdade.
import { toISO, parseISO, fmtH, horasParaMin, catById, entryMinutes } from './calc.js';
import { newId } from './store.js';

const NOTA_MAX = 1000, NOTAS_FEITAS_VISIVEIS = 20;
const notaVazia = () => ({ texto: '', feita: false, data: '', horas: '', categoriaId: '' });

// Separa e ordena: a fazer pela data mais próxima (sem data no fim); feitas da mais recente para a mais antiga.
export function separarNotas(lista) {
  const dia = (n) => n.data || n.feitaEm || '';
  const fazer = lista.filter((n) => !n.feita).sort((a, b) => (a.data || '9999').localeCompare(b.data || '9999') || (b.criadaEm || 0) - (a.criadaEm || 0));
  const feitas = lista.filter((n) => n.feita).sort((a, b) => dia(b).localeCompare(dia(a)) || (b.criadaEm || 0) - (a.criadaEm || 0));
  return { fazer, feitas, previstoMin: fazer.reduce((t, n) => t + (n.minutos || 0), 0) };
}

// ctx: { el, dados, store, esc, ic, vazio, minParaTxt, toast, lancar(nota), iniciar(nota), festejar() }
export function createNotas(ctx) {
  const { esc, ic, toast } = ctx;
  let nova = notaVazia(), aberta = false;  // formulário de cima (continua preenchido se trocar de aba)
  let edit = null, todas = false;          // anotação em edição; mostrar todas as feitas
  const q = (s) => ctx.el.querySelector(s);
  const hoje = () => toISO(new Date());
  const lista = () => ctx.dados().notas || [];
  const achar = (id) => lista().find((n) => n.id === id);
  const registroDe = (n) => (n.registroId ? ctx.dados().brutos.find((e) => e.id === n.registroId) : null);
  // Offline, a nuvem só confirma quando a internet volta: a tela não espera por isso.
  const salvar = (n) => ctx.store().saveNota(n).catch((e) => { console.error(e); toast('Não foi possível salvar a anotação.'); });
  const excluir = (id) => ctx.store().deleteNota(id).catch((e) => { console.error(e); toast('Não foi possível excluir a anotação.'); });

  function diaTxt(iso) {
    const h = hoje(), d = parseISO(iso), amanha = parseISO(h); amanha.setDate(amanha.getDate() + 1);
    if (iso === h) return 'Hoje';
    if (iso === toISO(amanha)) return 'Amanhã';
    return d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', ...(iso.slice(0, 4) === h.slice(0, 4) ? {} : { year: 'numeric' }) });
  }
  const campos = (n, p) => `
    <div class="f"><label for="${p}Data">${n.feita ? 'Dia em que fez' : 'Para quando'}</label><input class="line" id="${p}Data" type="date" data-nk="data" value="${esc(n.data)}"></div>
    <div class="f"><label for="${p}Horas">${n.feita ? 'Quantas horas' : 'Horas previstas'}</label><input class="line" id="${p}Horas" data-nk="horas" inputmode="decimal" autocomplete="off" value="${esc(n.horas)}" placeholder="Ex.: 2 ou 1:30"></div>
    <div class="f nota-atv"><label for="${p}Atv">Atividade</label><select class="line" id="${p}Atv" data-nk="categoriaId"><option value="">Sem atividade</option>${(ctx.dados().settings.categorias || []).map((c) => `<option value="${esc(c.id)}" ${c.id === n.categoriaId ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></div>`;

  function comporHTML() {
    return `<div class="nota-nova ${aberta ? 'aberta' : ''}">
      <textarea class="line" data-nk="texto" rows="${aberta ? 3 : 1}" maxlength="${NOTA_MAX}" aria-label="Nova anotação" placeholder="Anote uma hora extra feita ou a fazer">${esc(nova.texto)}</textarea>
      ${aberta ? `<div class="nota-campos">${campos(nova, 'ntN')}</div>` : ''}
      <div class="nota-pe"><div class="seg" role="group" aria-label="Situação">
          <button data-nsit="0" aria-pressed="${!nova.feita}">${ic('hourglass')}A fazer</button><button data-nsit="1" aria-pressed="${nova.feita}">${ic('check')}Já feita</button></div>
        <button class="btn pri" id="ntAdd">${ic('plus')}Anotar</button></div>
    </div>`;
  }
  function editHTML(n) {
    return `<div class="nota editando" data-nota="${esc(n.id)}">
      <textarea class="line" data-nk="texto" rows="3" maxlength="${NOTA_MAX}" aria-label="Texto da anotação">${esc(n.texto)}</textarea>
      <div class="nota-campos">${campos(n, 'ntE')}</div>
      <div class="nota-pe"><button class="btn dan" data-nx="del">${ic('trash')}Excluir</button>
        ${n.feita ? '' : `<button class="btn" data-nx="timer">${ic('play')}Começar agora</button>`}
        <span class="nota-esp"></span><button class="btn" data-nx="cancel">Cancelar</button><button class="btn pri" data-nx="save">${ic('check')}Salvar</button></div>
    </div>`;
  }
  function notaHTML(n) {
    if (edit?.id === n.id) return editHTML(edit);
    const c = catById(ctx.dados().settings, n.categoriaId), reg = registroDe(n), atrasada = !n.feita && n.data && n.data < hoje();
    const dia = reg?.data || n.data || (n.feita ? n.feitaEm : '');
    const meta = [
      dia ? `<span class="${atrasada ? 'atrasada' : ''}">${ic('cal')}${atrasada ? 'Atrasada: ' : ''}${esc(diaTxt(dia))}</span>` : '',
      n.minutos && !reg ? `<span>${ic('clock')}${fmtH(n.minutos)}${n.feita ? '' : ' previstas'}</span>` : '',
      reg ? `<span class="lancada">${ic('calCheck')}${fmtH(entryMinutes(reg))} lançadas</span>` : '',
      c ? `<span><i style="background:${esc(c.cor)}"></i>${esc(c.nome)}</span>` : '',
    ].join('');
    return `<div class="nota ${n.feita ? 'feita' : ''}" data-nota="${esc(n.id)}">
      <button class="nota-ck" data-nx="ck" role="checkbox" aria-checked="${!!n.feita}" aria-label="Feita" title="${n.feita ? 'Voltar para A fazer' : 'Marcar como feita'}"><span>${ic('check')}</span></button>
      <button class="nota-b" data-nx="edit" title="Editar anotação"><span class="nota-t">${esc(n.texto)}</span>${meta ? `<span class="nota-m">${meta}</span>` : ''}</button>
      ${reg ? '' : `<button class="btn nota-l" data-nx="lancar" title="Registrar estas horas no Histórico">${ic('clock')}Lançar horas</button>`}
    </div>`;
  }
  function listaHTML() {
    const { fazer, feitas, previstoMin } = separarNotas(lista());
    const vis = todas ? feitas : feitas.slice(0, NOTAS_FEITAS_VISIVEIS);
    const pill = (n, extra = '') => (n ? `<span class="tot pill">${n}${extra}</span>` : '');
    return `<section class="today"><div class="today-h"><h2>${ic('hourglass')}A fazer</h2>${pill(fazer.length, previstoMin ? ` · ${fmtH(previstoMin)} previstas` : '')}</div>
        ${fazer.map(notaHTML).join('') || ctx.vazio('Nenhuma hora extra a fazer.', 'hourglass')}</section>
      <section class="today"><div class="today-h"><h2>${ic('calCheck')}Feitas</h2>${pill(feitas.length)}</div>
        ${vis.map(notaHTML).join('') || ctx.vazio('Nenhuma anotação feita ainda.', 'calCheck')}
        ${vis.length < feitas.length ? `<button class="btn nota-mais" id="ntTodas">Mostrar todas as ${feitas.length}</button>` : ''}</section>
      <p class="note">As anotações não entram nos totais. Use <b>Lançar horas</b> para criar o registro no Histórico.</p>`;
  }

  const digitando = () => !!document.activeElement?.closest?.('#ntCompor');
  function render() {
    if (!q('#ntCompor')) ctx.el.innerHTML = '<div id="ntCompor"></div><div id="ntLista"></div>';
    if (!digitando()) q('#ntCompor').innerHTML = comporHTML();
    q('#ntLista').innerHTML = listaHTML();
  }
  function redesenharCompor(foco) {
    q('#ntCompor').innerHTML = comporHTML();
    if (foco) { const t = q('#ntCompor textarea'); t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
  }
  // Confere e converte o que foi digitado. Devolve null (com aviso) se faltar algo.
  function validar(n) {
    const texto = n.texto.trim(), minutos = horasParaMin(n.horas);
    if (!texto) { toast('Escreva a anotação.'); return null; }
    if (String(n.horas).trim() && !minutos) { toast('Horas inválidas. Use, por exemplo, 2 ou 1:30.'); return null; }
    const { horas, ...resto } = n;
    return { ...resto, texto, minutos };
  }
  function adicionar() {
    const n = validar(nova); if (!n) { q('#ntCompor textarea').focus(); return; }
    const s = { ...n, id: newId(), criadaEm: Date.now(), feitaEm: n.feita ? hoje() : '', registroId: '' };
    const mouse = matchMedia('(pointer: fine)').matches;
    nova = { ...notaVazia(), feita: nova.feita, data: nova.feita ? hoje() : '' }; aberta = mouse;
    redesenharCompor(mouse);
    salvar(s); toast('Anotado', 'Desfazer', () => excluir(s.id));
  }
  function alternar(n) {
    const feita = !n.feita;
    salvar({ ...n, feita, feitaEm: feita ? hoje() : '' });
    if (feita) ctx.festejar();
    toast(feita ? 'Marcada como feita' : 'Voltou para A fazer', 'Desfazer', () => salvar(n));
  }

  ctx.el.addEventListener('focusin', (e) => {
    if (aberta || !e.target.matches('#ntCompor textarea')) return;
    aberta = true; redesenharCompor(true);
  });
  ctx.el.addEventListener('input', (e) => {
    const k = e.target.dataset.nk; if (!k) return;
    (e.target.closest('#ntCompor') ? nova : edit)[k] = e.target.value;
  });
  ctx.el.addEventListener('keydown', (e) => {
    const compor = e.target.closest('#ntCompor');
    if (e.key === 'Escape' && edit && !compor) { edit = null; document.activeElement.blur(); render(); return; }
    if (e.key !== 'Enter' || e.isComposing || !e.target.matches('[data-nk]')) return;
    // No texto, Enter pula linha e Ctrl+Enter salva; nos outros campos, Enter já salva.
    if (e.target.matches('select') || (e.target.matches('textarea') && !e.ctrlKey && !e.metaKey)) return;
    e.preventDefault(); if (compor) adicionar(); else q('[data-nx="save"]')?.click();
  });
  ctx.el.addEventListener('click', (e) => {
    if (e.target.closest('#ntAdd')) return adicionar();
    if (e.target.closest('#ntTodas')) { todas = true; return render(); }
    const sit = e.target.closest('[data-nsit]');
    if (sit) {
      nova.feita = sit.dataset.nsit === '1';
      if (nova.feita && !nova.data) nova.data = hoje(); else if (!nova.feita && nova.data === hoje()) nova.data = '';
      return redesenharCompor(false);
    }
    const b = e.target.closest('[data-nx]'); if (!b) return;
    const n = achar(b.closest('[data-nota]').dataset.nota), acao = b.dataset.nx;
    if (acao === 'cancel' || !n) { edit = null; return render(); }
    if (acao === 'ck') return alternar(n);
    if (acao === 'lancar') return ctx.lancar(n);
    if (acao === 'edit') { edit = { ...n, horas: n.minutos ? ctx.minParaTxt(n.minutos) : '' }; render(); q('.nota.editando textarea').focus(); return; }
    if (acao === 'del') { edit = null; excluir(n.id); render(); toast('Anotação excluída', 'Desfazer', () => salvar(n)); return; }
    const v = validar(edit); if (!v) return;
    edit = null; salvar({ ...n, texto: v.texto, data: v.data, minutos: v.minutos, categoriaId: v.categoriaId }); render();
    if (acao === 'timer') ctx.iniciar(v);
  });

  return {
    render, digitando,
    fecharEdicao() { edit = null; },
    // Chamado quando o registro criado por "Lançar horas" é salvo. Devolve a função que desfaz.
    lancada(id, registroId) {
      const n = achar(id); if (!n) return () => {};
      salvar({ ...n, feita: true, feitaEm: n.feitaEm || hoje(), registroId });
      return () => salvar(n);
    },
  };
}

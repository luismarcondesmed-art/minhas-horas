import test from 'node:test';
import assert from 'node:assert/strict';
import { separarNotas } from '../js/notas.js';
import { entryMinutes, expectedMin, monthSummary, overlaps, nationalHolidays, parseCSV, normDate, normTime, DEFAULT_SETTINGS, descricoesRecentes, chaveRegistro } from '../js/calc.js';

const S = { ...DEFAULT_SETTINGS, controleJornada: true };
test('duração com pausa e virada de meia-noite', () => {
  assert.equal(entryMinutes({ inicio: '08:00', fim: '12:30', pausaMin: 30 }), 240);
  assert.equal(entryMinutes({ inicio: '22:00', fim: '01:00' }), 180);
});
test('jornada esperada: dia útil 8h, sábado 0, feriado 0', () => {
  assert.equal(expectedMin('2026-12-01', S), 480);   // terça
  assert.equal(expectedMin('2026-12-05', S), 0);     // sábado
  assert.equal(expectedMin('2026-12-25', S), 0);     // Natal
  assert.equal(expectedMin('2026-12-05', { ...S, turnos: [...S.turnos, { dias: [6], inicio: '09:00', fim: '13:00' }] }), 240);
  assert.equal(expectedMin('2026-12-04', { ...S, turnos: [{ dias: [5], inicio: '22:00', fim: '02:00' }] }), 240); // vira a noite
});
test('Sexta-feira Santa 2026 = 03/04', () => { assert.equal(nationalHolidays(2026).get('2026-04-03'), 'Sexta-feira Santa'); });
test('resumo do mês: extras diárias, saldo e valor', () => {
  const es = [
    { data: '2026-12-01', inicio: '08:00', fim: '12:00' }, { data: '2026-12-01', inicio: '13:00', fim: '19:00' }, // ter 10h -> +2h
    { data: '2026-12-02', inicio: '08:00', fim: '14:00' },                                                         // qua 6h
    { data: '2026-12-05', inicio: '09:00', fim: '12:00' },                                                         // sáb 3h extra
  ];
  const r0 = monthSummary(es, 2026, 11, S, '2026-12-05');
  assert.equal(r0.totalMin, 19 * 60); assert.equal(r0.extraMin, 5 * 60);
  assert.equal(r0.extraUtilMin, 120); assert.equal(r0.extraFolgaMin, 180);
  assert.equal(r0.esperadoAteHojeMin, 4 * 480); // 1,2,3,4 dez
  assert.equal(r0.saldoMin, 19 * 60 - 32 * 60);
  assert.equal(r0.valorExtra, 0); // sem valor extra por padrão
  const r1 = monthSummary(es, 2026, 11, { ...S, heRemunerada: true, valorHora: 40 }, '2026-12-05');
  assert.equal(Math.round(r1.valorExtra), 2 * 60 + 3 * 80);
});
test('sobreposição', () => {
  assert.ok(overlaps({ data: '2026-12-01', inicio: '08:00', fim: '12:00' }, { data: '2026-12-01', inicio: '11:00', fim: '13:00' }));
  assert.ok(!overlaps({ data: '2026-12-01', inicio: '08:00', fim: '12:00' }, { data: '2026-12-01', inicio: '12:00', fim: '13:00' }));
});
test('CSV e normalização', () => {
  const rows = parseCSV('data;inicio;fim\r\n01/12/2026;8h;12:00\r\n');
  assert.equal(normDate(rows[1][0]), '2026-12-01'); assert.equal(normTime(rows[1][1]), '08:00');
});
test('fim igual ao início = 0 (não 24h)', () => { assert.equal(entryMinutes({ inicio: '16:39', fim: '16:39' }), 0); });

import { periodRange, shiftPeriod, rangeSummary, reportCSV, toCSV } from '../js/calc.js';
test('períodos e relatório', () => {
  assert.deepEqual(periodRange('semana', '2026-12-05'), ['2026-11-30', '2026-12-06']);
  assert.deepEqual(periodRange('mes', '2026-12-05'), ['2026-12-01', '2026-12-31']);
  assert.deepEqual(periodRange('ano', '2026-12-05'), ['2026-01-01', '2026-12-31']);
  assert.equal(shiftPeriod('mes', '2026-12-05', 1), '2027-01-01');
  const es = [{ id: 'a', data: '2026-11-30', inicio: '08:00', fim: '18:00', pausaMin: 60 }, { id: 'b', data: '2026-12-01', inicio: '08:00', fim: '12:00' }];
  const r = rangeSummary(es, '2026-11-30', '2026-12-06', S, '2026-12-06');
  assert.equal(r.totalMin, 13 * 60); assert.equal(r.extraMin, 60); assert.deepEqual(Object.keys(r.meses), ['2026-11', '2026-12']);
  const csv = reportCSV(es, '2026-11-30', '2026-12-06', S);
  assert.match(csv, /30\/11\/2026;segunda;08:00;18:00;60;;;9:00;9,00/);
  assert.match(csv, /HORAS POR MÊS/); assert.match(csv, /novembro\/2026;1;9:00;8:00;1:00/);
  assert.match(csv, /TOTAL DO PERÍODO\r\nDias trabalhados;Horas;Previsto;Extra;Saldo;Horas \(decimal\)\r\n2;13:00;40:00;1:00;-27:00;13,00/);
});

test('modo só horas extras: todo tempo é extra, separado em úteis e folgas', () => {
  const es = [{ id: 'a', data: '2026-12-01', inicio: '18:00', fim: '20:00' }, { id: 'b', data: '2026-12-05', inicio: '09:00', fim: '10:30' }];
  const r = rangeSummary(es, '2026-12-01', '2026-12-31', { ...DEFAULT_SETTINGS, heRemunerada: true, valorHora: 40 }, '2026-12-31');
  assert.equal(r.extraMin, 210); assert.equal(r.extraUtilMin, 120); assert.equal(r.extraFolgaMin, 90);
  assert.equal(r.esperadoMin, 0); assert.equal(r.saldoMin, 210);
  assert.equal(Math.round(r.valorExtra), Math.round(2 * 40 * 1.5 + 1.5 * 40 * 2));
});

test('reivindicação: registros antigos ficam pendentes; marcados somam em reivindicadas', () => {
  const es = [{ id: 'a', data: '2026-12-01', inicio: '18:00', fim: '20:00' },
    { id: 'b', data: '2026-12-01', inicio: '21:00', fim: '22:00', reivindicado: '2026-12-10' },
    { id: 'c', data: '2026-12-05', inicio: '09:00', fim: '10:30', reivindicado: '2026-12-10' }];
  const r = rangeSummary(es, '2026-12-01', '2026-12-31', DEFAULT_SETTINGS, '2026-12-31');
  assert.equal(r.extraMin, 270); assert.equal(r.reivMin, 150); assert.equal(r.pendMin, 120); assert.equal(r.nReiv, 2);
  assert.equal(r.meses['2026-12'].reivMin, 150);
  // com jornada: só a parte extra do dia conta, proporcional aos registros marcados
  const S2 = { ...DEFAULT_SETTINGS, controleJornada: true };
  const es2 = [{ id: 'x', data: '2026-12-01', inicio: '08:00', fim: '17:00', pausaMin: 60 },
    { id: 'y', data: '2026-12-01', inicio: '18:00', fim: '20:00', reivindicado: '2026-12-10' }];
  const r2 = rangeSummary(es2, '2026-12-01', '2026-12-01', S2, '2026-12-31');
  assert.equal(r2.extraMin, 120); assert.equal(r2.reivMin, 24); assert.equal(r2.pendMin, 96);
  assert.match(toCSV(es, DEFAULT_SETTINGS), /reivindicado_em[\s\S]*;10\/12\/2026/);
});
test('normalização recusa datas e horas impossíveis', () => {
  assert.equal(normDate('31/02/2026'), null); assert.equal(normDate('2026-13-01'), null);
  assert.equal(normDate('5/1/26'), '2026-01-05'); assert.equal(normDate('2026-1-5'), '2026-01-05');
  assert.equal(normTime('25:00'), null); assert.equal(normTime('8:75'), null); assert.equal(normTime('18:30:00'), '18:30');
});
test('total de horas digitado: minutos escritos com "m" ou "min"', async () => {
  const { horasParaMin, fmtH } = await import('../js/calc.js');
  assert.equal(horasParaMin('100'), 6000); assert.equal(horasParaMin('12:30'), 750); assert.equal(horasParaMin('2h'), 120);
  assert.equal(horasParaMin('1,5'), 90); assert.equal(horasParaMin('90min'), 90); assert.equal(horasParaMin('45m'), 45);
  assert.equal(fmtH(-0.4), '0h00'); assert.equal(fmtH(-90), '-1h30');
});
test('backup CSV guarda o lançamento de período', async () => {
  const { toCSV } = await import('../js/calc.js');
  const csv = toCSV([{ tipo: 'periodo', data: '2026-01-01', ate: '2026-06-30', minutos: 6000, inicio: '—', fim: '—', descricao: 'x' }], DEFAULT_SETTINGS);
  const r = parseCSV(csv); assert.equal(r[0].at(-1), 'periodo_ate'); assert.equal(r[1].at(-1), '30/06/2026'); assert.equal(r[1][6], '100,00');
});
test('anotações: a fazer pela data mais próxima, feitas da mais recente, total previsto', () => {
  const r = separarNotas([
    { id: 'a', minutos: 60 }, { id: 'b', data: '2026-12-30', minutos: 90 }, { id: 'c', data: '2026-12-23' },
    { id: 'd', feita: true, feitaEm: '2026-12-10', minutos: 500 }, { id: 'e', feita: true, data: '2026-12-20' },
  ]);
  assert.deepEqual(r.fazer.map((n) => n.id), ['c', 'b', 'a']);
  assert.deepEqual(r.feitas.map((n) => n.id), ['e', 'd']);
  assert.equal(r.previstoMin, 150);
});
test('descrições recentes: mais nova primeiro, sem repetir nem trazer vazias', () => {
  const l = [{ data: '2026-12-01', inicio: '08:00', descricao: 'Folha', categoriaId: 'a' }, { data: '2026-12-03', inicio: '08:00', descricao: 'folha ', categoriaId: 'b' },
    { data: '2026-12-02', inicio: '08:00', descricao: 'Silva' }, { data: '2026-12-04', inicio: '08:00', descricao: '' }];
  assert.deepEqual(descricoesRecentes(l), [{ descricao: 'folha', categoriaId: 'b' }, { descricao: 'Silva', categoriaId: '' }]);
});
test('chave do registro: igual para o mesmo conteúdo, diferente se o horário muda', () => {
  const e = { id: '1', data: '2026-12-01', inicio: '18:00', fim: '19:00', pausaMin: 0, descricao: 'X' };
  assert.equal(chaveRegistro(e), chaveRegistro({ ...e, id: '2', pausaMin: '0', descricao: ' x' }));
  assert.notEqual(chaveRegistro(e), chaveRegistro({ ...e, fim: '20:00' }));
});

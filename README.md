# Minhas Horas

Site simples para registrar **horas extras** (e, se quiser, a jornada regular) de quem trabalha em casa.

- **Registrar**: cronômetro com pausa, atividades em etiquetas e botão para adicionar horário manualmente.
- **Histórico**: semana, mês ou ano, com horas por dia e por atividade. **Exportar PDF** gera o relatório do período.
- **Anotações**: lembretes de horas extras a fazer e já feitas, com dia, horas e atividade opcionais. Não entram nos totais; **Lançar horas** cria o registro e marca a anotação como feita.
- **Ajustes** (pop-up): nome de quem faz as horas, switch "Registrar também a jornada regular", valor da hora extra (%), feriados locais, atividades e backup em CSV.
- Modo claro (branco) e escuro (marrom). Funciona no computador e no celular.

Os dados ficam salvos **no próprio navegador** (localStorage). Use sempre o mesmo navegador e faça backup em Ajustes › Dados.

## Desenvolvimento
Site estático, sem build: HTML + CSS + JavaScript (módulos ES). Publicado na Vercel a partir deste repositório.

```
python3 -m http.server 8080      # abrir http://localhost:8080
node --test tests/calc.test.mjs  # testes dos cálculos
python3 tools/build-single.py    # gera ../minhas-horas.html (arquivo único, também usado no Claude)
```

## Logs técnicos (erros, travamentos e uso)
`js/logs.js` registra, só no site publicado, erros de JavaScript, promessas rejeitadas, falhas de carregamento,
travamentos (quadros longos e página parada) e um resumo de uso (tempo aberto e cliques por botão).
Nada de conteúdo dos registros nem dados pessoais: e-mails, números longos e textos são removidos antes do envio.
Os eventos vão para a coleção `logs` do Firestore (só criação pelo site; leitura só pela conta de leitura em `firestore.rules`).
Limites: 60 eventos e 12 envios por visita. Para desligar num aparelho: `localStorage.setItem('mh:logs', 'off')`.

```
firebase deploy --only firestore:rules                         # publica as regras (uma vez, e quando mudarem)
MH_LOGS_TOKEN=... NODE_USE_ENV_PROXY=1 node tools/logs.mjs --dias=7   # relatório dos últimos 7 dias
MH_LOGS_TOKEN=... node tools/logs.mjs --apagar-ate=AAAA-MM-DD         # faxina dos logs antigos
```
Ao mudar o site, atualize `VERSAO` em `js/logs.js` para saber em qual versão cada problema apareceu.

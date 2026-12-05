# Minhas Horas

Site simples para registrar **horas extras** (e, se quiser, a jornada regular) de quem trabalha em casa.

- **Registrar**: cronômetro com pausa, atividades em etiquetas e botão para adicionar horário manualmente.
- **Histórico**: semana, mês ou ano, com horas por dia e por atividade. **Exportar PDF** gera o relatório do período.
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

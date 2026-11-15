# SeuDente — Landing Demo

Landing page premium demonstrativa criada por Zaion. Marca conceitual, sem vínculo com clínica real.

## Visual
- Dark: dark cyan (#083b46), texto azul-marinho claro (#b5ddfb).
- Light: baby blue (#c5e0f4), texto azul (#164e91).
- Ilustração dental SVG original, tipografia editorial, tratamentos, jornada, FAQ, agendamento e temas persistentes.
- HTML, CSS e JavaScript sem framework ou etapa de build. Links e assets relativos funcionam no GitHub Pages /Landing_Demo/.

## Executar
Abra index.html no navegador ou use `npx serve .`. Não precisa instalar dependências para o site.

## Configuração
Edite config.js. A demo não coleta dados nem envia mensagens. Para usar um contato real, confirme os dados e defina `demo: false` e `whatsapp` com DDI/DDD/número. O botão abrirá um rascunho no WhatsApp, sem enviar automaticamente.

O registro CRO começa vazio e não aparece. Antes de usar como publicidade real, confirmar responsável, registro, contatos, procedimentos oferecidos e demais exigências aplicáveis. Não há depoimentos, avaliações, resultados clínicos ou credenciais inventadas.

## Publicação no GitHub Pages
Settings → Pages → Source: GitHub Actions. O workflow incluído valida a página e publica a pasta raiz após push em main.
URL esperada após habilitar: https://zaionluz.github.io/Landing_Demo/

## Testes
`npm install`, `npx playwright install chromium`, `npm test`.
Verifica os dois temas, persistência, navegação mobile, modal de tratamentos, FAQ, simulação sem envio, ausência de overflow em 360–1440px e erros de execução.
Fontes: Google Fonts (DM Sans, Manrope, Instrument Serif); há fallbacks locais.

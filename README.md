# Corte & Navalha — Landing Demo

Landing page premium de barbearia, criada por Zaion. Marca, serviços, preços e barbeiros são fictícios.

## Visual
- Cores tiradas do poste de barbearia: azul-marinho, vermelho (#b51f33), creme (#f4ede1) e latão.
- Dark: fundo azul-noite (#0d1628), destaques em latão (#e5b662) e blocos vermelhos.
- Light: fundo creme (#f4ede1), texto azul-marinho (#14213d), destaques em vermelho (#a81c30) e blocos azul-marinho.
- Tipografia Bodoni Moda + Archivo. Tema persistente (localStorage).
- HTML, CSS e JS puros, sem build.

## Movimento
- Poste com faixas em hélice (`assets/faixas.svg`), girando só com `transform`. Para quando sai da tela.
- O título é cortado na diagonal uma vez, ao abrir. O mesmo corte abre a faixa da experiência, a janela de detalhes e a troca de tema.
- A comanda se preenche com o preço e o tempo do próprio cardápio e recebe um carimbo na reserva simulada.
- Com "reduzir movimento" ligado, ou sem JavaScript, todo o conteúdo já aparece pronto.

## Executar
Abra index.html ou rode `npx serve .`.

## Configuração
Edite config.js. Com `demo: false` e `whatsapp` preenchido, a reserva abre um rascunho no WhatsApp.

## Testes
`npm install`, `npx playwright install chromium`, `npm test`.

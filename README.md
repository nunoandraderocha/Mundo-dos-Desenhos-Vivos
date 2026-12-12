# Mundo dos Desenhos Vivos 🐠

Uma aplicação web estática onde os desenhos das crianças ganham vida. O primeiro cenário é um aquário partilhado com peixes que nadam de forma autónoma.

## Fase 1 — Aquário funcional
- Cenário aquático desenhado em Canvas 2D.
- Peixes de demonstração com movimento autónomo, oscilação e viragem nas margens.
- Bolhas, plantas, luz e fundo marinho.
- Seleção de peixes por toque/clique.
- Adição de peixes até ao limite de 20.
- Pausa/continuação da animação.
- Persistência local do aquário através de IndexedDB.
- Interface responsiva e compatível com GitHub Pages.

## Executar
Sem processo de build nem dependências de runtime. Servir a pasta por HTTP(S), por exemplo com `python3 -m http.server 8000`, e abrir `http://localhost:8000`.

## Testes
`npm test` (Node.js apenas para desenvolvimento/CI).

## GitHub Pages
O workflow `.github/workflows/deploy.yml` publica automaticamente a branch `main`. Em Settings → Pages, selecionar GitHub Actions como source.
URL esperada: https://nunoandraderocha.github.io/Mundo-dos-Desenhos-Vivos/

## Arquitetura
- `src/aquarium/`: mundo, peixes e ambiente.
- `src/animation/`: movimento e separação simples entre peixes.
- `src/storage/`: persistência local.
- `styles/`: interface responsiva.
- `tests/`: testes unitários.

## Próximas fases
- Fase 2: captura/importação e scanner.
- Fase 3: integração de desenhos reais e persistência das personagens.
- Fase 4: polimento, acessibilidade e testes em dispositivos reais.

Os desenhos originais serão preservados; os efeitos de animação serão aplicados em runtime.

# Test verdicts

## 2026-12-12 — Fase 1 (primeira implementação)

| Teste | Resultado | Estado |
|---|---|---|
| Movimento horizontal | Avança de acordo com velocidade e delta temporal limitado | PASS |
| Limite direito | Inverte direção e permanece dentro do aquário | PASS |
| Limites verticais | Mantém o peixe dentro dos limites | PASS |
| Separação simples | Peixes próximos recebem impulso de afastamento | PASS |
| Sintaxe dos módulos JavaScript | node --check em todos os módulos da aplicação | PASS |
| Interface responsiva | CSS com breakpoint para ecrãs estreitos | Implementado; inspeção visual em dispositivos pendente |
| Persistência IndexedDB | Guardar e recuperar estado do aquário | Implementado; teste de browser pendente |

**Resultado dos testes unitários:** 4 aprovados, 0 falhados.

**Estado global:** Fase 1 implementada; validação funcional em browser/dispositivos reais ainda pendente.


## 2026-12-12 — Recorte e animação
- Criada bateria automatizada para recorte: limites do peixe, remoção do papel, preservação de brancos internos, exclusão de sujidade isolada, barbatanas/cauda, transparência e imagem sem peixe.
- Template SVG simplificado e recortado ao viewBox que contém apenas cauda, corpo e barbatanas.
- Desenhos importados nadam com os restantes peixes e recebem oscilação/rotação subtil para parecerem vivos.


## 2026-12-12 — Visitantes ocasionais do aquário
- Gato curioso: aparece ocasionalmente, atravessa parte do aquário e brinca com a pata.
- Mergulhador: atravessa o aquário de tempos a tempos, com barbatanas, máscara e bolhas.
- Visitantes desenhados em Canvas, sem imagens externas, com movimento baseado no tempo e dimensões responsivas.
- Testes: cadência, movimento, saída de cena e adaptação ao tamanho do aquário.

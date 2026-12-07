# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: the presenting team** (Gabriel Bezerra Cabral, José Lucas Dantas de Lima, Leonardo Martins Rodrigues, Luis Gabriel Paiva Soares — Bacharelado em Ciência da Computação, UEPB Campus VII, Patos-PB). They project the game on a classroom screen and drive it live, demonstrating each of the four pillars of Computational Thinking while explaining the base article.
- **Audience in the room:** Profa. Suéllen Rodrigues Ramos da Silva (Leitura e Produção de Texto I — GRAD.02946) and classmates. They watch from a distance on the projector, and many open the same site on their phones through the QR Code.

## Product Purpose

Mente Criativa is a demonstrative interactive piece that turns the article *O Pensamento Computacional como Ferramenta de Suporte ao Desenvolvimento de Diferentes Aprendizagens* (Camargo, Lima, Pernas & Yamin — RBIE v. 31, p. 289–306, jun. 2023, DOI 10.5753/rbie.2023.2856) into four hands-on experiments — Decomposição, Reconhecimento de Padrões, Abstração and Algoritmos — each with three progressive levels. Success means the audience understands each pillar by watching it happen, and can connect it back to what the article found in Bagé-RS.

## Positioning

Not a quiz. Every pillar is a manipulable demonstration with a "Demonstrar ao vivo" mode, paired with a side panel that cites the exact article pages and the Bagé-RS field finding for that pillar. The content is tied to one specific, real article and its unplugged-computing recommendation.

## Operating Context

- Live academic presentation (Unidade II project), projected on a classroom screen, operated by mouse/keyboard.
- Secondary access on phones via QR Code on the Folder & QR tab.
- Hosted on GitHub Pages: https://leomartlns.github.io/mente-criativa-uepb/ (repo LeoMartlns/mente-criativa-uepb).
- Companion materials: the ABNT project document, the fichamento, and the 4K editorial folder.

## Capabilities and Constraints

- 4 pillars × 3 levels = 12 demonstrative levels; progress persisted in `localStorage`.
- Each pillar has manual interaction, a live auto-demonstration, reset, and level navigation.
- Folder & QR tab: three folder image variants with PNG download, QR Code to the live site, article synthesis, and team credits.
- Light and dark themes.
- Stack: React 19 + TypeScript + Vite + Tailwind CSS v4, lucide-react, qrcode.react; static deploy via GitHub Actions.

## Brand Commitments

- The game stays 100% demonstrative (never a quiz), with 4 pillars × 3 levels and the "Demonstrar ao vivo" action.
- The "Conexão com o Artigo" side panel stays on every pillar.
- Institutional credits (UEPB, disciplina, professora, equipe, artigo) appear only on the Folder & QR tab, not on the game screens.
- Name: "Mente Criativa"; language: Brazilian Portuguese.

## Evidence on Hand

- Real article metadata, findings, page references and team data in `src/data/articleContent.ts`.
- Folder images in `public/folder/` (tríptico claro, tríptico escuro, card vertical).
- Field data from the article: 60 schools in Bagé (45 with labs), 1.604 6th-grade students, 6 schools investigated, 100% questionnaire participation. No testimonials, usage metrics or external endorsements exist; none may be invented.

## Product Principles

1. Show, don't quiz: every concept is understood by manipulating or watching it.
2. Every pillar points back to the article — page numbers and the Bagé-RS finding are always one glance away.
3. Readable from the back of the room: the projector is the primary screen.
4. Game first; institutional context lives in its own tab.

## Accessibility & Inclusion

Target WCAG 2.2 AA (contrast, keyboard operation, visible focus, reduced motion). No formal institutional requirement.

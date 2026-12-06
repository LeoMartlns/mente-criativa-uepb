# Mente Criativa — Jogo dos Quatro Pilares do Pensamento Computacional

> **Produto de Divulgação Científica (Unidade II)**  
> **Instituição:** Universidade Estadual da Paraíba (UEPB) — Campus VII (Governador Antônio Mariz) — Patos/PB  
> **Centro / Curso:** Centro de Ciências Exatas e Sociais Aplicadas (CCEA) — Bacharelado em Ciência da Computação  
> **Componente Curricular:** Leitura e Produção de Texto I (LPT I – `GRAD.02946`)  
> **Docente:** Profa. Suéllen Rodrigues Ramos da Silva

---

## Sobre o Projeto

**Mente Criativa** é um jogo demonstrativo e interativo construído em **React + TypeScript + Vite + Tailwind CSS**, concebido para traduzir ao público leigo os fundamentos e descobertas do artigo científico:

> CAMARGO, Leandro da Silva; LIMA, Claudio Cleverson de; PERNAS, Ana Marilza; YAMIN, Adenauer. O Pensamento Computacional como Ferramenta de Suporte ao Desenvolvimento de Diferentes Aprendizagens. **Revista Brasileira de Informática na Educação (RBIE)**, Porto Alegre, v. 31, p. 289-306, 2023. DOI: `10.5753/rbie.2023.2856` (*Qualis CAPES A3*).

Em vez de um questionário tradicional (quiz), o jogo oferece **4 bancadas demonstrativas interativas** com **12 níveis progressivos** (3 níveis por pilar) e recurso **"Demonstrar ao Vivo"** para apresentações em sala:

1. **Pilar 01 · Decomposição:** Divisão modular de estruturas acopladas (3×4, 4×4 e 4×5) em submódulos independentes que recompõem o todo em tempo real.
2. **Pilar 02 · Reconhecimento de Padrões:** Sincronização de ciclos periódicos, ondas simétricas e matrizes 2D com extração automática da regra de compressão.
3. **Pilar 03 · Abstração:** Remoção de camadas de ruído visual em mapas inspirados em Bagé-RS para modelar grafos matemáticos e traçar caminhos mínimos.
4. **Pilar 04 · Algoritmos (Computação Desplugada):** Programação visual em blocos passo a passo e estruturas de repetição (`REPETIR 2× / 3×`) no pátio da escola.
5. **Material Complementar (Folder & QR Code):** Visualização e download do folder editorial em alta resolução, síntese estruturada do artigo e QR Code de acesso rápido.

---

## Equipe

| Discente | Matrícula | E-mail Institucional |
| :--- | :--- | :--- |
| **Gabriel Bezerra Cabral** | `2026281510064` | `b.cabral@aluno.uepb.edu.br` |
| **José Lucas Dantas de Lima** | `2026281510050` | `dantas.lucas@aluno.uepb.edu.br` |
| **Leonardo Martins Rodrigues** | `2026281510055` | `leonardo.martins@aluno.uepb.edu.br` |
| **Luis Gabriel Paiva Soares** | `2026281510025` | `luis.paiva@aluno.uepb.edu.br` |

---

## Como Executar Localmente

```bash
# Instalar dependências
npm install

# Executar em modo de desenvolvimento
npm run dev

# Gerar build de produção
npm run build
```

## Publicação Online (GitHub Pages)

O projeto conta com deploy automatizado via GitHub Actions em `.github/workflows/deploy.yml`, disponibilizando a aplicação em:

`https://leomartlns.github.io/mente-criativa-uepb/`

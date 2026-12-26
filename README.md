# RuaLíngua — Companheiro de Idiomas do Cotidiano

PWA mobile-first para aprender **inglês** e **espanhol da Espanha** (extensível para outros idiomas) do jeito que realmente se fala nas ruas.

## Funcionalidades
- **Flashcards por categorias** com **Inbox**, repetição espaçada e áudio (Web Speech API).
- **Captura rápida global (`+`)** para anotar expressões enquanto assiste YouTube, talk shows ou ouve músicas.
- **Gramática ↔ Mídia**: tópicos essenciais com status manual, exemplos de rua e recomendações externas (*Abrir fora*, *O que reparar lá*, *Assisti* e *Anotar card*).
- **Roadmap de estudo** com checklist de progresso.
- **Exportar PDF / Imprimir apostila** (Roadmap + Gramática + Flashcards recortáveis).
- **Modo escuro**, **notificações PWA** e **backup JSON**.

## Rodar localmente
```bash
npm install
npm run dev
```

## Publicar no Render (Static Site)
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Rewrite Rule:** `/*` → `/index.html` (já configurado em `render.yaml`)

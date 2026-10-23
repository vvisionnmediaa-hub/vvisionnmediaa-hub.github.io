# Lucas Toledo — Portfólio

Site de uma página (HTML, CSS e JS puros, sem build). Feito para hospedar no GitHub Pages.

## Estrutura

```
index.html          conteúdo e seções
styles.css          visual
main.js             vidro canelado do hero, player, cursor, animações
assets/video/       vídeos locais (H.264, comprimidos para web)
assets/img/         posters, capas do YouTube e favicon
```

## Ver no computador

```bash
python3 -m http.server 8765
```

Depois abra http://localhost:8765

## Publicar no GitHub Pages

1. Crie um repositório no GitHub. Se o nome for `SEU-USUARIO.github.io`, o site fica em `https://SEU-USUARIO.github.io`.
2. Dentro desta pasta:

```bash
git init && git add . && git commit -m "Portfólio" && git branch -M main
git remote add origin https://github.com/SEU-USUARIO/SEU-REPO.git
git push -u origin main
```

3. No GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**.
4. Em um ou dois minutos o site fica no ar.

## Adicionar ou trocar vídeos

- **YouTube:** copie um `<button class="card" data-play="youtube" data-id="ID_DO_VIDEO" ...>` no `index.html`, troque o ID e salve a capa em `assets/img/yt/ID_DO_VIDEO.jpg`
  (`https://i.ytimg.com/vi/ID_DO_VIDEO/maxresdefault.jpg`).
- **Vídeo local:** exporte em H.264, até uns 30 MB (o GitHub recusa arquivos acima de 100 MB), coloque em `assets/video/` e use `data-play="local" data-src="assets/video/arquivo.mp4"`.
- **Instagram:** `data-play="instagram" data-id="CODIGO_DO_REEL"` (o código vem da URL `instagram.com/reel/CODIGO/`).

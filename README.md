# engineering.rafalski.dev — portfolio

Statyczna strona: `index.html` (o mnie), `powertrak.html`, `jigi.html`, `style.css`.
Bez frameworka i bez builda.

## Do uzupełnienia
Wszystko, co jest na żółto z przerywaną ramką (`class="todo"`), to miejsca do wpisania.
Szukaj w plikach: `todo` i `placeholder`.

## Zdjęcia i model 3D
- Zdjęcia wrzuć do `img/` pod nazwami z placeholderów (np. `img/powertrak-main.jpg`)
  i podmień `<div class="placeholder">…</div>` na `<img src="img/…" alt="…">`.
- Model przyrządu: zapisz jako `models/jig.glb`. Podgląd 3D na stronie `jigi.html`
  włączy się sam. Z Fusiona wyeksportuj STL/OBJ i przekonwertuj do GLB
  (np. Blender: File → Export → glTF 2.0 .glb).

## Wdrożenie na subdomenę (Vercel, za darmo)
1. Wrzuć folder do repo na GitHubie.
2. vercel.com → Add New → Project → wybierz repo → Deploy (bez ustawień).
3. Project → Settings → Domains → dodaj `engineering.rafalski.dev`.
4. U rejestratora domeny dodaj rekord DNS:
   `CNAME  engineering  →  cname.vercel-dns.com`
5. HTTPS włączy się automatycznie (domeny .dev go wymagają).

Netlify i GitHub Pages działają tak samo: CNAME subdomeny na ich adres.

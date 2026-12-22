# «Знайди свій тук-тук» — проба

Зібрана сторінка, не частина гри: гра її не завантажує. Код: репозиторій TukTuk-OS, `client/src/find/` (PR #16). Тут руками нічого не правити.

Оновити: у TukTuk-OS `client/` виконати `npx vite build --base ./ --outDir <тека>`, скопіювати `find/index.html`, його файли з `assets/` і `favicon.svg` в цю теку та замінити в `index.html` шляхи `../assets/` і `../` на `./`.

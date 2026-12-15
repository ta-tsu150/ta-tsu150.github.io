# README の図

ルートの `README.md` が貼っている図。`architecture.mjs` が SVG を組み立て、
そのまま PNG まで書き出す。

| ファイル | 内容 |
| --- | --- |
| `architecture-pipeline` | push から GitHub Pages まで。型チェックと Lint が門になっていること |
| `architecture-routing` | 3ページと `prerender.routes` / `ignore` の役割 |
| `architecture-data` | `profile.ts` を出どころに、画面と head の両方が組み立てられること |
| `architecture-first-paint` | 初回描画 1628ms → 668ms と、その内訳 |

## 作り直し方

```bash
node .github/images/architecture.mjs
```

4枚ぶんの `.svg` と `.png` を上書きする。PNG は論理幅の2倍（1600px）。
`sharp` は `npm install` で入る（`@nuxt/image` の依存）。

構成を変えたら図も直す。中身は `architecture.mjs` の `build*()` にある。

## PNG を貼っている理由

SVG の文字は**見る人の端末のフォント**で描かれる。手元で `GitHub Actions` に
合わせた箱が、別の端末では文字がはみ出す。PNG にすれば、確認した見た目のまま届く。

代わりに README の `![...]` の alt には、図の内容を文章で書いてある。画像が
読めない環境でも、図が伝えていることは読める。

## ここに置いている理由

`tools/` は gitignore されている。PNG はコミットするので、それを作る側も一緒に
置いておかないと、構成を変えた人が図を描き直せない。

`.github/` は GitHub Pages に配信されないので、この一式はサイトの表示に 1 バイトも足さない。

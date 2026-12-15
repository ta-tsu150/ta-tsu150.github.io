# ta-tsu150.github.io

市野 達也（Tatsuya Ichino）のポートフォリオサイトのソースコード。

https://ta-tsu150.github.io/

UI ライブラリも CSS フレームワークも使っていない。素の CSS と Vue のスコープ付き
スタイルだけで組んで、初回表示の速さ・アクセシビリティ・印刷のそれぞれを、
推測ではなく計測と生成物の確認で決めている。

## 技術スタック

| | |
| --- | --- |
| フレームワーク | Nuxt 4（静的生成）/ Vue 3 / TypeScript（strict） |
| 画像・アイコン | `@nuxt/image`（ipx）/ `@nuxt/icon`（lucide） |
| 検査 | `vue-tsc` / ESLint（`@nuxt/eslint`） |
| 配信 | GitHub Actions → GitHub Pages |
| 問い合わせ | Formspree（フォーム id だけを持ち、メールアドレスはリポジトリに置かない） |

サーバーもデータベースも持たない。ビルド時にすべての HTML を書き出して、
あとは静的ファイルを配るだけ。

## ビルドと配信

![ビルドと配信の流れ。ローカルで生成物を確認して main に push すると、GitHub Actions が npm ci・型チェック・Lint・静的生成の順に実行し、型チェックと Lint のどちらかが落ちればビルドに進まない。成功すると .output/public を GitHub Pages に配信する](.github/images/architecture-pipeline.png)

型チェックと Lint は**ビルドより前**に置いてある。後ろに置くと、壊れたものを
一度公開してから気づくことになるため。

リポジトリの **Settings → Pages → Source** は **GitHub Actions**（"Deploy from
a branch" ではない）。

## ページと生成

![ページと生成の関係。nuxt.config.ts の crawlLinks がリンクを辿ってページを見つけ、routes に書いた3つを必ず生成する。/ と /playground はリンクから辿れるが、/private はどこからもリンクしないので手で書く必要がある。/terraclue/ は同じオリジンに見えるが別リポジトリの別アプリなので、クローラが追わないよう ignore に入れる](.github/images/architecture-routing.png)

静的生成では、**生成されなかったページは存在しない**。`crawlLinks` はリンクを
辿って見つける仕組みなので、どこからもリンクしないページは自分で名乗る必要がある。

`ignore` には、同じアカウントの別リポジトリ（GitHub Pages の Project Pages）の
パスを入れている。`/terraclue/` のように**同一オリジンに見える別アプリ**を
クローラが追いかけると、生成できずにビルドごと落ちるため。

## 表示内容の出どころ

![表示内容の出どころ。app/data/profile.ts にプロフィール・Works・スキル・経歴・Playground のタイルがまとまっていて、app/types/profile.ts の union 型が存在しない Works への参照をビルド時に落とす。データは画面のコンポーネントと nuxt.config.ts の両方から読まれ、title・description・og・構造化データを組み立てる。head タグは app.vue に書かない](.github/images/architecture-data.png)

文言はすべて `app/data/profile.ts` にある。文章を直すときに触るのはこの1ファイルだけ。

肩書きの出どころは `profile.role` と `profile.tagline` の1か所しかない。以前は
`<title>`・構造化データ・画面の3通りに食い違っていた。

Works の id は union 型で、存在しない Works をスキルタグから参照すると**型チェックで落ちる**。

## 初回表示の速さ

![初回描画の短縮。400kbps・遅延400ms の環境で、対策前 1628ms が対策後 668ms になった。内訳はそれぞれ別に計測していて、CSS の HTML へのインライン化が初回描画 1612ms から 936ms、画面外への content-visibility がレイアウト処理 約1.3秒から約0.5秒、modulepreload を外す対策は低速回線でのみ効く](.github/images/architecture-first-paint.png)

- **CSS を HTML にインライン化**した。描画をブロックする往復が1つ減る
- 画面外のセクションに **`content-visibility`** を当て、初回のレイアウト処理を遅らせた
- **`modulepreload` を外した**。高優先度の先読みが、文書そのものの帯域を奪っていた

3つ目は普通の回線では効かない。低速回線で測って初めて見えた。

### 計測にもとづく指定

数字で決めた箇所は、変えたら測り直す決まりにしている。

| 箇所 | 値 | 根拠 |
| --- | --- | --- |
| `contain-intrinsic-size` | 390px 幅 1176 / 2906 / 3245px<br>1280px 幅 820 / 1107 / 1955px | 実測値。古いままだとスクロールバーの長さが狂い、ページ内リンクが手前に着地する |
| 画像品質 | 90 | 200×200 のアバターで 18.6KB → 9.9KB。差は平均 1.67/255・PSNR 41dB で、描画サイズでは見えない |
| 欧文フォント | 21.8KB の可変 woff2 | `@fontsource-variable/space-grotesk` の latin サブセットを同梱。CDN から読むと「DNS→TLS→CSS→フォント」の連鎖を third-party で作り直すことになる |

**日本語の Web フォントは入れない。** 数百KB〜数MBで、インライン化と
`content-visibility` で削った分を一度に食い潰す。見出しの欧文だけに
Space Grotesk を当て、日本語は端末のフォントに任せている。

## アクセシビリティ

- スキップリンク、ドロワーのフォーカストラップと Esc、背景への `inert`
- 絞り込み結果の `aria-live` 通知。領域は常に DOM にあり、出現ではなく変化が読まれる
- `prefers-reduced-motion` で動きを止める
- **JS が無効なときはもちろん、JS は動くがバンドルが届かないときも本文が読める。**
  後者は head のインラインスクリプトのタイマーで担保していて、4秒で表示状態に戻す
- 印刷すると全文が白地に出る。折りたたんだ `<details>` も開いた状態で出る

## 開発中は正常に見えていた失敗

どれも手元では動いて見えていたもの。`npm run generate` を通す習慣と、
計測しないと分からなかった類のものを残しておく。

**`prerender.ignore` は前方一致。** Playground のタイルの `href` から自動で作って
いたところに、このサイト自身への `/` を持つタイルが増えた。結果、**全ルートが除外され、
HTML が1枚も無い `.output/public` を吐いたまま exit 0 した。** 型チェックも Lint も
ビルドも緑のまま、空のサイトが公開される一歩手前だった。いまは自サイトのルートを
除いている。

**CSS のミニファイアは、同じプロパティの2行を1行に畳んで後ろだけを残す。**
`-webkit-backdrop-filter` を後ろに書くとフォールバックではなく本体が消え、
現行 Chrome では指定ごと無くなる。prefixed を先に書く。`100vh` / `100svh` のような
フォールバックは `@supports` で別のルールに分ける。

**`animationend` は描画されたフレームでしか発火しない。** スライドショーの送りを
進捗バーのアニメーション終了で組んでいたが、タブを裏に回すとアニメーションごと
止まり、戻ってきても再開しない。計測すると、7000ms で終わるはずの区間で
イベントが来ていなかった。`setTimeout` と `visibilitychange` に組み直した。

**クリックはフォーカスを置いていく。** スライドショーの矢印を押すと自動送りが
止まったまま戻らなかった。キーボードで入ったときだけ止める意図だったのに、
マウスのクリックでもフォーカスが居座っていた。`:focus-visible` で判定している。

## 公開してよい情報

業務の Works は、**業種とシステム種別まで**にしている。顧客名・製品名・社内システム名・
実績値は書かない。書いているのは、自分の役割と担当範囲、使った技術と構成、
技術的な課題と解法。

勤務先のシステムについて、セキュリティ上の不備の具体像は書かない。

## ディレクトリ構成

```
app/
  data/profile.ts       表示内容（プロフィール・スキル・Works・経歴・Playground）
  types/profile.ts      表示内容の型
  pages/
    index.vue           ポートフォリオ本体（1ページにセクションを並べる）
    playground.vue      個人制作の一覧
    private.vue         個人的なページ（どこからもリンクしない）
  components/           セクションとタイルのコンポーネント
  composables/          テーマ、スクロール表示、フォーカストラップなど
  utils/                スクロール表示の状態、キーボード操作の判定
  assets/css/main.css   デザイントークンと共通スタイル
  assets/*.md           元画像から配信用の画像を作る手順
public/
  images/               配信される画像一式（ファビコン・OG 画像を含む）
  fonts/                Space Grotesk の latin サブセット
.github/
  workflows/deploy.yml  型チェック → Lint → 生成 → Pages
  images/               この README の図
```

`public/` はそのまま公開される。表示に必要な寸法より大きい画像は置かない。

## 開発

```bash
npm install
```

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー（http://localhost:3000） |
| `npm run generate` | 静的サイトを `.output/public` に生成 |
| `npm run preview` | 生成物をローカルで確認 |
| `npm run typecheck` | 型チェック（`vue-tsc`） |
| `npm run lint` | ESLint（`--fix` 版は `npm run lint:fix`） |

**push する前に `npm run generate && npm run preview` を通す。**
描画をブロックする資産の扱い、`content-visibility` の挙動、CSS のミニファイ結果は、
開発サーバーでは再現しない。上の「開発中は正常に見えていた失敗」がその実例。

## デプロイ

`main` への push で `.github/workflows/deploy.yml` が動き、`nuxt generate` の結果を
GitHub Pages に公開する。型チェックか Lint が落ちれば、ビルドもデプロイも走らない。

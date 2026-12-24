# ogurilab.org

[cosense-site-kit](https://github.com/shinyaoguri/cosense-site-kit) で生成する ogurilab の研究室サイト。
コンテンツは [Cosense](https://scrapbox.io)（旧 Scrapbox）で執筆し、`#publish` を付けたページが公開されます。

- **データソース**: Cosense プロジェクト（`cosense.config.ts` の `source.project`）
- **テーマ**: `theme/`（cosense-theme-lab をこのリポジトリに vendoring。編集自由。フレームワーク `@cosense-site-kit/*` のみ npm 由来）
- **デプロイ**: Cloudflare Pages（プロジェクト `ogurilab-org` + 独自ドメイン ogurilab.org）。`.github/workflows/deploy.yml` が 10 分ごとの cron で Cosense と main の変更を確かめ、変更があれば再フェッチ→ビルド→`doctor`→公開（[ADR 0004](./docs/decisions/0004-frequent-cron-with-change-check.md)・[0006](./docs/decisions/0006-cron-every-10-minutes.md)）。
  Cloudflare 側の Git 連携によるビルドは**意図的に無効化**している（`deployments_enabled: false`）。Cosense の編集は git のコミットを生まないため push 起点のビルドでは記事の更新を拾えず、定期実行できる Actions 側に公開経路を一本化している。再有効化すると公開経路が二重になるので注意。
  この設定の反映として、Cloudflare ダッシュボード（Workers & Pages）にはオレンジのアイコンと**「デプロイが一時停止されました」（Deployments paused）が常時表示される**。これは異常ではなく、Git 連携によるビルドを止めてある状態を指している。`wrangler pages deploy` による公開はこの表示と無関係に動くため、公開が生きているかは Actions の `deploy website` の実行結果で判断する。
- **CI**: `.github/workflows/ci.yml` が PR ごとにユニットテスト・ビルド検証（fetch→ビルド→`doctor`）・型検査を回す。公開はしない。
  `doctor` は結果をログに残すだけで PR を落とさない（fail 条件のほとんどが Cosense 側の編集起因で、コード変更と無関係に赤くなるため）。
  コンテンツを検査するゲートは、コンテンツを公開する経路である `deploy.yml` 側に置いている（下記）。

### 公開前ゲート

`deploy.yml` はビルドの後・公開の前に `cosense-site doctor` を挟み、fail なら公開しない。fail 条件（公開 0 件・`.site` の `code:site.yaml` がパース失敗・nav / home の参照切れ・slug 衝突）はどれも**今公開されているサイトより悪いものを出す**状態にあたる。

止まったときに起きるのは「サイトが消える」ではなく「**直前のデプロイが配信され続ける**」。Cosense 側を直せば次の cron（10 分以内）で自動的に復帰する。warn 止まりの項目（broken link）は exit code に影響しないのでゲートには入らない。

止まったことに気付けるよう、失敗した run は `deploy-blocked` ラベル付きの Issue を 1 件だけ自動で起票する。**直したらその Issue を close すること**（open のままだと次の失敗が起票されない）。

承知のうえで公開したいときは、手動実行で `skip_doctor: true` を付けるとゲートを飛ばせる。

```bash
gh workflow run "deploy website" -f skip_doctor=true
```

### スケジュール実行の維持

GitHub は**リポジトリに 60 日間アクティビティが無いとスケジュール実行を自動で無効化**する。ワークフローの実行自体は活動に数えられない。このサイトはコンテンツを Cosense に置くため、記事を書いてもコミットが生まれず、放置すると cron が止まる（実際に 292 日間止まっていた）。

対策として `deploy.yml` が月に一度だけ `.github/last-deploy.json` を更新してコミットし、リポジトリを活動状態に保っている。ログに現れる `chore: 稼働記録を更新する (YYYY-MM)` はこの仕組みによるもの。

止まってしまった場合、`gh workflow enable "deploy website"` は**名前解決に失敗して黙って何もしない**（`state` は `active` を返すのに実体は無効のままで、dispatch してもジョブが 0 件のまま滞留する）。**ID 指定で有効化すること**。

```bash
gh api -X PUT repos/ogurilab/ogurilab.org/actions/workflows/99228705/enable
```


## 開発

```bash
npm install
npm run fetch   # Cosense からページ取得 → .cosense-cache/
npm run dev     # http://localhost:4321
```

## コマンド

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバ |
| `npm run fetch` | Cosense から再フェッチ |
| `npm run build` | fetch + `astro build` → `dist/` |
| `npm run preview` | ビルド結果のプレビュー |
| `npm test` | `theme/lib/` のユニットテスト（Cosense にはアクセスしない。[ADR 0007](./docs/decisions/0007-unit-tests-for-theme-logic.md)） |
| `npm run check` | 型検査（`astro check`。[ADR 0008](./docs/decisions/0008-type-check-in-ci.md)） |
| `npm run validate` | 中間データの検証 |
| `npm run doctor` | 公開前チェック（公開 0 件・参照切れ・slug 衝突など。`deploy.yml` のゲートと同じもの） |

## テンプレート

ページごとの見せ方は `theme/templates/` が持ちます。`.site` の `templates:` マッピングか、
Cosense ページの `#template/<名前>` タグで割り当てます。

| テンプレート | 用途 |
|---|---|
| `page` | 既定。ふつうの記事 |
| `sections` | セクションを積み上げた案内ページ（About / Research など）→ [書き方](./docs/sections-template.md) |
| `members` | `code:members.yaml` からのメンバー一覧 |
| `publications` | `code:publications.yaml` からの論文一覧 |
| `contact` | 問い合わせ先をカードで並べるページ。題名が `Contact` なら指定しなくても使われる |

## トップページ

トップの中身はすべて Cosense から作られます。

| 場所 | 元になる Cosense の内容 |
|---|---|
| 見出し下の文章 | ホームページ（`.site` の `home.page` = `Welcome`）の段落すべて |
| News | `.site` の `posts.tag` が付いたページの新しい順（件数は `posts.limit`） |
| About | About ページの Mission / Vision の見出しと、その下の小見出し・段落 |
| Gallery | ホームページに貼った画像。足りない分はニュースの画像で補う |

## `.site` で変えられる表示

`code:site.yaml` に書くと、リポジトリを触らずに変えられます。どれも省略でき、省略すると下の値になります。

```yaml
about:                 # トップの About 欄
  page: About          # 元にするページ。省略時はナビの About が指すページ
  mission: Mission     # この文字を含む見出しを理念として読む
  vision: Vision       # この文字を含む見出しを柱の一覧として読む
talks:
  tag: 対外発表         # Research の「最近の発表」に並べるニュースのタグ
labels:                # 見出しに添える文字
  intro: Digital Culture Lab.      # 起動画面。省略時はサイト説明の最初の 1 文
  home_news: 最近の活動
  home_about: 研究室について
  home_gallery: 研究室の様子
  contact_title: お問い合わせ
  news_caption: 研究室の活動
  news_description: ニュース・お知らせ
  gallery_caption: 研究室の記録
  gallery_description: 研究室の活動・発表で使われた画像のアーカイブ
  nav:                 # ナビの項目に添える訳
    About: 研究室について
favicon: https://example.com/icon.png   # 画像の URL か、画像のあるページ名。省略時は public/favicon.png
```

「最近の発表」には、タグが無くても題名に「発表しました」を含むニュースが並びます。

## 業績とメンバーの書き方

次の項目を書くと、その値がそのまま使われます。書かなければ、これまでどおり文字列の書き方から判定します。

```yaml
# code:publications.yaml
publications:
  - year: 2026.05
    authors: 山田太郎, 佐藤花子
    title: 論文の題名
    source: 情報処理学会研究報告, Vol.2026-DCC-43, No.6, pp.1-7
    event: 第43回情報処理学会DCC研究会   # 一覧でまとめる発表先の名前
awards:
  - year: 2026
    authors: 山田太郎, 佐藤花子
    title: 論文の題名                     # publications と同じ題名なら論文にも受賞が付く
    source: 全国大会2026 学生奨励賞       # 賞の正式な名前
    prize: 学生奨励賞                     # 論文の一覧に添える短い名前
```

```yaml
# code:members.yaml
groups:
  - name: 卒業生
    alumni: true          # 卒業年度ごとに分けて並べる
    members:
      - name: 山田太郎
        role: 学士
        graduated: 2025   # 卒業した年度
```

## ライセンス

コードは [MIT License](./LICENSE) です。`theme/` の vendoring 元の [cosense-theme-lab](https://github.com/shinyaoguri/cosense-theme-lab) 由来のコードも、このリポジトリでは MIT で公開します。

次のものは MIT の対象外です。

- **研究室のロゴとファビコン**: すべての権利を留保します。`public/logo.svg`・`public/favicon.png` のほか、コードに埋め込まれた「d」マークの図形（`LogoMark.astro`・`Intro.astro`・`home.astro`）も含みます
- **サイトの本文と写真**: Cosense にあり、このリポジトリには含まれません
- **外部サービスのロゴ**（X・GitHub など）: それぞれの権利者に帰属します

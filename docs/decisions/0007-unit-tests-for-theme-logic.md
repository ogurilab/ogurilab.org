# 0007. theme/lib/ のロジックだけを vitest でテストする

## 状態

有効

## 文脈

このリポジトリにはユニットテストが無く、PR の検証はビルドと `doctor` だけだった
(#89)。どちらも「ビルドが通るか」「公開できる状態か」を見るもので、**表示される
内容が正しいか**は見ていない。

`theme/lib/` には Cosense の本文から見せ方を決める処理がある (セクションの
レイアウト判定、`members.yaml` の読み取り、ニュースの日付と説明文)。ここが
壊れてもビルドは通り、違う見た目や抜けた項目がそのまま公開される。

## 決定

- **vitest で `theme/lib/` の関数をテストする**。対象は `sections.ts`・`members.ts`・
  `news.ts` から始める。テストは `test/` に置き、`npm test` で動かす
- 入力は**テスト内に書いた固定のデータ**だけにする。Cosense には取りに行かない。
  コード変更と無関係に PR が赤くなるのを避ける方針 ([0002](./0002-doctor-as-deploy-gate.md))
  を崩さないため
- `ci.yml` で fetch より前に実行し、失敗したら PR を落とす。`deploy.yml` には入れない
- 記事の内容の検査は `doctor`、Cosense の記法のパースは `@cosense-site-kit/core` 側の
  テストが受け持つ。ここでは重ねない

### 却下した案

- **テストを持たず、ビルドと `doctor` で担保する**: 保守の手間は無いが、ビルドの通る
  表示の誤りは目で見つけるしかない
- **Publications の整形まで最初から含める**: 処理が `publications.astro` の中に
  あり、テストするには先に `theme/lib/` への切り出しが要る。テストの導入と
  切り出しを同じ PR に混ぜない
- **Astro の `getViteConfig` を使う**: `astro.config.ts` の `cosense()` が動いて
  Cosense への取得が走るため、固定データだけで回せなくなる

## 影響

- `vitest` が開発時の依存に加わり、Dependabot の更新対象になる
- `theme-utils` が読み込む Astro の仮想モジュールは `vitest.config.ts` で差し替えて
  いる。上流が仮想モジュールを増やすと、ここにも追記が要る
- `.astro` ファイルの中の処理と見た目は対象外のまま。見た目は従来どおり PR の
  before / after 画像で確かめる

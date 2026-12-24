# 0008. astro check を CI で回す

## 状態

有効

## 文脈

このリポジトリには `tsconfig.json` が無く、`.astro` と `theme/` の型を検査していな
かった (#139)。`theme/` は `@cosense-site-kit/*` の API とデータ構造に依存しており、
依存の更新で API が変わっても、ビルドが通る限り気付けない。

## 決定

- **`astro check` を `npm run check` とし、`ci.yml` で失敗したら PR を落とす**
- ビルドの後に置く。ページの型は `astro build` が作る `.astro/` にあり、これが無いと
  `astro:content` を解決できないため
- `deploy.yml` には入れない。型の誤りは PR の段階で直すもので、記事の公開を止める
  理由にはならない

型検査の結果はコードと依存だけで決まり、Cosense の編集では変わらない。コード変更と
無関係に PR が赤くなるのを避ける方針 ([0002](./0002-doctor-as-deploy-gate.md)) とは
ぶつからない。

### 却下した案

- **`tsc --noEmit` だけを回す**: `.astro` の中を検査できない。このテーマの処理の
  多くは `.astro` にある
- **手元でだけ使い、CI では回さない**: 依存の更新は Dependabot の PR で来るので、
  手元で気付く機会が無い

## 影響

- `@astrojs/check`・`typescript`・`@types/node` が開発時の依存に加わる
- `typescript` は `@astrojs/check` が対応する版に合わせる必要があり、メジャー更新は
  先に対応状況を確かめる

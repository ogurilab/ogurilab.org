# 設計判断の記録 (ADR)

このディレクトリは、コードを読んでも復元できない「なぜそうしたのか」を残す場所です。
1 ファイル 1 決定、**状態 / 文脈 / 決定 / 影響** の 4 節で書きます。

- 番号は連番 (`NNNN-短い説明.md`)。決定を覆すときは**古い ADR を書き換えず**、
  新しい ADR を足して古い方の状態を `廃止` / `置換 (→ NNNN)` に更新する
- 「何をしたか」は git log と PR が持っています。ここに書くのは**却下した案と、
  その理由**です

| # | 決定 | 状態 |
|---|---|---|
| [0001](./0001-publish-via-actions-cron.md) | 公開経路を GitHub Actions の cron に一本化する | 有効 |
| [0002](./0002-doctor-as-deploy-gate.md) | doctor を CI でなく公開前ゲートに置く | 有効 |
| [0003](./0003-heartbeat-commit-keeps-cron-alive.md) | 稼働記録コミットでスケジュール実行を維持する | 有効 |
| [0004](./0004-frequent-cron-with-change-check.md) | cron を 15 分間隔にし、変更検知でビルドを省く | 間隔のみ置換 (→ 0005) |
| [0005](./0005-cron-every-3-hours.md) | cron の間隔を 3 時間に広げる | 置換 (→ 0006) |
| [0006](./0006-cron-every-10-minutes.md) | cron の間隔を 10 分に詰める | 有効 |
| [0007](./0007-unit-tests-for-theme-logic.md) | theme/lib/ のロジックだけを vitest でテストする | 有効 |
| [0008](./0008-type-check-in-ci.md) | astro check を CI で回す | 有効 |

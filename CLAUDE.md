# Git-command-karuta の作業ルール

## 言語
- Markdown ファイル（README.md、docs/ 以下など）の説明文は日本語で書く
- コミットメッセージは日本語で書く

## ブランチ
- `main` に直接コミットして push してよい（作業用ブランチやプルリクエストは不要）

## 構成
- HTML・CSS・JavaScript のみで作る（ビルド不要、ライブラリなし）
- 札のデータ（解説の文章も含む）は `js/cards.js`、ゲームの処理は `js/game.js`、解説ページは `guide.html` と `js/guide.js`
- 札を足したら、Git で実際に動くことを確かめ、`GIT_VERSION.min` を見直す
- 仕様は `docs/SPEC.md` にまとめる

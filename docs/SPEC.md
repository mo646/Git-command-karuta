# Git-command-karuta 仕様（たたき台）

## コンセプト
git コマンドを覚えるための、1人用タイムアタック式カルタ。

## 決定事項
| 項目 | 内容 |
|---|---|
| 遊び方 | 1人でタイムアタック |
| モード | 「コマンドを当てる」（説明を読んでコマンドの札を取る）と「コマンドの意味を当てる」（コマンドを読んで説明の札を取る）を切り替え可能 |
| 対象の Git | Git 2.25 以降（Git 2.43.0 で全コマンドの動作を確認） |
| 難易度 | 初級・上級から選択 |
| 公開先 | GitHub Pages |
| 札の枚数 | 各難易度 90 枚（全 180 枚）。最初にあった中級はなくし、その札は初級と上級に振り分けた |
| 解説ページ | `guide.html` で全部の札の説明と使用例を見られる |
| アイコン | iPhone のホーム画面用に 180×180 の PNG を用意 |

## ゲームの流れ
1. **スタート画面**で、難易度とモードを選ぶ
2. **場**に取り札を 12 枚並べる（選んだ難易度の札からランダムに選ぶ。まだ出ていない札から順に出し、全部の札が一度ずつ出るまで同じ札は出さない。一巡したら数え直す）
3. **読み札**を画面上部に表示する（1文字ずつ表示して「読み上げ」の雰囲気を出す）
4. 正しい取り札をクリックまたはタップする
   - 正解：札が場から消えて、次の読み札へ
   - お手つき：札が揺れて、タイムに +3 秒
5. 12 枚すべて取ったら**結果画面**へ
   - タイム（ペナルティ込み）とお手つき数を表示する
   - 難易度・モードごとの自己ベストをブラウザに保存する（localStorage）

## 札の候補
| 難易度 | コマンド |
|---|---|
| 初級 | `init` `clone` `status` `add` `commit -m` `push` `pull` `fetch` `log` `diff` `branch` `switch` `switch -c` `merge` `remote -v` |
| 中級 | `stash` `stash pop` `restore` `restore --staged` `reset --soft HEAD~1` `reset --hard` `commit --amend` `revert` `tag` `rebase` `log --oneline --graph` `diff --staged` `branch -d` `push -u origin` `cherry-pick` |
| 上級 | `rebase -i` `reflog` `bisect` `worktree add` `blame` `clean -fd` `add -p` `commit --fixup` `push --force-with-lease` `submodule update --init` `sparse-checkout` `stash -p` `log -S` `switch --orphan` `rerere` |

上の表は最初の案。現在は中級をなくし、初級・上級を各 90 枚に増やしている（一覧は解説ページか `js/cards.js` を参照）。

## 技術
- HTML・CSS・JavaScript のみ（ビルド不要、ライブラリなし）
- 札のデータは `js/cards.js` にまとめ、追加しやすくする
- スマホでも遊べるレスポンシブ表示
- GitHub Pages は `main` ブランチのルートから公開する

## 構成案
```
index.html    … ゲームの画面
guide.html    … コマンド解説のページ
css/style.css
js/cards.js   … 札データ（解説の文章も含む）
js/game.js    … ゲームの処理
js/guide.js   … 解説ページの処理
icons/        … ホーム画面用のアイコン
docs/SPEC.md  … この仕様
```

## 今回は作らないもの（将来の候補）
- 読み上げ音声
- オンラインランキング
- CPU 対戦・2人対戦

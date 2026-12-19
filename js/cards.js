/*
 * 札データ
 * cmd  : コマンド（<...> は引数の例）
 * desc : そのコマンドで何ができるか
 * 札を増やすときは、各難易度の配列に { cmd, desc } を足してください。
 * 1 回のゲームでは、選んだ難易度の札から 12 枚をランダムに使います。
 */
/*
 * 対象の Git バージョン
 * min    : 収録したコマンドがすべて使える最小バージョン
 *          （いちばん新しいのは git sparse-checkout set で、Git 2.25 から）
 * tested : 全コマンドを実際に動かして確認したバージョン
 * 札を足したら、min を見直してください。
 */
const GIT_VERSION = { min: '2.25', tested: '2.43.0' };

const CARDS = {
  beginner: [
    { cmd: 'git init', desc: '新しいリポジトリを作る' },
    { cmd: 'git clone <url>', desc: 'リモートのリポジトリを手元に複製する' },
    { cmd: 'git status', desc: '作業ツリーの状態を確認する' },
    { cmd: 'git add <file>', desc: '変更をステージに載せる' },
    { cmd: 'git commit -m "<msg>"', desc: 'ステージした変更をメッセージ付きで記録する' },
    { cmd: 'git push', desc: '手元のコミットをリモートへ送る' },
    { cmd: 'git pull', desc: 'リモートの変更を取得して、今のブランチに統合する' },
    { cmd: 'git fetch', desc: 'リモートの変更を取得だけする（統合はしない）' },
    { cmd: 'git log', desc: 'コミットの履歴を見る' },
    { cmd: 'git diff', desc: 'まだステージしていない変更の差分を見る' },
    { cmd: 'git branch', desc: 'ブランチの一覧を見る' },
    { cmd: 'git switch <branch>', desc: '別のブランチに切り替える' },
    { cmd: 'git switch -c <branch>', desc: '新しいブランチを作って切り替える' },
    { cmd: 'git merge <branch>', desc: '指定したブランチを今のブランチに統合する' },
    { cmd: 'git remote -v', desc: '登録されているリモートのURLを確認する' },
  ],
  intermediate: [
    { cmd: 'git stash', desc: '作業中の変更を一時的に退避する' },
    { cmd: 'git stash pop', desc: '退避しておいた変更を取り出して戻す' },
    { cmd: 'git restore <file>', desc: 'ファイルの変更を取り消して元に戻す' },
    { cmd: 'git restore --staged <file>', desc: 'ステージから下ろす（変更そのものは残す）' },
    { cmd: 'git reset --soft HEAD~1', desc: '直前のコミットを取り消し、変更はステージに残す' },
    { cmd: 'git reset --hard', desc: '作業中の変更をすべて捨てて、最後のコミットの状態に戻す' },
    { cmd: 'git commit --amend', desc: '直前のコミットを修正する' },
    { cmd: 'git revert <commit>', desc: '指定したコミットを打ち消す、新しいコミットを作る' },
    { cmd: 'git tag <name>', desc: 'コミットにタグ（目印）を付ける' },
    { cmd: 'git rebase <branch>', desc: '今のブランチのコミットを、指定したブランチの先に付け替える' },
    { cmd: 'git log --oneline --graph', desc: '履歴を1行ずつ、枝分かれの図付きで見る' },
    { cmd: 'git diff --staged', desc: 'ステージ済みの変更の差分を見る' },
    { cmd: 'git branch -d <branch>', desc: 'マージ済みのブランチを削除する' },
    { cmd: 'git push -u origin <branch>', desc: 'ブランチを初めてpushし、追跡先として設定する' },
    { cmd: 'git cherry-pick <commit>', desc: '別のブランチの特定のコミットだけを取り込む' },
  ],
  advanced: [
    { cmd: 'git rebase -i HEAD~3', desc: '直近のコミットをまとめたり、並べ替えたりする' },
    { cmd: 'git reflog', desc: 'HEADが動いた記録を見る（消えたコミットの救出に）' },
    { cmd: 'git bisect', desc: '二分探索で、バグを生んだコミットを探す' },
    { cmd: 'git worktree add <path> <branch>', desc: '別のディレクトリに作業ツリーを追加する' },
    { cmd: 'git blame <file>', desc: '各行を最後に変更したコミットと人を調べる' },
    { cmd: 'git clean -fd', desc: '追跡していないファイルとディレクトリを削除する' },
    { cmd: 'git add -p', desc: '変更を部分ごとに選んでステージする' },
    { cmd: 'git commit --fixup <commit>', desc: 'あとで既存のコミットにまとめる前提の、修正コミットを作る' },
    { cmd: 'git push --force-with-lease', desc: 'リモートが想定どおりのときだけ強制pushする' },
    { cmd: 'git submodule update --init', desc: 'サブモジュールを初期化して取得する' },
    { cmd: 'git sparse-checkout set <dir>', desc: '一部のディレクトリだけを作業ツリーに展開する' },
    { cmd: 'git stash -p', desc: '変更を部分ごとに選んで退避する' },
    { cmd: 'git log -S "<text>"', desc: '指定した文字列を追加・削除したコミットを探す' },
    { cmd: 'git switch --orphan <branch>', desc: '履歴を持たない新しいブランチを作る' },
    { cmd: 'git rerere', desc: '一度解決したコンフリクトの解決方法を記録して再利用する' },
  ],
};

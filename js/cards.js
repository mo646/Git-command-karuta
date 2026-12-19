/*
 * 札データ
 * cmd     : コマンド（<...> は引数の例）
 * desc    : そのコマンドで何ができるか（札に書く短い説明）
 * detail  : 解説ページに載せる、くわしい説明
 * example : 解説ページに載せる使用例（複数行は \n で区切る）
 *
 * 札を増やすときは、各難易度の配列に { cmd, desc, detail, example } を足してください。
 * 1 回のゲームでは、選んだ難易度の札から 12 枚を使います。
 * 前回のゲームで出た札は、次のゲームではできるだけ出さないようにしています。
 */

/*
 * 対象の Git バージョン
 * min    : 収録したコマンドがすべて使える最小バージョン
 *          （いちばん新しいのは git sparse-checkout set で、Git 2.25 から）
 * tested : 全コマンドを実際に動かして確認したバージョン
 * 札を足したら、min を見直してください。
 */
const GIT_VERSION = { min: '2.25', tested: '2.43.0' };

const LEVEL_LABELS = { beginner: '初級', intermediate: '中級', advanced: '上級' };

const CARDS = {
  beginner: [
    {
      cmd: 'git init',
      desc: '新しいリポジトリを作る',
      detail: '今いるディレクトリに .git フォルダを作り、Git で管理できるようにします。プロジェクトを始めるときに一度だけ実行します。',
      example: 'mkdir my-app\ncd my-app\ngit init',
    },
    {
      cmd: 'git clone <url>',
      desc: 'リモートのリポジトリを手元に複製する',
      detail: 'リモートのリポジトリを、履歴ごと丸ごとダウンロードします。複製元は自動で origin という名前のリモートとして登録されます。',
      example: 'git clone https://github.com/example/repo.git',
    },
    {
      cmd: 'git status',
      desc: '作業ツリーの状態を確認する',
      detail: '変更したファイル、ステージ済みのファイル、まだ Git が追跡していないファイルを一覧で表示します。迷ったら、まずこれを実行しましょう。',
      example: 'git status',
    },
    {
      cmd: 'git add <file>',
      desc: '指定したファイルの変更をステージに載せる',
      detail: '次のコミットに含める変更を選んで、ステージ（インデックス）に載せます。ステージに載せた変更だけがコミットされます。',
      example: 'git add index.html',
    },
    {
      cmd: 'git add .',
      desc: '今いるディレクトリ以下の変更をまとめてステージに載せる',
      detail: '今いるディレクトリ以下の変更・新しいファイル・削除を、まとめてステージに載せます。関係ないファイルまで入らないよう、実行前に git status で確認すると安心です。',
      example: 'git status\ngit add .',
    },
    {
      cmd: 'git commit -m "<msg>"',
      desc: 'ステージした変更をメッセージ付きで記録する',
      detail: 'ステージに載せた変更を、1つのコミットとして履歴に記録します。-m のあとにメッセージを書くと、エディタを開かずにコミットできます。',
      example: 'git commit -m "トップページを追加"',
    },
    {
      cmd: 'git commit -am "<msg>"',
      desc: '追跡中のファイルの変更を、addせずにまとめてコミットする',
      detail: '-a は、Git が追跡しているファイルの変更を自動でステージに載せる指定です。新しく作ったファイル（まだ追跡していないファイル）は含まれないので注意しましょう。',
      example: 'git commit -am "誤字を修正"',
    },
    {
      cmd: 'git push',
      desc: '手元のコミットをリモートへ送る',
      detail: '今のブランチのコミットを、追跡先のリモートのブランチへ送ります。追跡先がまだ決まっていないブランチでは、git push -u origin <branch> を使います。',
      example: 'git push',
    },
    {
      cmd: 'git pull',
      desc: 'リモートの変更を取得して、今のブランチに統合する',
      detail: 'git fetch と git merge をまとめて行います。設定によっては、マージの代わりにリベースで統合します。',
      example: 'git pull',
    },
    {
      cmd: 'git fetch',
      desc: 'リモートの変更を取得だけする（統合はしない）',
      detail: 'リモートの最新の状態を取得して origin/main などに反映しますが、手元のブランチは変わりません。取り込む前に、何が変わったかを確かめたいときに使います。',
      example: 'git fetch\ngit log main..origin/main',
    },
    {
      cmd: 'git log',
      desc: 'コミットの履歴を見る',
      detail: '新しい順に、コミットのハッシュ・作者・日時・メッセージを表示します。画面がページ送りになったときは q キーで終了します。',
      example: 'git log',
    },
    {
      cmd: 'git log --oneline',
      desc: 'コミットの履歴を1行ずつ短く見る',
      detail: '1つのコミットを、短いハッシュとメッセージの1行で表示します。履歴の全体をざっと見たいときに便利です。',
      example: 'git log --oneline',
    },
    {
      cmd: 'git log -n 3',
      desc: '直近3件のコミットだけを見る',
      detail: '-n で表示する件数を指定します。git log -3 と書いても同じ意味です。',
      example: 'git log -n 3',
    },
    {
      cmd: 'git show <commit>',
      desc: '指定したコミットの内容と差分を見る',
      detail: 'コミットのメッセージや作者に加えて、そのコミットで何が変わったかの差分を表示します。コミットを省略すると、最新のコミット（HEAD）を表示します。',
      example: 'git show a1b2c3d',
    },
    {
      cmd: 'git diff',
      desc: 'まだステージしていない変更の差分を見る',
      detail: '作業ツリーとステージの差分を表示します。ステージ済みの変更は表示されないので、それを見たいときは git diff --staged を使います。',
      example: 'git diff',
    },
    {
      cmd: 'git branch',
      desc: '手元のブランチの一覧を見る',
      detail: '手元にあるブランチを一覧で表示します。今いるブランチには * が付きます。',
      example: 'git branch',
    },
    {
      cmd: 'git branch -a',
      desc: 'リモートのものも含めて、すべてのブランチの一覧を見る',
      detail: '手元のブランチに加えて、remotes/origin/main のようなリモート追跡ブランチも表示します。',
      example: 'git branch -a',
    },
    {
      cmd: 'git branch <name>',
      desc: '新しいブランチを作る（切り替えはしない）',
      detail: '今いるコミットから新しいブランチを作ります。作ったブランチに移るには、続けて git switch を実行します。',
      example: 'git branch feature/login\ngit switch feature/login',
    },
    {
      cmd: 'git branch -m <name>',
      desc: '今のブランチの名前を変える',
      detail: '今いるブランチの名前を変更します。git branch -m <old> <new> と書けば、別のブランチの名前も変えられます。',
      example: 'git branch -m main',
    },
    {
      cmd: 'git switch <branch>',
      desc: '別のブランチに切り替える',
      detail: '指定したブランチに切り替えて、作業ツリーをそのブランチの状態にします。Git 2.23 で追加された、git checkout のわかりやすい代わりのコマンドです。',
      example: 'git switch main',
    },
    {
      cmd: 'git switch -c <branch>',
      desc: '新しいブランチを作って切り替える',
      detail: '-c は create の意味で、ブランチを作ってすぐに切り替えます。昔からある git checkout -b と同じ動きです。',
      example: 'git switch -c feature/login',
    },
    {
      cmd: 'git merge <branch>',
      desc: '指定したブランチを今のブランチに統合する',
      detail: '指定したブランチの変更を、今いるブランチに取り込みます。両方のブランチで同じ箇所が変わっていると、コンフリクト（衝突）になります。',
      example: 'git switch main\ngit merge feature/login',
    },
    {
      cmd: 'git remote -v',
      desc: '登録されているリモートのURLを確認する',
      detail: '登録されているリモートの名前と、fetch と push に使う URL を表示します。',
      example: 'git remote -v',
    },
    {
      cmd: 'git remote add origin <url>',
      desc: 'リモートのリポジトリを origin という名前で登録する',
      detail: 'git init で作ったリポジトリに、push 先のリモートを登録します。origin はリモートの名前で、慣習としてよく使われます。',
      example: 'git remote add origin https://github.com/example/repo.git',
    },
    {
      cmd: 'git rm <file>',
      desc: 'ファイルを削除して、その削除をステージに載せる',
      detail: 'ファイルを作業ツリーから削除し、その削除をステージに載せます。ファイルは残したまま Git の管理から外したいときは --cached を付けます。',
      example: 'git rm old.txt',
    },
    {
      cmd: 'git mv <old> <new>',
      desc: 'ファイルの名前を変えて、その変更をステージに載せる',
      detail: 'ファイルの名前の変更や移動を行い、その変更をステージに載せます。',
      example: 'git mv index.htm index.html',
    },
    {
      cmd: 'git config --global user.name "<name>"',
      desc: 'コミットに記録する自分の名前を設定する',
      detail: 'コミットの作者として記録される名前を設定します。--global を付けると、そのパソコンのすべてのリポジトリで使われます。',
      example: 'git config --global user.name "Taro Yamada"',
    },
    {
      cmd: 'git config --global user.email "<email>"',
      desc: 'コミットに記録する自分のメールアドレスを設定する',
      detail: 'コミットに記録されるメールアドレスを設定します。公開するリポジトリでは、GitHub が用意している noreply のアドレスを使うと、本当のメールアドレスを公開せずに済みます。',
      example: 'git config --global user.email "12345+taro@users.noreply.github.com"',
    },
    {
      cmd: 'git help <command>',
      desc: 'コマンドの使い方を表示する',
      detail: '指定したコマンドのマニュアルを表示します。git <command> -h なら、短い使い方だけを表示します。',
      example: 'git help commit\ngit commit -h',
    },
    {
      cmd: 'git --version',
      desc: 'インストールされているGitのバージョンを確認する',
      detail: '「git version 2.43.0」のように表示されます。このかるたは Git 2.25 以降を前提にしています。',
      example: 'git --version',
    },
  ],
  intermediate: [
    {
      cmd: 'git stash',
      desc: '作業中の変更を一時的に退避する',
      detail: '変更をコミットせずに一時的に片付けて、作業ツリーを最後のコミットの状態に戻します。急に別のブランチで作業したくなったときに便利です。まだ追跡していないファイルも退避するには -u を付けます。',
      example: 'git stash\ngit switch hotfix',
    },
    {
      cmd: 'git stash pop',
      desc: '退避した変更を戻し、退避の記録からは消す',
      detail: 'いちばん新しく退避した変更を作業ツリーに戻し、退避の一覧から削除します。戻すときにコンフリクトした場合は、一覧に残ります。',
      example: 'git stash pop',
    },
    {
      cmd: 'git stash apply',
      desc: '退避した変更を戻す（退避の記録は残す）',
      detail: '退避した変更を戻しますが、退避の一覧には残しておきます。同じ変更を複数のブランチに当てたいときに使えます。',
      example: 'git stash apply stash@{1}',
    },
    {
      cmd: 'git stash list',
      desc: '退避した変更の一覧を見る',
      detail: '退避した変更が stash@{0}、stash@{1} … の形で、新しい順に並びます。',
      example: 'git stash list',
    },
    {
      cmd: 'git restore <file>',
      desc: 'ファイルの変更を取り消して元に戻す',
      detail: 'まだステージしていない変更を捨てて、ファイルを元に戻します。捨てた変更は取り戻せないので注意しましょう。',
      example: 'git restore index.html',
    },
    {
      cmd: 'git restore --staged <file>',
      desc: 'ステージから下ろす（変更そのものは残す）',
      detail: 'git add を取り消します。ファイルの中身の変更は、作業ツリーにそのまま残ります。',
      example: 'git restore --staged index.html',
    },
    {
      cmd: 'git reset --soft HEAD~1',
      desc: '直前のコミットを取り消し、変更はステージに残す',
      detail: 'コミットだけを取り消し、変更はステージに載ったままにします。コミットをやり直したいときに使います。HEAD~1 は「1つ前のコミット」という意味です。',
      example: 'git reset --soft HEAD~1\ngit commit -m "メッセージを書き直す"',
    },
    {
      cmd: 'git reset HEAD~1',
      desc: '直前のコミットを取り消し、変更はステージから外して残す',
      detail: '--mixed（何も付けないときの動き）で、コミットを取り消し、変更をステージからも外します。ファイルの中身の変更は残るので、選び直してコミットできます。',
      example: 'git reset HEAD~1',
    },
    {
      cmd: 'git reset --hard',
      desc: '作業中の変更をすべて捨てて、最後のコミットの状態に戻す',
      detail: 'ステージと作業ツリーの変更をすべて捨てて、最後のコミット（HEAD）の状態に戻します。捨てた変更は基本的に戻せないので、実行前に必ず確認しましょう。',
      example: 'git status\ngit reset --hard',
    },
    {
      cmd: 'git commit --amend',
      desc: '直前のコミットを修正する',
      detail: '直前のコミットに、今ステージしている変更を加えたり、メッセージを直したりします。コミットが作り直されるので、push 済みのコミットには使わないのが基本です。',
      example: 'git add forgotten.txt\ngit commit --amend',
    },
    {
      cmd: 'git revert <commit>',
      desc: '指定したコミットを打ち消す、新しいコミットを作る',
      detail: '指定したコミットの変更を逆向きに当てる、新しいコミットを作ります。履歴を書き換えないので、push 済みのコミットを取り消すのに向いています。',
      example: 'git revert a1b2c3d',
    },
    {
      cmd: 'git tag <name>',
      desc: 'コミットにタグ（目印）を付ける',
      detail: '今のコミットに名前を付けます。リリースしたバージョンの番号を付けるのによく使います。',
      example: 'git tag v1.0.0',
    },
    {
      cmd: 'git push --tags',
      desc: '手元のタグをまとめてリモートへ送る',
      detail: 'タグは git push だけでは送られないので、このコマンドでまとめて送ります。1つだけ送るなら git push origin <tag> です。',
      example: 'git push --tags',
    },
    {
      cmd: 'git rebase <branch>',
      desc: '今のブランチのコミットを、指定したブランチの先に付け替える',
      detail: '今のブランチのコミットを、指定したブランチの最新のコミットの先に作り直します。履歴が一直線になりますが、コミットが作り直されるので、ほかの人と共有しているブランチでは注意が必要です。',
      example: 'git switch feature/login\ngit rebase main',
    },
    {
      cmd: 'git rebase --continue',
      desc: 'コンフリクトを解決したあと、リベースを続ける',
      detail: 'リベースの途中で起きたコンフリクトを直して git add したあと、このコマンドで続きを進めます。',
      example: 'git add index.html\ngit rebase --continue',
    },
    {
      cmd: 'git rebase --abort',
      desc: 'リベースを中止して、始める前の状態に戻す',
      detail: 'リベースを途中でやめて、リベースを始める前の状態に戻します。コンフリクトの解決に困ったときの逃げ道です。',
      example: 'git rebase --abort',
    },
    {
      cmd: 'git merge --abort',
      desc: 'コンフリクト中のマージを中止して、マージ前の状態に戻す',
      detail: 'コンフリクトしたマージをやめて、マージを始める前の状態に戻します。',
      example: 'git merge --abort',
    },
    {
      cmd: 'git merge --no-ff <branch>',
      desc: '早送りできる場合でも、マージコミットを作って統合する',
      detail: '早送り（fast-forward）で済む場合でも、必ずマージコミットを作ります。ブランチでした作業のまとまりが、履歴に残ります。',
      example: 'git merge --no-ff feature/login',
    },
    {
      cmd: 'git pull --rebase',
      desc: 'リモートの変更を取得し、マージではなくリベースで統合する',
      detail: '手元のコミットを、取得したリモートのコミットの先に付け替えます。余計なマージコミットができず、履歴が一直線になります。',
      example: 'git pull --rebase',
    },
    {
      cmd: 'git fetch --prune',
      desc: 'リモートの変更を取得し、リモートで消えたブランチの情報を手元からも消す',
      detail: 'リモートで削除されたブランチに対応する origin/... の情報を、手元からも消します。git branch -a に古いブランチが残り続けるのを防げます。',
      example: 'git fetch --prune',
    },
    {
      cmd: 'git log --oneline --graph',
      desc: '履歴を1行ずつ、枝分かれの図付きで見る',
      detail: 'ブランチの分かれ方やマージの様子を、記号の線で表示します。--all を付けると、すべてのブランチをまとめて見られます。',
      example: 'git log --oneline --graph --all',
    },
    {
      cmd: 'git log --author="<name>"',
      desc: '指定した人のコミットだけを見る',
      detail: '作者の名前やメールアドレスの一部で、コミットを絞り込みます。',
      example: 'git log --author="Taro"',
    },
    {
      cmd: 'git diff --staged',
      desc: 'ステージ済みの変更の差分を見る',
      detail: '次のコミットに入る変更を確かめられます。--cached と書いても同じ意味です。',
      example: 'git add index.html\ngit diff --staged',
    },
    {
      cmd: 'git branch -d <branch>',
      desc: 'マージ済みのブランチを削除する',
      detail: 'マージが済んだブランチを削除します。マージしていない変更があると、安全のために削除を止めてくれます。',
      example: 'git branch -d feature/login',
    },
    {
      cmd: 'git branch -D <branch>',
      desc: 'マージしていないブランチも、強制的に削除する',
      detail: 'マージしていなくても削除します（--delete --force と同じ）。そのブランチにしかないコミットは見えなくなるので注意しましょう。',
      example: 'git branch -D experiment',
    },
    {
      cmd: 'git push -u origin <branch>',
      desc: 'ブランチを初めてpushし、追跡先として設定する',
      detail: '初めて push するときに -u（--set-upstream）を付けると追跡先が記録され、次からは git push や git pull だけで済みます。',
      example: 'git push -u origin feature/login',
    },
    {
      cmd: 'git push origin --delete <branch>',
      desc: 'リモートのブランチを削除する',
      detail: 'リモートにあるブランチを削除します。手元のブランチは消えません。',
      example: 'git push origin --delete feature/login',
    },
    {
      cmd: 'git remote set-url origin <url>',
      desc: '登録済みのリモートのURLを変更する',
      detail: 'リポジトリの移動や名前の変更で URL が変わったときに使います。',
      example: 'git remote set-url origin https://github.com/example/new-repo.git',
    },
    {
      cmd: 'git switch -',
      desc: '直前にいたブランチに戻る',
      detail: 'cd - と同じ感覚で、直前にいたブランチと行き来できます。',
      example: 'git switch main\ngit switch -',
    },
    {
      cmd: 'git cherry-pick <commit>',
      desc: '別のブランチの特定のコミットだけを取り込む',
      detail: '指定したコミットと同じ変更を、今のブランチに新しいコミットとして作ります。ほかのブランチの修正を1つだけ持ってきたいときに使います。',
      example: 'git cherry-pick a1b2c3d',
    },
  ],
  advanced: [
    {
      cmd: 'git rebase -i HEAD~3',
      desc: '直近のコミットをまとめたり、並べ替えたりする',
      detail: '直近3つのコミットについて、エディタで pick・squash・reword などを指定して履歴を整えます。コミットが作り直されるので、push 済みのコミットに使うときは注意が必要です。',
      example: 'git rebase -i HEAD~3',
    },
    {
      cmd: 'git rebase -i --autosquash <base>',
      desc: 'fixup用のコミットを、対象のコミットに自動でまとめる',
      detail: 'git commit --fixup で作ったコミットを、リベースの指示の一覧で対象のコミットのすぐ後ろに並べ、自動で fixup に設定します。',
      example: 'git commit --fixup a1b2c3d\ngit rebase -i --autosquash main',
    },
    {
      cmd: 'git rebase --onto <newbase> <upstream>',
      desc: 'ブランチの一部のコミットだけを、別の土台の上に付け替える',
      detail: '<upstream> より後のコミットだけを取り出して、<newbase> の上に付け替えます。間違ったブランチから分岐させてしまったときの修正などに使います。',
      example: 'git switch feature-b\ngit rebase --onto main feature-a',
    },
    {
      cmd: 'git reflog',
      desc: 'HEADが動いた記録を見る（消えたコミットの救出に）',
      detail: 'HEAD が指していたコミットの移り変わりを記録しています。reset や rebase で消えたように見えるコミットも、ここから見つけられます。',
      example: 'git reflog',
    },
    {
      cmd: 'git reset --hard HEAD@{1}',
      desc: 'reflogを使って、HEADが1つ前にいた位置まで戻す',
      detail: 'HEAD@{1} は、reflog に記録された「1つ前に HEAD がいた位置」を表します。間違えて reset や rebase をしてしまったときの取り消しに使えます。',
      example: 'git reflog\ngit reset --hard HEAD@{1}',
    },
    {
      cmd: 'git bisect',
      desc: '二分探索で、バグを生んだコミットを探す',
      detail: '問題のないコミットと問題のあるコミットを教えると、その間のコミットを順に取り出してくれます。good か bad かを答えていくと、原因のコミットまで絞り込めます。',
      example: 'git bisect start\ngit bisect bad\ngit bisect good v1.0.0',
    },
    {
      cmd: 'git bisect bad',
      desc: '二分探索の途中で、今のコミットにバグがあると記録する',
      detail: '二分探索の途中で、今取り出されているコミットで問題が起きることを伝えます。問題がないときは git bisect good です。終わったら git bisect reset で元に戻します。',
      example: 'git bisect bad\ngit bisect reset',
    },
    {
      cmd: 'git worktree add <path> <branch>',
      desc: '別のディレクトリに作業ツリーを追加する',
      detail: '1つのリポジトリで、複数のブランチを別々のディレクトリに同時に取り出せます。stash せずに、別の作業を並行して進められます。',
      example: 'git worktree add ../hotfix hotfix',
    },
    {
      cmd: 'git worktree list',
      desc: '追加した作業ツリーの一覧を見る',
      detail: 'このリポジトリの作業ツリーの場所と、それぞれが取り出しているブランチを一覧で表示します。不要になったものは git worktree remove で削除します。',
      example: 'git worktree list',
    },
    {
      cmd: 'git blame <file>',
      desc: '各行を最後に変更したコミットと人を調べる',
      detail: 'ファイルの各行について、最後に変更したコミット・作者・日時を表示します。',
      example: 'git blame index.html',
    },
    {
      cmd: 'git blame -L 10,20 <file>',
      desc: '指定した行の範囲だけ、最後に変更したコミットと人を調べる',
      detail: '-L で行番号の範囲を指定して、その部分だけを調べます。大きなファイルで便利です。',
      example: 'git blame -L 10,20 index.html',
    },
    {
      cmd: 'git clean -fd',
      desc: '追跡していないファイルとディレクトリを削除する',
      detail: '-f は削除を実行する指定、-d はディレクトリも対象にする指定です。消したファイルは戻せないので、先に git clean -nd で何が消えるかを確かめましょう。',
      example: 'git clean -nd\ngit clean -fd',
    },
    {
      cmd: 'git add -p',
      desc: '変更を部分ごとに選んでステージする',
      detail: '変更のかたまり（hunk）ごとに、y（ステージする）・n（しない）などを答えて選べます。1つのファイルの変更を、複数のコミットに分けたいときに便利です。',
      example: 'git add -p index.html',
    },
    {
      cmd: 'git stash -p',
      desc: '変更を部分ごとに選んで退避する',
      detail: 'git add -p と同じように、退避する変更をかたまりごとに選べます。',
      example: 'git stash -p',
    },
    {
      cmd: 'git commit --fixup <commit>',
      desc: 'あとで既存のコミットにまとめる前提の、修正コミットを作る',
      detail: '「fixup! 元のメッセージ」というコミットを作ります。あとで git rebase -i --autosquash を使うと、対象のコミットに自動でまとめられます。',
      example: 'git commit --fixup a1b2c3d',
    },
    {
      cmd: 'git commit --allow-empty -m "<msg>"',
      desc: '変更がなくても、空のコミットを作る',
      detail: 'ファイルの変更がなくてもコミットを作ります。CI（自動テスト）をもう一度動かしたいときなどに使われます。',
      example: 'git commit --allow-empty -m "CIを再実行"',
    },
    {
      cmd: 'git push --force-with-lease',
      desc: 'リモートが想定どおりのときだけ強制pushする',
      detail: '強制 push する前に、リモートのブランチが自分の知っている状態から変わっていないかを確かめます。ほかの人の push を誤って消すのを防げるので、--force より安全です。',
      example: 'git rebase main\ngit push --force-with-lease',
    },
    {
      cmd: 'git submodule update --init',
      desc: 'サブモジュールを初期化して取得する',
      detail: 'サブモジュール（リポジトリの中に組み込んだ別のリポジトリ）を初期化して、記録されているコミットを取り出します。clone のときに --recurse-submodules を付けても同じことができます。',
      example: 'git submodule update --init --recursive',
    },
    {
      cmd: 'git sparse-checkout set <dir>',
      desc: '一部のディレクトリだけを作業ツリーに展開する',
      detail: '大きなリポジトリで、必要なディレクトリだけを作業ツリーに展開します。Git 2.25 で追加されたコマンドです。',
      example: 'git sparse-checkout set docs src/app',
    },
    {
      cmd: 'git log -S "<text>"',
      desc: '指定した文字列を追加・削除したコミットを探す',
      detail: '指定した文字列の出てくる回数が変わったコミットを探します。ある関数がいつ追加されたか、いつ消されたかを調べるのに便利です。',
      example: 'git log -S "loadBest" --oneline',
    },
    {
      cmd: 'git log --follow <file>',
      desc: 'ファイル名が変わっても、そのファイルの履歴を追いかける',
      detail: 'ファイルの名前の変更や移動をまたいで、そのファイルの履歴を表示します。指定できるファイルは1つだけです。',
      example: 'git log --follow index.html',
    },
    {
      cmd: 'git grep "<text>"',
      desc: '追跡しているファイルの中から文字列を検索する',
      detail: 'Git が追跡しているファイルだけを対象に検索します。-n を付けると行番号も表示します。',
      example: 'git grep -n "TODO"',
    },
    {
      cmd: 'git shortlog -sn',
      desc: '人ごとのコミット数を多い順に集計する',
      detail: '-s はコミット数だけを表示する指定、-n は多い順に並べる指定です。誰がどれだけコミットしたかがわかります。',
      example: 'git shortlog -sn',
    },
    {
      cmd: 'git describe --tags',
      desc: 'いちばん近いタグをもとに、今のコミットに名前を付ける',
      detail: '「v1.2.0-3-ga1b2c3d」のように、近いタグ・そこからのコミット数・ハッシュを組み合わせた名前を表示します。ビルドのバージョン表示によく使われます。',
      example: 'git describe --tags',
    },
    {
      cmd: 'git restore --source <commit> <file>',
      desc: 'ファイルを、指定したコミットの時点の内容に戻す',
      detail: '指定したコミットの時点の内容で、ファイルを作業ツリーに取り出します。ほかのファイルや、ブランチの位置は変わりません。',
      example: 'git restore --source HEAD~2 index.html',
    },
    {
      cmd: 'git switch --orphan <branch>',
      desc: '履歴を持たない新しいブランチを作る',
      detail: '親のコミットを持たないブランチを作り、追跡しているファイルも作業ツリーから取り除きます。まったく別の履歴を始めたいときに使います。',
      example: 'git switch --orphan docs',
    },
    {
      cmd: 'git notes add -m "<msg>"',
      desc: 'コミットを書き換えずに、メモを付け加える',
      detail: 'コミットそのものは変えずに、あとから補足のメモを付けられます。付けたメモは git log で表示されます。',
      example: 'git notes add -m "本番環境で確認済み" a1b2c3d',
    },
    {
      cmd: 'git rerere',
      desc: '一度解決したコンフリクトの解決方法を記録して再利用する',
      detail: '“reuse recorded resolution” の略です。git config rerere.enabled true で有効にしておくと、同じコンフリクトが再び起きたときに、前回と同じ解決を自動で当てます。',
      example: 'git config --global rerere.enabled true',
    },
    {
      cmd: 'git gc',
      desc: '不要なデータを片付けて、リポジトリを圧縮する',
      detail: '不要になったデータの削除や圧縮をまとめて行います。ふだんは Git が自動で実行するので、手で実行することはあまりありません。',
      example: 'git gc',
    },
    {
      cmd: 'git fsck',
      desc: 'リポジトリのデータが壊れていないか検査する',
      detail: 'リポジトリのデータの整合性を確かめ、壊れたデータや、どこからも参照されていないデータを報告します。',
      example: 'git fsck',
    },
  ],
};

/** 解説ページのアンカーに使う、コマンドごとの ID */
function cardId(cmd) {
  return cmd
    .replace(/^git\s+/, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

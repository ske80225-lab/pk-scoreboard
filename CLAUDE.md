# PK対決スコアボード

家族3人での PK とストラックアウトの勝敗を記録する、スマホ向けのWebアプリ。

## ファイル
- `index.html` … アプリ本体（HTML・CSS・JSが1ファイルにまとまっている）
- `icons/mutsumi.png` `yosuke.png` `saki.png` … メンバーのアイコン（ドット絵、外側の白を透明にしたPNG）。
  ページには base64 で埋め込んで使っている（`ICON_FILES`）。画像を変えたら埋め込みも作り直す。
- アプリアイコン（「PK APP」のゴールとボール。元画像 `icons/app-icon-original.png`）
  - `favicon.ico`（16/32/48）、`icons/app-icon-64.png` … Favicon
  - `apple-touch-icon.png`（180）… iPhone のホーム画面
  - `icons/icon-192.png` `icon-512.png` ＋ `site.webmanifest`（名前「PK対決」）… ホーム画面に追加したとき
- `thumb.png` … claude.ai アーティファクトのサムネイル（1200×630）。
  `<link rel="artifact-thumbnail" href="thumb.png">` は index.html の先頭 8KB 以内に置く。

## 公開先（デプロイ）
### メイン：GitHub Pages（エンブレム図鑑・サイズ表と同じ形）
- サイト：https://ske80225-lab.github.io/pk-scoreboard/
- リポジトリ：https://github.com/ske80225-lab/pk-scoreboard （**public**、`origin` / `main`、Pages は main のルートから配信）
- デプロイ：コミットして `git push` すると1〜2分で反映。名前とアイコンの絵は公開されている前提。
- 記録はスプレッドシート（GAS）に保存。`GAS_URL` が空のあいだは端末の localStorage だけ。

### サブ：claude.ai アーティファクト（クラウド保存つき）
- https://claude.ai/artifact/VUUehEHNNgJC5qAgUAaCEL（slug `e696010d-fc8d-4076-be8d-5195ad34fe69`、本人のみ）
- デプロイ：`publish_files` で `index.html` と、参照しているファイル（`thumb.png`・`favicon.ico`・`apple-touch-icon.png`・`site.webmanifest`・`icons/`）を同じ slug に送る（base_version は直前のバージョン）。
- claude.ai で開いたときのタブ・ホーム画面のアイコンは claude.ai のものになり、ページから変えられない。
- 2026-12-21 に GitHub Pages と同じ内容（コミット f5bca8d）に更新済み。

## 保存
- GitHub Pages では Google スプレッドシート（GAS）に保存して、どの端末でも同じ記録を見られるようにする。
  - コードは `gas/Code.gs`。スプレッドシートに貼ってウェブアプリ（実行：自分／アクセス：全員）として公開し、`…/exec` の URL を index.html の `GAS_URL` に入れる。空ならこの端末だけに保存。
  - スプレッドシート「PK対決の記録」：https://docs.google.com/spreadsheets/d/1rwr1EN3LACMmadJSvEyG8Zb6eQ_JBVUA40068_HRrQY/edit
  - GAS は `@OnlyCurrentDoc`（このスプレッドシートだけ）。コードを変えたら Apps Script で「デプロイを管理」→ 編集 → 新しいバージョン（URL を変えないため）。
  - 合言葉なし（2026-12-20 ユーザー決定：家の中でしか使わないので不要）。URL を知っていれば誰でも読み書きできる。
  - シート「試合」に1試合1行（id・種目・日時・対戦・スコア・勝者・サドンデス・data）。種目の列は 2026-12-20 に追加（古いシートは GAS が初回に列を足して埋める）。アプリが使うのは data 列（JSON）だけ。行を消すとアプリからも消える。
  - 送れなかった操作は `pk.queue` に溜めて、次につながったときに送る。
  - 端末が初めてつながったとき、その端末にだけある試合を1回だけ送る（`pk.migrated`）。サンプルデータ（id が `s` で始まる）は送らない。
  - GAS のデプロイはユーザーの Google アカウントでの手作業（Claude からはできない）。
- claude.ai アーティファクトで開いたときだけ db 機能（クラウド）を使う。GitHub Pages など claude.ai 以外では `claude.use("db")` が使えないので localStorage のみ。
- アーティファクトの db 機能を使用（rules：read view / write owner）。
- 試合記録：`matches/<id>`（1試合1ドキュメント）
  - PK：`{id, date, players:[{name, icon, color}], kicks:[[bool]], sd:[[bool]], scores:[n], winner:index, sudden:bool, shots}`
    - `shots:[{k:蹴った人, g:キーパー, z:コース, r:'g'|'s'|'m'}]`（g＝ゴール、s＝キーパーが止めた〔z は 12＝場所なし〕、m＝外れ。s は 2026-12-21 から）（players の番号）。z は 0〜8＝ゴールの中（蹴る人から見て左上→右下）、9＝上に外れ、10＝左に外れ、11＝右に外れ。2026-12-20 より前の試合には shots がない
  - ストラックアウト：`{type:'so', id, date, players, zones:[z], pts:[[n]], sd:[[n]], scores:[合計], winner, sudden, shots:[{k,z}]}`
    - z は 0＝左上 2pt、1＝右上 3pt、2＝左下 1pt、3＝右下 1pt、9〜11＝外れ 0pt（`SO_PT`）
    - 1人用は players が1人で `winner:null`（2026-12-23 から）
  - `type` が無い記録は PK
- 対戦設定：`config/setup`（`{roster:[{name,icon}], sel:[index]}`）
- 端末の localStorage にも控えを保存（`pk.history` / `pk.setup` / `pk.current`）。
- 成績は「名前」で集計している。名前を変えると別人扱いになる。

## メンバー（固定）
| | 名前 | 色 | アイコン |
|---|---|---|---|
| A | 睦 | 青 `#6b8cff` | 歯の見える男の子 |
| B | 陽祐 | 黄 `#f2b84b` | ひげの男性 |
| C | 沙紀 | ピンク `#e879a8` | ボブの女性 |

名前はコードの `MEMBERS` で固定しており、設定画面から変更できない。

## ルール
### PK
- 対戦カード：睦vs陽祐、睦vs沙紀、陽祐vs沙紀、3人戦
- 順番に1人5本ずつ蹴る（次の人がキーパー）。追いつけなくなった時点で決着。
- 同点ならサドンデス：1巡ずつ蹴って、決めた人だけ勝ち残り。
- ロジックは `derive()`。入力（ゴール/失敗の並び）からすべての状態を計算するので、「1つ戻す」は最後の1本を消すだけ。
- 入力はゴールの図（縦3×横3）：枠の中をタップ＝ゴール、枠の外（上・左・右）＝外れ。
  ゴールの図の下の「キーパーが止めた」ボタン＝セーブ。止めた場所は記録しない（ユーザー決定、2026-12-21）。
- 記録のマス：緑＝ゴール、赤枠＝止められた、赤＝外れ。

### ストラックアウト
- 的はゴールを縦2×横2：左上 2pt、右上 3pt、下の2つ 1pt。枠の外＝0pt。同じ的に何回当ててもよい。
- 1人5本ずつ交互に蹴り、合計ポイントで勝負。途中で打ち切らない。
- 同点ならサドンデス（引き分けなし）：同点の人だけ1本ずつ、その巡の最高点の人が勝ち残り。
- ロジックは `deriveSO()`（入力は当たった場所 zones の並び）。
- 1人用：試合画面の下の「1人でストラックアウト」で名前を押すとすぐ始まる。5本の合計ポイントを記録し、結果に自己ベスト（1人用の中での最高）を出す。
  - 勝ち負けがないので、勝敗・勝率・グラフには入れない（`isSolo()`）。成績の「1人」で最高・平均を見る。「すべて」では記録の一覧・カレンダー（輪の印）・分析にだけ入る。

## デザイン方針
- 参考：黒背景・角丸カード・大きな等幅数字の家計簿アプリ風。シンプルで分かりやすく。
- 余計な装飾はなし（紙吹雪・効果音・絵文字などは使わない）。子どもっぽくしない。
- 色：緑＝勝ち/ゴール、赤＝負け/失敗、あとは人ごとの色だけ。
- アイコンは縁なし・丸い切り抜きなしで、絵の形のまま表示する。
- 画面：試合（最初の画面で「PK」「ストラックアウト」を選ぶ）/ 成績（上で PK／ストラックアウトを切り替え。一覧・カレンダー・グラフ・分析、対戦カードで絞り込み）/ 設定。
- 分析：PK は人ごとに「蹴ったとき／キーパーのとき」のコース（9マス＋外れ）。ストラックアウトは当たった的。
- サンプルデータのボタンは、保存先がこの端末だけ（`mode==='local'`）のときだけ出す（スプレッドシートに送らないため）。

## 注意
- アーティファクト内では alert / confirm が使えないので、ページ内の `ask()` ダイアログを使う。
- ユーザーへのメッセージは日本語で書く。

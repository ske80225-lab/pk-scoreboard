# PK対決スコアボード

家族3人でのPK対決の勝敗を記録する、スマホ向けのWebアプリ。

## ファイル
- `index.html` … アプリ本体（HTML・CSS・JSが1ファイルにまとまっている）
- `icons/` … メンバーのアイコン画像（ドット絵）。外側の白を透明にしたPNG。
  ページには base64 で埋め込んで使っている（`ICON_FILES`）。画像を変えたら埋め込みも作り直す。

- `icons/app-icon-*.png` … アプリアイコン（「PK APP」のゴールとボール）。元画像は `app-icon-original.png`。
  64px を Favicon、180px を apple-touch-icon として `<head>` に base64 で埋め込み。
- `thumb.png` … アーティファクトのサムネイル（1200×630、アプリアイコンを中央に配置）。
  `<link rel="artifact-thumbnail" href="thumb.png">` は index.html の先頭 8KB 以内に置く必要がある。

## 公開先（デプロイ）
- claude.ai アーティファクト：https://claude.ai/artifact/VUUehEHNNgJC5qAgUAaCEL
- slug：`e696010d-fc8d-4076-be8d-5195ad34fe69`
- デプロイ方法：`publish_files` で `index.html` を `index.html` として同じ slug に上書きする（base_version は直前のバージョン）。サムネイルを変えたときは `thumb.png` も一緒に送る。
- claude.ai で開いたときのタブのアイコンとホーム画面のアイコンは claude.ai 側のものになり、ページから変えられない。自前の Favicon・アプリアイコンが効くのは、HTMLファイルを直接開いたときや自前でホスティングしたとき。
- 公開範囲は本人のみ（owner）。

## 保存（クラウドDB）
- アーティファクトの db 機能を使用（rules：read view / write owner）。
- 試合記録：`matches/<id>`（1試合1ドキュメント）
  - `{id, date, players:[{name, icon, color}], kicks:[[bool]], sd:[[bool]], scores:[n], winner:index, sudden:bool}`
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
- 対戦カード：睦vs陽祐、睦vs沙紀、陽祐vs沙紀、3人戦
- 順番に1人5本ずつ蹴る（次の人がキーパー）。追いつけなくなった時点で決着。
- 同点ならサドンデス：1巡ずつ蹴って、決めた人だけ勝ち残り。
- ロジックは `derive()`。入力（ゴール/失敗の並び）からすべての状態を計算するので、「1つ戻す」は最後の1本を消すだけ。

## デザイン方針
- 参考：黒背景・角丸カード・大きな等幅数字の家計簿アプリ風。シンプルで分かりやすく。
- 余計な装飾はなし（紙吹雪・効果音・絵文字などは使わない）。子どもっぽくしない。
- 色：緑＝勝ち/ゴール、赤＝負け/失敗、あとは人ごとの色だけ。
- アイコンは縁なし・丸い切り抜きなしで、絵の形のまま表示する。
- 画面：試合 / 成績（一覧・カレンダー・グラフ、対戦カードで絞り込み）/ 設定。

## 注意
- アーティファクト内では alert / confirm が使えないので、ページ内の `ask()` ダイアログを使う。
- ユーザーへのメッセージは日本語で書く。

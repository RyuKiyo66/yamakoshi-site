# 山古志地域サイト

新潟県長岡市・山古志地域を紹介するホームページのテンプレート一式です。
HTMLとCSSのみで動き、各個別情報はGoogleスプレッドシートを編集するだけで自動的に更新されます。

## 1. ファイル構成

```
yamakoshi-site/
├── index.html          ─ TOPページ（写真ギャラリー＋メニュー）
├── map.html            ─ Subページ① 地図（イラストマップ＋Google Maps）
├── spots.html          ─ Subページ② 観光スポット一覧
├── shops.html          ─ Subページ③ お店・施設一覧
├── stays.html          ─ Subページ④ 宿泊施設一覧
├── detail.html         ─ 個別情報ページ（共通テンプレート）
├── css/
│   └── style.css       ─ 共通スタイル（自然・田園風景テーマ）
├── js/
│   └── app.js          ─ Googleシート読み込み＋一覧/詳細描画
├── sample-data/
│   ├── spots.csv       ─ サンプルデータ（観光）
│   ├── shops.csv       ─ サンプルデータ（お店）
│   └── stays.csv       ─ サンプルデータ（宿泊）
└── README.md           ─ このファイル
```

## 2. まず開いてみる

`index.html` をダブルクリックすればブラウザで開けます。
（より確実に表示するには、後述の「ローカルサーバーで開く」を推奨）

> **ポイント**：シートのURLを設定しなくても、同梱の `sample-data/*.csv` を読みに行くため、
> 一覧ページもすぐに表示されます。

## 3. Googleスプレッドシートと連携する手順

### 3-1. スプレッドシートを作る

1. Googleスプレッドシートを新規作成し、シート名を `spots` `shops` `stays` の3つに分けます。
   （または、用途ごとに別ファイルに分けてもOK）
2. 1行目に下記の **見出し（列名）** を入力します。
   見出しは半角英字です。日本語に変えると読み込まれません。

   | 列名 | 内容 | 例 |
   |------|------|------|
   | `id` | 一意のID（半角英数）| `1`, `s001` |
   | `name` | 名称 | やまこし食堂 |
   | `category` | 小ジャンル（タグ表示）| 飲食 / 古民家宿 / 絶景 など |
   | `description` | 紹介文 | （自由記述）|
   | `address` | 住所 | 新潟県長岡市山古志… |
   | `hours` | 営業時間／開館時間 | 9:00〜17:00 |
   | `closed` | 定休日 | 火曜 |
   | `tel` | 電話番号 | 0258-00-0000 |
   | `price` | 料金／価格帯 | 1泊2食付 14800円〜 |
   | `website` | 公式サイトURL | https://... |
   | `map_url` | Google MapsのURL（任意）| https://maps.app.goo.gl/... |
   | `image` | 写真URL（任意）| https://... .jpg |

   **空欄でも動きます。**入っていない項目は「—」で表示されます。
   `image` を空にすると自然な雰囲気のSVGプレースホルダが自動生成されます。

3. データを2行目以降にどんどん追加します。

### 3-2.「ウェブに公開」する

1. メニューの ［ファイル］ → ［共有］ → ［ウェブに公開］ をクリック
2. ダイアログ左側で対象のシート（例：`spots`）を選ぶ
3. 右側で形式を **「カンマ区切り形式（.csv）」** に変更
4. 「公開」を押す → 表示されたURLをコピー（末尾が `output=csv` のもの）
5. `shops` `stays` も同じ手順でURLを取得

> 公開URL例：
> `https://docs.google.com/spreadsheets/d/e/2PACX-XXXXXX/pub?gid=0&single=true&output=csv`

### 3-3. URLをサイトに設定する

`js/app.js` の上部にある `SHEET_URLS` を編集します。

```js
const SHEET_URLS = {
  spots: "https://docs.google.com/spreadsheets/d/e/...&output=csv",
  shops: "https://docs.google.com/spreadsheets/d/e/...&output=csv",
  stays: "https://docs.google.com/spreadsheets/d/e/...&output=csv"
};
```

保存してブラウザを再読込すると、シートの内容が反映されます。
以後はスプレッドシートを編集するだけで、サイト側は触らずに更新できます。

> URLが空欄のままなら、自動的に `sample-data/*.csv` が読み込まれます。

## 4. 個別情報ページについて

各カードをクリックすると `detail.html?type=spots&id=1` のようなURLで詳細ページが開きます。
URLパラメータの仕組みなので、**個別ページのHTMLを増やす必要はありません**。
スプレッドシートに行を追加すれば、自動的に新しい個別ページが見られるようになります。

## 5. 写真について（Google Drive対応）

### 5-1. 各カードの写真（spots/shops/stays）

スプレッドシートの `image` 列に **以下のいずれか** を入れると、その写真が表示されます：

| 入れるもの | 例 |
|---|---|
| Google Driveの共有URL | `https://drive.google.com/file/d/1aB2cD…/view?usp=sharing` |
| Google DriveのファイルIDのみ | `1aB2cD3eFGhIJklMnOPq…` |
| 画像の直リンクURL | `https://example.com/photo.jpg` |

`image` 列が空欄なら、サイト側でSVGの自然風景プレースホルダ（緑・茶系）が自動的に描かれます。
まずは雰囲気重視で公開し、写真が揃ってから順次差し替える運用が可能です。

### 5-2. TOPページの背景写真（HERO）

TOPページの一番上、タイトルが表示されているHEROセクションに、Google Driveの写真を
背景として設定できます。

**手順：**

1. `photos`シートに **`id` が `hero`** の行を追加
2. その行の `image` 列に、背景にしたい写真のDrive共有URL／ファイルID／直リンクを入れる
3. `caption` と `size` は空欄でOK（HERO行はギャラリーには表示されません）

例：

| id | image | caption | size |
|----|-------|---------|------|
| hero | `https://drive.google.com/file/d/XXX/view?usp=sharing` |  |  |
| 1 | `https://drive.google.com/file/d/YYY/view?usp=sharing` | 棚田 | large |
| 2 | … | 錦鯉 | normal |

- 背景写真の上には、文字を読みやすくするための半透明の暗いスクリムが自動でかかります
- HERO背景を解除したい場合：`hero` 行を削除するか、`image` 列を空欄にする
- `hero` 行を入れなくても、これまで通りテキストのみの上品なHEROになります

### 5-3. TOPページの写真ギャラリー

TOPページ（`index.html`）の写真ギャラリーも、Google Driveから写真を指定できます。

**手順：**

1. スプレッドシートに `photos` という名前のシートを追加
2. 1行目に列見出しを入力：

   | 列名 | 内容 | 例 |
   |---|---|---|
   | `id` | 連番 | `1`, `2`, ... |
   | `image` | DriveファイルID／共有URL／直リンクURL | `1aB2cD…` |
   | `caption` | 写真のキャプション（左下に表示）| 棚田 — Terraced Fields |
   | `size` | レイアウトサイズ（後述）| `large` / `wide` / `tall` / 空欄 |

3. `size` 列の指定値（省略可。省略時は表示位置に応じて自動配置）：
   - `large` … 大（2×2マス）
   - `wide`  … 横長（2×1マス）
   - `tall`  … 縦長（1×2マス）
   - 空欄／`normal` … 標準（1×1マス）

   ※ `id=hero` の行はギャラリーには表示されず、HERO背景にのみ使用されます。

4. シートを **「ファイル → 共有 → ウェブに公開（CSV形式）」** で公開
5. URLをコピーして、`js/app.js` の `SHEET_URLS.photos` に貼り付け：

   ```js
   const SHEET_URLS = {
     spots: "...",
     shops: "...",
     stays: "...",
     photos: "https://docs.google.com/spreadsheets/d/e/.../pub?gid=...&single=true&output=csv"
   };
   ```

> **`image` がすべて空のままなら、index.htmlに最初から書かれている手描きSVGがそのまま残ります。**
> 1つでもDriveのURL/IDを入れた時点で、ギャラリーは「あなたの写真」に切り替わります。

### 5-3. Google Driveでの写真の準備

1. 写真を Google Drive のフォルダにアップロード
2. 写真を右クリック →「共有」
3. 「リンクを知っている全員」 → アクセス権限「閲覧者」 → 「リンクをコピー」
4. コピーしたURLを `image` 列にそのまま貼り付け
   （内部で `https://drive.google.com/thumbnail?id=...&sz=w1200` に自動変換されます）

> ⚠️ 共有設定が「制限付き」のままだと表示できません。必ず「リンクを知っている全員」にしてください。

## 6. 地図ページ（map.html）について

- 上半分：山古志地区を簡略化した手描き風 **イラストマップ**（SVG）
- 下半分：**Google Mapsの埋め込み**

イラストマップ上のピンを増やしたい場合は `map.html` 内の `<g class="pin">…</g>` を
真似してSVG座標を追加してください。
Google Mapsの中心地を変えたい場合は `<iframe src="...">` のURLを差し替えます。

## 7. ローカルサーバーで開く（推奨）

`fetch()` でCSVを読むため、ファイルを直接開くとブラウザによっては動作しないことがあります。
以下のいずれかの方法で簡易サーバーを立てると安心です。

```bash
# Python 3 が入っている場合
cd yamakoshi-site
python3 -m http.server 8000
# → ブラウザで http://localhost:8000/ を開く
```

```bash
# Node.js が入っている場合
npx serve yamakoshi-site
```

## 8. 公開（インターネット上に出すには）

このサイトは静的ファイルだけで動くので、以下のような無料サービスで公開できます。

- **GitHub Pages** … リポジトリにアップして Settings → Pages から有効化
- **Netlify Drop** … `yamakoshi-site` フォルダをドラッグ＆ドロップするだけ
- **Cloudflare Pages** … GitHub連携で自動デプロイ

## 9. デザインを少し変えたいとき

`css/style.css` の冒頭、`:root { ... }` の中で色とフォントが一括設定されています。
ここを書き換えるだけでサイト全体の雰囲気が変わります。

```css
:root {
  --color-primary: #4a6b3a;     /* メインの緑 */
  --color-secondary: #8fb069;   /* 棚田の若草 */
  --color-accent: #c84b31;      /* 紅葉アクセント */
  --color-bg: #faf6ee;          /* 背景の生成り */
  ...
}
```

## 10. ライセンスとクレジット

このテンプレートは自由に編集してご利用いただけます。
公開時にはぜひ、地域の方々の写真・声を加えて、世界に一つだけの「山古志サイト」に育ててください。

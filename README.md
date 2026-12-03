# 株式会社ビックメイツ コーポレートサイト（静的Webサイト）

株式会社ビックメイツ（BIC MATES Co.,Ltd.）の公式コーポレートサイトプロジェクトです。  
PHP・データベース・バックエンドサーバーを一切使用せず、**HTML5・CSS3・Vanilla JavaScript・JSON・SVG・WebP** のみで構成されており、Xserver（エックスサーバー）の `public_html` へファイルをアップロードするだけでそのまま公開・運用できます。

---

## 1. プロジェクト概要

- **サイト名**：株式会社ビックメイツ（BIC MATES Co.,Ltd.）
- **メインキャッチコピー**：福島のやさいを、もっと多くの人へ。
- **サブキャッチコピー**：CONNECT LOCAL VALUE
- **公開想定先**：Xserver（エックスサーバー）
- **サイト形式**：完全静的Webサイト（ビルド不要・PHP不要・DB不要）
- **文字コード**：UTF-8

---

## 2. 使用技術

| 区分 | 技術・仕様 |
| :--- | :--- |
| マークアップ | HTML5（セマンティックHTML、アクセシビリティ対応） |
| スタイル | CSS3（CSSカスタムプロパティ、`clip-path` による斜めレイアウト、レスポンシブ設計） |
| スクリプト | Vanilla JavaScript（ES6+、フレームワーク不使用） |
| データ管理 | JSON（`news.json` / `schedule.json` / `projects.json` / `company.json` / `config.json`） |
| 画像・アイコン | WebP、インラインSVG、SVGロゴ・ファビコン |
| フォント | Google Fonts（`Noto Serif JP` / `Noto Sans JP` / `Montserrat`、HTTPS読み込み） |

> **不使用技術**：PHP、MySQL/MariaDB、WordPress、Node.js/Pythonバックエンド、React/Vue等のフレームワークは一切使用していません。

---

## 3. ディレクトリ構成

```text
bic-mates/
├── index.html                  # トップページ
├── about.html                  # 私たちについて
├── business.html               # 事業紹介
├── projects.html               # 活動・実績
├── schedule.html               # 出店スケジュール（月別カレンダー）
├── company.html                # 会社情報
├── news.html                   # お知らせ一覧
├── news-detail.html            # お知らせ詳細
├── contact.html                # お問い合わせフォーム
├── privacy.html                # プライバシーポリシー
├── 404.html                    # 404エラーページ
├── robots.txt                  # クローラー制御（公開前はDisallow設定）
├── sitemap.xml                 # サイトマップ（本番ドメイン確定後に置換）
├── favicon.svg                 # ファビコン
│
├── assets/
│   ├── css/
│   │   ├── reset.css           # リセット・フォーカス可視化・reduced-motion対応
│   │   ├── style.css           # カラー変数・ヘッダー・トップページ・フッター
│   │   ├── components.css      # 共通UIコンポーネント・モーダル・アニメーション
│   │   ├── pages.css           # 下層ページ専用スタイル
│   │   └── responsive.css      # レスポンシブ対応（1920px〜375px）
│   │
│   ├── js/
│   │   ├── main.js             # 共通ユーティリティ（JSON読込・URL検証・安全DOM生成）
│   │   ├── navigation.js       # 固定ヘッダー・ハンバーガーメニュー制御
│   │   ├── animation.js        # Intersection Observerによるフェードイン表示
│   │   ├── news.js             # お知らせ最新3件・一覧・カテゴリー絞り込み・ページネーション
│   │   ├── news-detail.js      # 記事詳細表示・クエリパラメータ検証・エラー表示
│   │   ├── schedule.js         # 日本時間基準の月別カレンダー・予定一覧
│   │   ├── projects.js         # 活動実績一覧・カテゴリー絞り込み・写真拡大モーダル
│   │   ├── company.js          # 会社情報テーブル・アクセスマップ制御
│   │   └── contact.js          # お問い合わせ入力検証・確認画面・外部送信制御
│   │
│   ├── data/
│   │   ├── news.json           # お知らせデータ（サンプル）
│   │   ├── schedule.json       # 出店スケジュールデータ（サンプル）
│   │   ├── projects.json       # 活動・実績データ（サンプル）
│   │   ├── company.json        # 会社情報データ（一部確認中）
│   │   └── config.json         # サイト全体設定・外部フォーム設定
│   │
│   ├── images/
│   │   ├── common/             # 企業ロゴSVG・お問い合わせエリア背景葉
│   │   ├── hero/               # メインビジュアル野菜写真
│   │   ├── business/           # 3事業のイメージ写真
│   │   ├── about/              # 福島の風景写真・福島県シルエットSVG
│   │   ├── projects/           # 移動販売・マルシェのイメージ写真
│   │   └── news/               # お知らせ差し替え写真格納用フォルダ
│   │
│   └── fonts/                  # ローカルフォント拡張用フォルダ
│
├── README.md                   # 本ファイル（※本番サーバーにはアップロード不要）
├── DEPLOY.md                   # Xserver公開手順書（※本番サーバーにはアップロード不要）
└── UPDATE_GUIDE.md             # 運用・更新マニュアル（※本番サーバーにはアップロード不要）
```

> **重要**：`README.md`、`DEPLOY.md`、`UPDATE_GUIDE.md` は管理用ドキュメントのため、Xserverの本番 `public_html` フォルダにはアップロードしないでください。

---

## 4. ローカルでの起動・確認方法

JSONファイルの読み込み（`fetch`）を伴うため、HTMLファイルをダブルクリック（`file://`）するのではなく、ローカルHTTPサーバー経由で確認してください。

### Pythonがインストールされている場合（推奨）

ターミナル（PowerShell等）で `bic-mates` フォルダへ移動し、以下を実行します。

```powershell
cd bic-mates
python -m http.server 8080 --bind 127.0.0.1
```

ブラウザで `http://127.0.0.1:8080/index.html` を開きます。終了時は `Ctrl + C` を押します。

### VS Code を利用している場合

拡張機能「Live Server」をインストールし、`index.html` を右クリックして「Open with Live Server」を選択します。

---

## 5. 実装済み機能

- 参考画像のレイアウト・配色・斜め写真配置（`clip-path`）・余白比率を再現したトップページ
- 全10種類の下層ページ（私たちについて／事業紹介／活動・実績／出店スケジュール／会社情報／お知らせ一覧・詳細／お問い合わせ／プライバシーポリシー／404）
- JSONデータによる分離管理（HTMLを編集せずにお知らせ・出店予定・活動実績・会社情報を更新可能）
- 日本標準時（`Asia/Tokyo`）基準の月別出店カレンダー（前月・翌月・今月に戻る・4種ステータス表示・空月メッセージ）
- 活動・実績およびお知らせのカテゴリー絞り込み・新着順表示・写真拡大モーダル・ページネーション
- お問い合わせフォームの入力バリデーション・確認画面・修正機能・個人情報保護方針同意チェック
- PC・タブレット・スマートフォン完全レスポンシブ対応（1920px〜375px、ハンバーガーメニュー）
- スクロールフェードイン（`IntersectionObserver`、`prefers-reduced-motion` 対応、JS無効時フォールバック）
- セキュリティ対策（`textContent` によるXSS対策、URLパラメータ検証、HTTPSリンク検証、`localStorage` 不使用）

---

## 6. 未実装機能（正式公開前に方針決定・設定が必要な項目）

1. **お問い合わせフォームの実メール送信接続**
   - 現在、`assets/data/config.json` の `contact.enabled` は `false`（未設定）です。
   - 送信先未設定のまま「送信完了」と偽装しない安全仕様になっており、送信ボタンを押すと「未設定のため送信されていない旨」とお電話窓口を表示します。
   - 正式運用時に Formspree 等の外部フォーム送信サービスを企業承認のうえ契約し、`config.json` にHTTPSエンドポイントを設定してください。
2. **Googleマップ（アクセスマップ）埋め込み**
   - 正式所在地が未確定のため `company.json` の `mapEmbedUrl` は空にしています。所在地確定後にGoogleマップの埋め込みURL（`https://`）を設定してください。
3. **SNS公式アカウントリンク**
   - 運用アカウント確定後に `config.json` およびフッターへ追加可能な構成です。
4. **構造化データ（JSON-LD）**
   - 企業の正式所在地・代表者・公開URL確定後に捏造なく設定してください。

---

## 7. 使用した画像素材と権利・差し替え区分

| ファイルパス | 内容 | 素材区分・出典 | 正式公開前の対応 |
| :--- | :--- | :--- | :--- |
| `assets/images/common/logo-mark.svg` | 企業ロゴマーク（仮） | 参考画像をもとに作成したSVG | 正式な企業ロゴデータがあれば差し替え |
| `assets/images/hero/hero-vegetables.webp` | 新鮮な野菜の木箱（ヒーロー） | AI生成オリジナルイメージ素材 | そのまま利用可（実撮影写真への差し替えも可） |
| `assets/images/business/business-01-sales.webp` | 新鮮なトマト（販路拡大） | AI生成オリジナルイメージ素材 | そのまま利用可（実撮影写真への差し替えも可） |
| `assets/images/business/business-02-packing.webp` | 梱包段ボール（封入・梱包） | Unsplashフリー素材（Unsplash License / `photo-1766040923580-16ad32fae8b4`） | 実際の作業風景写真へ差し替え推奨 |
| `assets/images/business/business-03-events.webp` | 屋外マルシェ（企画運営） | Unsplashフリー素材（Unsplash License / `photo-1777049645587-98ba4bfbe4e6`） | 実際のイベント写真へ差し替え推奨 |
| `assets/images/about/fukushima-landscape.webp` | 山々と田園風景 | Unsplashフリー素材（Unsplash License / `photo-1760243875586-7dfecc76b5d7`） | 福島県内の実撮影風景写真へ差し替え推奨 |
| `assets/images/about/fukushima-silhouette.svg` | 福島県シルエット | オリジナルSVG | そのまま利用可 |
| `assets/images/projects/project-mobile-truck.webp` | 移動販売イメージ（仮） | Unsplashフリー素材（Unsplash License / `photo-1686657429079-95d763456dbd`） | **必ず実際のキビタン号・活動写真へ差し替えてください** |
| `assets/images/projects/project-marche.webp` | マルシェ販売イメージ（仮） | Unsplashフリー素材（Unsplash License / `photo-1605488345655-f3f3e2c8968c`） | **必ず実際のマルシェ活動写真へ差し替えてください** |
| `assets/images/common/contact-leaves.webp` | 水滴の付いた緑色の葉 | AI生成オリジナルイメージ素材 | そのまま利用可 |

> **ご注意**：`project-mobile-truck.webp` および `project-marche.webp` は実際のキビタン号・貴社イベント写真ではなく仮のイメージ素材です。正式公開前に必ず実写真へ差し替えてください。

---

## 8. 正式公開前の確認事項チェックリスト

- [ ] **会社情報の確定**（`assets/data/company.json` の代表者名・設立年月「2013年」の事実確認・正式所在地・電話番号「024-983-4742」・営業時間「平日 9:00〜18:00」・FAX番号・アクセスマップURL）
- [ ] **お知らせデータの差し替え**（`assets/data/news.json` は参考画像準拠のサンプル記事のため、公開前に実記事へ差し替え）
- [ ] **出店スケジュールの差し替え**（`assets/data/schedule.json` のサンプル予定を実予定へ更新）
- [ ] **活動・実績の写真と本文の差し替え**（`assets/data/projects.json` および `assets/images/projects/`）
- [ ] **仮原稿の確認・承認**（`about.html` の企業理念・将来像、`privacy.html` の個人情報保護方針）
- [ ] **お問い合わせ外部送信サービスの設定**（承認後に `assets/data/config.json` を設定し送信テストを実施）
- [ ] **検索エンジン公開設定の解除**
  - 全HTMLファイルの `<meta name="robots" content="noindex, nofollow">` を削除（`404.html` を除く）
  - `robots.txt` の `Disallow: /` を `Allow: /` に変更し、本番ドメインの `Sitemap:` URLを記載
  - `sitemap.xml` の `https://example.com` を正式な公開ドメイン（HTTPS）へ置換
  - 各HTMLのOGPに正式ドメインの `og:url` と `og:image`（絶対URL）を追加
- [ ] **管理用ドキュメントの除外**（`README.md` / `DEPLOY.md` / `UPDATE_GUIDE.md` を本番 `public_html` に入れない）

# 🌍 Doodle Earth — 地球らくがきSNS

> 地球上のどこにでも、世界中の誰かが何かを描いて残してる。  
> あなたの家の前にも、東京タワーの先にも、自由の女神の頭にも。

**Live**: https://guttyanneruuuuuu.github.io/service17/

---

## 何これ

Leaflet + OpenStreetMap で表現された「地球」のあらゆる緯度経度に、ユーザーが
匿名で「らくがき」を残せる世界初の位置情報×UGCグラフィティSNS。

- ✅ ログイン不要・完全匿名・完全無料
- ✅ スマホ / PC 両対応の **ぷにぷにUI**（Glassmorphism + 弾むイージング）
- ✅ 30秒で「すげー」が来る体験設計
- ✅ オートツアー（人気スポット巡回）で何もしなくても面白い
- ✅ PWA対応・オフライン起動対応

## なぜ勝てるか（パクられ耐性）

| 観点 | 内容 |
|---|---|
| ネットワーク効果 | ユーザーが多いほど面白いスポット密度が上がる → 体験品質が向上 → さらに増える |
| データ蓄積の先発優位 | 1年運用したら東京タワーだけで10万点。後発は空っぽの地球からの再構築になる |
| AI耐性 | 「人間が手で描いて残した跡」「世界中の知らない他者の存在感」はAIで代替不可 |
| コンテンツ生成型 | ユーザー自身がコンテンツを作るので運営コスト・モデレーション以外ほぼゼロ |

## 収益化ロードマップ

1. **公式ピン広告** — 観光地・店舗が「常設の絵」を購入
2. **ブランドキャンペーン** — 渋谷にスタバが100ピン → 見つけてシェアで景品
3. **プレミアム** — 大判キャンバス・特殊ブラシ・自分の絵保護・通知
4. **イベント連動** — オリンピック・W杯会場で「みんなで応援らくがき」
5. **データインサイト** — 観光客の地理分布を自治体・観光協会へ提供

想定TAM: 位置情報×UGC市場 数兆円規模

## 技術構成（完全無料）

- ホスティング: **GitHub Pages**（無料・静的）
- 地図: **Leaflet 1.9 + CARTO Dark Matter（OpenStreetMap）**
- DB: **Firebase Firestore 無料枠**（未設定なら localStorage 擬似モード）
- 認証: Firebase 匿名Auth
- 検索: Nominatim 公開API
- アナリティクス: GA4
- PWA: Service Worker

## セキュリティ対策

- Content-Security-Policy（接続先・スクリプト元をホワイトリスト）
- X-Content-Type-Options / Referrer-Policy
- すべての出力で HTML エスケープ
- 緯度経度・画像 dataURL のバリデーション
- レート制限（連投クールダウン6秒 / 1h上限12件 / 1d上限60件）
- NGワード簡易フィルタ（運用で強化）
- 危険スキーム拒否
- 匿名IDは端末ローカルのみで生成（個人情報を保存しない）

## アナリティクス

- GA4 イベント送信
- ファネル: `landing_view → enter_clicked → map_loaded → draw_opened → draw_posted → shared`
- 軽量ヒートマップ（クリック相対座標）
- セッション滞在時間
- JSエラー / Promise reject 自動収集

## 本番セットアップ

1. Firebaseでプロジェクト作成 → Firestore有効化 → Auth匿名サインイン有効化
2. `assets/js/config.js` の `FIREBASE` を本物に差し替え
3. Firestore Rules（推奨）:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /doodles/{doc} {
      allow read: if true;
      allow create: if request.auth != null
        && request.resource.data.lat is number
        && request.resource.data.lng is number
        && request.resource.data.image is string
        && request.resource.data.image.size() < 120000;
      allow update, delete: if false;
    }
  }
}
```

4. GA4 測定ID を `index.html` 2箇所と `config.js` に設定
5. `git push` → GitHub Pages 自動デプロイ

## ライセンス

MIT — 個人・商用利用OK

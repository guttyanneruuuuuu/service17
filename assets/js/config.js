/* ============================================================
   Doodle Earth — グローバル設定
   ============================================================
   本番運用時：Firebaseプロジェクトを作って FIREBASE_CONFIG を差し替え。
   未設定（プレースホルダのまま）の間は LocalStorage 擬似モードで動作し、
   見た目・体験は完全に動く。
============================================================ */
window.DE = window.DE || {};
window.DE.CONFIG = {
  APP_NAME: "Doodle Earth",
  VERSION: "1.0.0",
  // 本番では https://service17.github.io に固定
  PUBLIC_URL: "https://guttyanneruuuuuu.github.io/service17/",

  // GA4 測定ID（差し替え可）
  GA4_ID: "G-XXXXXXXXXX",

  // Firebase（差し替え可。プレースホルダのままなら擬似モード）
  FIREBASE: {
    apiKey: "REPLACE_ME",
    authDomain: "REPLACE_ME.firebaseapp.com",
    projectId: "REPLACE_ME",
    storageBucket: "REPLACE_ME.appspot.com",
    messagingSenderId: "0",
    appId: "REPLACE_ME",
    databaseURL: "https://REPLACE_ME.firebaseio.com"
  },

  // セキュリティ
  RATE_LIMIT: {
    POSTS_PER_HOUR: 12,        // 1時間あたりの投稿上限
    POSTS_PER_DAY: 60,
    MIN_INTERVAL_MS: 6_000     // 連投クールダウン
  },

  CANVAS: {
    SIZE: 320,                 // 内部解像度
    EXPORT_MAX_BYTES: 90_000   // dataURL最大バイト
  },

  // 人気スポット（オートツアー）
  HOTSPOTS: [
    { name:"東京タワー",      lat:35.6586, lng:139.7454, zoom:17 },
    { name:"渋谷スクランブル",lat:35.6595, lng:139.7005, zoom:18 },
    { name:"自由の女神",     lat:40.6892, lng:-74.0445, zoom:17 },
    { name:"エッフェル塔",   lat:48.8584, lng:2.2945,   zoom:17 },
    { name:"コロッセオ",     lat:41.8902, lng:12.4922,  zoom:17 },
    { name:"オペラハウス",   lat:-33.8568,lng:151.2153, zoom:17 },
    { name:"タージマハル",   lat:27.1751, lng:78.0421,  zoom:17 },
    { name:"万里の長城",     lat:40.4319, lng:116.5704, zoom:15 },
    { name:"ピラミッド",     lat:29.9792, lng:31.1342,  zoom:16 },
    { name:"クライストザレディーマー", lat:-22.9519, lng:-43.2105, zoom:16 }
  ]
};

# Visit Timeline

人ごとの入退場記録を、同じ時間軸に横棒で並べるTypeScriptライブラリです。ブラウザにそのまま表示することも、棒の位置と幅だけを取得して独自の画面に描くこともできます。

[デモを試す](https://takumi-dev.github.io/visit-timeline/?lang=ja) · [利用者と活用例](#利用者と活用例) · [使い方](#基本の使い方) · [English](README.md) · [API](src/index.ts) · [サンプル](example/) · [MIT](LICENSE)

## 使用例　昼休みの中抜けと退場時刻の不明な記録を見分ける

17時（UTC）時点のオフィスの記録です。Miraさんは8時に入館して正午に退館、12時45分に戻りました。Noaさんは正午に入館しましたが、退場記録が見つかりません。

![Miraは昼に45分間外出し、12時45分から滞在中。Noaは正午から退場時刻が不明で斜線表示。](docs/lunch-break.ja.png)

Miraさんの2本の棒の間が **45分間の中抜け** です。`end: null` のままなら滞在中として扱います。Noaさんには `status: 'missing-exit'` を指定し、斜線で要確認と示します。斜線の長さは確定した滞在時間ではありません。

[デモ](https://takumi-dev.github.io/visit-timeline/?lang=ja)で「昼休み45分と90分を比較」を押してください。昼休みを90分にするとMiraさんの再入館は13時30分に移り、Noaさんの表示は変わりません。

[docs/index.html](docs/index.html) を保存するとオフラインでも試せます。設定に合わせて変わるサンプルは「コードをコピー」で取得できます。

## 利用者と活用例

| 利用者 | 活用例 |
|---|---|
| オフィスの受付 | 外出後に戻った人と、退場の確認が必要な人を見分ける。 |
| イベント会社 | セッションの途中で退出・再入場した時間を参加者別に確認する。 |
| 学校・学習塾 | 自習室を利用した時間帯を生徒ごとに並べる。 |
| 時間貸し施設 | 料金を確定する前に、退場時刻が不明な区間を確認する。 |
| 業務アプリ開発者 | `layoutVisits` の座標を使い、既存の管理画面に滞在時間を重ねて表示する。 |

## 導入

Gitからの導入時にTypeScriptをビルドします。実行時の外部依存はありません。アプリに組み込む場合はGitとNode.js 22以上を用意し、ESMのプロジェクトで次を実行してください。

```sh
npm install github:takumi-dev/visit-timeline#v0.1.0
```

手元のソースから使う場合は、リポジトリ直下で `npm ci`、`npm pack` の順に実行します。アプリのフォルダで `npm install /path/to/visit-timeline-0.1.0.tgz` を実行してください。

## 基本の使い方

**滞在履歴 `visits` を用意 → `layoutVisits` で人ごとに整理 → `gap` の長さを足して中抜け時間を表示**

ブラウザで表示するには `<div id="timeline"></div>` を用意します。画面を閉じるときは `renderTimeline` が返した関数を呼び出します。

表示範囲は8時から18時までです。`gap` の区間を取り出すと、画面に中抜けの合計時間も表示できます。

導入先のアプリで、次のコードを `example.mts` に保存し、Node.js 22.18以降で `node example.mts` を実行してください。末尾の `// =>` が期待する出力です。

```ts
import { layoutVisits, renderTimeline } from 'visit-timeline';

// 1. 昼休みは分、集計時刻とNoaの入館時刻は時で指定する。
const lunchMinutes = 45;
const currentHour = 17;
const entryHour = 12;

// 2. 0時からの経過時間をミリ秒で表す。
const hour = 3600000;
const visits = [
  // Miraさんの滞在を午前と午後の2件に分ける。間の45分が自動で gap になる。
  { person: 'Mira', start: 8 * hour, end: 12 * hour },
  { person: 'Mira', start: 12 * hour + lunchMinutes * 60000, end: null },
  {
    person: 'Noa',
    start: entryHour * hour,
    end: null,
    // 退場漏れが判明している場合だけ、滞在中と区別する印を付ける。
    status: 'missing-exit' as const,
  },
];

// 3. 横軸は8時〜18時。17時までの記録を人ごとの行と区間に変換する。
const view = { start: 8 * hour, end: 18 * hour, asOf: currentHour * hour };
const result = layoutVisits(visits, view);

// 4. ブラウザだけで描画する。Node.jsでも下の集計は動く。
if (typeof document !== 'undefined') {
  const root = document.getElementById('timeline');
  if (root) renderTimeline(root, visits, view);
}

// 5. 全員の区間を1列にまとめ、gap だけを選ぶ。
const breaks = result.flatMap(row => row.segments).filter(s => s.kind === 'gap');

// 各区間の終了−開始を合計し、ミリ秒から分に直す。
console.log(breaks.reduce((sum, s) => sum + s.end - s.start, 0) / 60000); // => 45
```

| 条件・確認箇所 | 結果の読み方 |
|---|---|
| `lunchMinutes = 45` | Miraさんの12時〜12時45分が `gap`。2,700,000ミリ秒を60,000で割り `45` と表示します。 |
| `lunchMinutes = 90` | 再入館は13時30分に移り、合計は `90` になります。 |
| Noaさんの `missing-exit` | 退場時刻が不明な区間は `gap` ではないため、合計には入りません。 |

このコードは全員分の中抜けを合計します。Miraさんだけを表示する場合は、`result.flatMap` の部分を `result.filter(row => row.person === 'Mira').flatMap` に変えてください。

## 表示色と文言を変えて区間の選択を受け取る

```ts
import { renderTimeline, layoutVisits } from 'visit-timeline';
const visits = [{ person: 'A', start: 100, end: 500 }];
const view = { start: 0, end: 1000 };
if (layoutVisits(visits, view)[0]?.segments[0]?.width !== 40)
  throw Error('区間の幅が想定と異なります');
if (typeof document !== 'undefined') {
  const mount = document.createElement('div');
  document.body.append(mount);
  // 描画先だけ色を上書きする。他のタイムラインの色は変わらない。
  mount.style.setProperty('--visit-closed', '#4338ca');
  renderTimeline(mount, visits, {
    ...view,
    divisions: 2,
    format: (ms) => ms + ' ms',
    segmentLabel: (s) => (s.kind === 'closed' ? '滞在' : '要確認'),
    // 選択された区間の開始時刻と終了時刻を受け取る。
    onSelect: (s) => console.log(s.start, s.end),
  });
}
```

## 自分の画面に棒を描く

`layoutVisits` はDOMを使わず、人ごとに1行分の座標を返します。`left` と `width` は表示範囲に対する割合（%）です。下の例では左から10%の位置に幅30%の棒を描きます。重なる区間は0始まりの `lane` で段を分け、行の高さは `lanes` に合わせます。場所ごとに分けたい場合は、呼び出す前に `area` で絞り込んでください。

次の例をアプリのフォルダに `example.mts` として保存し、Node.js 22.18以降で `node example.mts` を実行すると、末尾のコメントと同じ結果になります。

```ts
import { layoutVisits } from 'visit-timeline';

const rows = layoutVisits([{ person: 'A', start: 10, end: 40 }], { start: 0, end: 100 });

// 表示範囲100のうち開始10、長さ30。左から10%の位置に幅30%で描く。
const bar = rows[0].segments[0];
console.log(bar.left, bar.width, bar.lane); // => 10 30 0
```

## APIと制約

`layoutVisits` · `renderTimeline`

時刻と所要時間は0以上の整数（ミリ秒）で指定します。Node.jsでも使える `layoutVisits` は、人ごとに百分率の座標、空白区間、表示段を返します。`renderTimeline` は専用の要素（例では `id="timeline"`）に描画し、画面から外すときに戻り値の関数で片付けます。表示は `asOf` までです。夏時間のある地域では現地の日付境界を明示してください。

文言は `labels`、配色はCSS変数 `--visit-closed`、`--visit-open`、`--visit-gap`、`--visit-missing-exit`、`--visit-track` で変更できます。

| 設定 | 動作 |
|---|---|
| `format` | 時刻から表示文字列を作る関数。既定はUTCの時・分。 |
| `divisions` | 表示時間を等分する数。既定は4。 |
| `segmentLabel` | 区間ごとにバーのラベルを変更。 |
| `onSelect` | フォーカス可能なボタンを作り、選択された区間のコピーを受け取ります。 |

## 開発と動作確認

リポジトリ直下で実行します。

```sh
npm ci
npm test
npm run check:examples
npm run example
npm pack --dry-run
```

[デモ](docs/index.html)にはライブラリと[基本例](example/main.ts)が含まれます。変更後は `npm run build` で再生成してください。生成されるTypeScriptの型宣言にも使用例が含まれます。CIで使用例の型検査と基本例・応用例の実行を行います。[開発ガイド](CONTRIBUTING.md)にテストと個人情報の取り扱いをまとめています。

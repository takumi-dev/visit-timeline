# Visit Timeline

入退場と中抜け、未退場、記録漏れをタイムラインで表示します。

[デモを試す](https://takumi-dev.github.io/visit-timeline/) · [英語版とAPI](README.md) · [サンプル](example/) · [MIT](LICENSE)

## 使い方

時間と昼休みの長さを変更すると滞在区間が移動します。斜線は退場漏れの可能性がある区間です。空白を勤務時間として扱いません。

初期値での結果は「2人の滞在と1件の中抜け、1件の退場漏れ」です。

`docs/index.html` はブラウザだけで試せます。アプリに組み込む場合はGitとNode.js 22以上を用意し、ESMのプロジェクトで次を実行してください。

```sh
npm install github:takumi-dev/visit-timeline#v0.1.0
```

## 表示色と文言を変えて区間の選択を受け取る

```ts
import { renderTimeline, layoutVisits } from 'visit-timeline';
const visits = [{ person: 'A', start: 100, end: 500 }];
const view = { start: 0, end: 1000 };
if (layoutVisits(visits, view)[0]?.segments[0]?.width !== 40)
  throw Error('Wrong width');
if (typeof document !== 'undefined') {
  const mount = document.createElement('div');
  document.body.append(mount);
  mount.style.setProperty('--visit-closed', '#4338ca');
  renderTimeline(mount, visits, {
    ...view,
    divisions: 2,
    format: (ms) => ms + ' ms',
    segmentLabel: (s) => (s.kind === 'closed' ? 'Present' : 'Review'),
    onSelect: (s) => console.log(s.start, s.end),
  });
}
```

斜線は推定区間を示します。日付境界は利用地域の時刻から決めてください。DOMを使わず座標だけ取得できます。

リポジトリ直下で `npm ci`、`npm test`、`npm run example` の順に実行すると基本例と応用例を確認できます。

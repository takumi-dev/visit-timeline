# Visit Timeline example

入退場の記録を人ごとに横棒で表示します。滞在していた時間と中抜けの時間を見比べ、退場時刻が分からない区間も区別できます。

オフィスを昼休みに離れた時間を分単位で表示します。ブラウザでは入退場の時刻を横棒で確認できます。Miraの昼休みを長くすると、午後の入場時刻が変わります。Noaの斜線部分は退場記録がないため、滞在時間が確定していない区間です。

Node.js 22以上でリポジトリ直下から `npm ci && npm run example` を実行します。別のESMアプリでは[日本語ガイド](../README.ja.md)に従ってGitタグから導入し、[main.ts](main.ts)をコピーしてTypeScriptのNodeNextモードで型検査します。[デモ](../docs/index.html)でも同じ計算を試せます。

## English

Show each person’s visits on a time axis. Distinguish breaks, ongoing visits and missing exits.

Measure time away from the office at lunch in minutes. In the browser you can also view visits as bars. In the demo, move the clock and lunch sliders. Closed stays show measured spans. The striped bar marks a missing exit and should be treated as unresolved.

Run `npm ci && npm run example` from the repository root with Node 22+.
For a separate ESM app, copy main.ts into your app and install this library from the Git tag in the main README. Type-check with TypeScript in NodeNext mode. The playground runs the same calculation.

## Localize the labels and handle selection

See [custom.ts](custom.ts) for the integration check. 表示色と文言を変えて区間の選択を受け取る例です。

# Visit Timeline example

Run `npm ci && npm run example` from the repository root with Node 22+.
For a separate ESM app, copy main.ts into your app and install this library from the Git tag in the main README. Type-check with TypeScript in NodeNext mode. The playground runs the same calculation.

Move the clock and lunch sliders. Closed stays show measured spans. The striped bar marks a missing exit and should be treated as unresolved.

時間と昼休みの長さを変更すると滞在区間が移動します。斜線は退場漏れの可能性がある区間です。空白を勤務時間として扱いません。

## Localize the labels and handle selection

See [custom.ts](custom.ts) for the integration check. 表示色と文言を変えて区間の選択を受け取る例です。

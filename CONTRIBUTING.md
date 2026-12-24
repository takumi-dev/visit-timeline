# Contributing to Visit Timeline
Start with a minimal, synthetic case. Keep real badges, participant data, credentials and private logs out of issues.
Use Node 22+ and run `npm ci`, `npm test`, `npm run example`, and `npm pack --dry-run`. Change src/index.ts and add a regression in test/index.test.mjs. Keep the implementation dependency-free.
Edit tool/frame.html or example/main.ts for the demo. Run `npm run build` and commit docs/index.html with the change.
Describe the previous and new results, especially at boundaries. English and Japanese are welcome.

Document public options in English with units and defaults. Keep examples short and executable. Run `npm run check:examples` to type-check JSDoc snippets from the distributed declarations. Reserve inline comments for invariants, trade-offs and surprising cases.

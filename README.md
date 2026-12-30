# CSV Column Count

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/lnwll8888/csv-column-count-llw/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/leaderboard)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/lnwll8888/csv-column-count-llw/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)

For each LF-terminated line of UTF-8 input, output the CSV field count followed by LF. A double-quote toggles the in-quote flag (a doubled quote inside quotes is a literal), a comma outside quotes is a field boundary, and an empty line counts as 1.

`main.ts` (plain JavaScript, Node 22) reads the only file in `/input` (`<id>.in`) and writes `/output/<id>.out`; `INPUT_PATH`/`OUTPUT_PATH` environment variables override this for local testing. It scans the input Buffer byte-wise and encodes counts into a single pre-sized output buffer, so it stays fast on multi-megabyte inputs.

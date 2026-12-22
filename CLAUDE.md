# 同じ誕生日の人は日本に何人？ — 作品メモ

- **2026-12-23 公開中止（オーナーの判断：面白くない）**。ishiworks.net のトップ・新着・読みもの・フッター・robots.txt から外した。ページは残してあり、URL を直接開けば見られる。追加の開発・告知・年1回のデータ更新はしない
- 本番：https://ishiworks.net/onaji-tanjoubi/（GitHub Pages、ishi-works/onaji-tanjoubi）
- 依頼：2026-12-21 オーナー。Notion「リサーチャー」の案の2位
- **守ること**：入力した誕生日を保存しない・送らない。GA4 にも誕生日や生まれ年は送らない（送るのは `with_year` が none / actual / estimate のどれか）。シェアの文は月日だけ
- 1996〜2025年は公式の日別の実数。それより前は推計なので、画面に「推計」と必ず出す（1993〜1995年の日別の表は e-Stat にスキャンの PDF だけある）
- 「いまの日本に何人」は 30年分の月日の割合 × 総人口（build.py の POP）の推計
- GA4 イベント：birthday_result（with_year）、quiz_start、quiz_end（streak）、quiz_retry、share（from = result / quiz）
- 年1回の更新：毎年9月ごろに前の年の確定数が出る。CSV を足して build.py の Y1 と POP を直し、index.html・data.html の数字と表も直す
- AdSense：ほかの作品と同じく入れた

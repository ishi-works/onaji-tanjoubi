# 同じ誕生日の人は日本に何人？

誕生日を選ぶと、同じ誕生日の人が日本に約何人いるか、366日の中で何番目に多いか、同じ日に生まれた人は何人かが分かる。2つの日付のどちらが多いかを当てるクイズつき。

▶ https://ishiworks.net/onaji-tanjoubi/

- `index.html`＋`app.js`＋`style.css`、データは `data.js`。`data.html` は順位の表・計算のしかた・出典
- データ：厚生労働省「人口動態調査」（e-Stat）の日別の出生数 1996〜2025年を加工して作成。1947〜1995年は年と月の出生数からの推計
- `tools/build.py` が CSV から `data.js` を作る（月・年の合計が公式の表と合わなければ止まる）。ファイルの番号は `tools/sources.txt`
- `og/` は og.png と apple-touch-icon.png の元の HTML

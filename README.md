# ui-kit：動きのある UI 部品

押した時の反応・数字の動き・読み込み中・知らせ・確定の札・並べ替えなど、スマホで気持ちよく使える部品のまとめ。
ほかの道具は要らない（素の CSS と JavaScript の2ファイル）。

- 見本（押して試せる）：https://purea2.github.io/ui-kit/
- 生まれた所：小田原営業所の「資材の増減」アプリ（purea2/shizai-woff）。動きの見本は「動画AIオタクちゃん」さんの「動画に使えるUIアニメ」

## 使い方

```html
<link rel="stylesheet" href="https://purea2.github.io/ui-kit/ui-kit.css">
<script src="https://purea2.github.io/ui-kit/ui-kit.js"></script>
```

ファイルを写して使ってもよい。名前はすべて `uk-` で始まるので、ほかの CSS とぶつからない。
色は `:root` の変数（`--uk-blue` など）を上書きすれば変えられる。端末で「動きを減らす」設定の人には動きを止める。

## 部品

| 番号 | 部品 | 使い方 |
| --- | --- | --- |
| 01 | 押した反応（縮む＋波） | ボタンに `class="uk-press"`（強めは `uk-strong` も） |
| 02 | 数字の動き | `<div class="uk-num"><span class="uk-n">5</span></div>` に `UK.bump(要素, 新しい数, 増減)`。増えたら下から、減ったら上から入り、一瞬光る |
| 03 | 小さな札（＋3） | `UK.badge(親, '+3', 'plus' か 'minus')`。空の文字で消える |
| 04 | スイッチ | `<button class="uk-switch" role="switch" aria-checked="true"><span class="uk-track"><span class="uk-knob"></span></span>文字</button>`。押すと `uk-change`（`e.detail.checked`） |
| 05 | くるくる | `<span class="uk-spin"></span>`。ボタンは `UK.busy(ボタン, true)` → `UK.busy(ボタン, false)` |
| 06 | スケルトン | `UK.skeleton(入れ物, 札の数)` |
| 07 | ふわっと出る | `UK.enter(親)` で子が順に出る |
| 08 | 知らせ | `UK.toast('保存しました')`、取り消し付き `UK.toast('文', { undo: () => {...} })`、失敗 `UK.toast('文', { error: true })` |
| 09 | せり上がる画面 | `<div class="uk-sheet"><div class="uk-panel">…</div></div>` に `UK.sheet.open(要素)` / `UK.sheet.close(要素)` |
| 10 | まとめて押して確定 | 下の例 |
| 11 | 指で並べ替え | 行に `class="uk-sort-row"`、`UK.sortable(入れ物, { onMove(from, to) { 並びを変えて描き直す } })` |

### 10 まとめて押して、手を止めたら確定を聞く

```js
const batch = UK.batch({
  idleMs: 2500,                          // 手を止めてから聞くまで
  label: key => '25A 半切り',             // 札に出す名前
  from: key => 4,                        // 今の数（「4 → 7」の左）
  onConfirm: async list => { /* [{key, delta}] をサーバーに送る。投げた例外は知らせに出る */ },
  onCancel: list => { /* 画面の数を元に戻す */ },
});
plusButton.onclick = () => { batch.add('a', +1); /* 画面の数を描き直す */ };
batch.get('a');  // まだ確定していない数
```

確定するまでは送らない作りなので、押し間違いは「取り消す」で何も起きなかったことにできる。
確定したあとは、`UK.toast` の `undo` で逆の数を送れば元に戻せる。

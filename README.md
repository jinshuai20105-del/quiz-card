# 多题问卷

点选作答、左右滑动换题、最后一页一次提交的网页小组件。只有一个文件 `quiz.js`，没有依赖，不联网，不保存答案。

## 用法

```html
<div id="qz">问卷没显示，请按「1A 2B」打字回答。</div>
<script>var QZ=[["题目",["选项一","选项二"],0]]</script>
<script src="https://cdn.jsdelivr.net/gh/jinshuai20105-del/quiz-card@提交编号/quiz.js"></script>
```

- `QZ` 每一项是 `[题目, [选项，2 到 4 个], 推荐项序号（从 0 起）]`。没动过的题按推荐项算。
- 答案是一行：`问卷答案：1A 2B（补充说明） 3A`。
- 页面有 `sendPrompt` 时显示「提交」，没有时只显示「复制答案」。
- 颜色用页面变量：`--text-primary`、`--text-secondary`、`--text-accent`、`--text-success`、`--surface-1`、`--border`。
- 脚本加载失败时，容器里原来的那句提示会留着。

## 改版

引用处写死完整的提交编号，内容就不会变。改完提交后，把引用处换成新的提交编号。

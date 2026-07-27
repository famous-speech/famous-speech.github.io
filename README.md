# Famous Speech

面向经典演讲的中英双语阅读网站。第一版先收录用户指定的两篇演讲条目：

- Warren Buffett, `Lecture and Q&A at the University of Florida`, 1998-10-15
- Charlie Munger, `The Psychology of Human Misjudgment`, Harvard, 1995 原始演讲版
- Charlie Munger, `How to Guarantee a Life of Misery`, Harvard School, 1986-06-13

## 内容原则

每篇演讲的英文原文和中文译文按段落对齐。中文译文应来自英文原文，不从第三方中文译文复制。

用户已确认取得第一批演讲稿的发布授权。完整演讲稿按授权版本录入，中文译文由英文原文翻译生成。

## 常用命令

```bash
npm run dev
npm run import:transcripts
npm run translate:content -- <speech-id>
npm test
```

本项目当前是无构建依赖的静态站，`main` 分支可以直接作为 GitHub Pages 来源。

## 内容结构

演讲元数据在 `src/speeches.js` 中维护，完整正文在 `content/speeches/<speech-id>/bilingual.json` 中维护。每篇演讲包含：

- 演讲元数据：标题、演讲者、日期、地点、状态
- 来源链接
- `content_path`：正文 JSON 路径
- `paragraphs`：加载失败时的兜底段落
- 正文 JSON：段落级 `{ id, en, zh }`

`scripts/import-transcripts.mjs` 当前从临时下载文件导入第一批正文；`scripts/translate-content.mjs` 使用本机 `codex exec` 分块生成中文译文。

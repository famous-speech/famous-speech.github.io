# Famous Speech

面向经典演讲的中英双语阅读网站。第一版先收录用户指定的两篇演讲条目：

- Warren Buffett, `Lecture and Q&A at the University of Florida`, 1998-10-15
- Charlie Munger, `The Psychology of Human Misjudgment`, Harvard, 1995 原始演讲版

## 内容原则

每篇演讲的英文原文和中文译文按段落对齐。中文译文应来自英文原文，不从第三方中文译文复制。

完整演讲稿只有在确认可发布授权后才进入仓库。未确认授权前，网站只保留演讲元数据、来源链接和占位段落。

## 常用命令

```bash
npm run dev
npm test
```

本项目当前是无构建依赖的静态站，`main` 分支可以直接作为 GitHub Pages 来源。

## 内容结构

第一版内容在 `src/speeches.js` 中维护。每篇演讲包含：

- 演讲元数据：标题、演讲者、日期、地点、状态
- 来源链接
- `paragraphs`：段落级 `{ id, en, zh }`

后续演讲全文变多时，可以把每篇拆到 `content/speeches/<speech-id>/bilingual.json`，再由构建脚本生成前端索引。

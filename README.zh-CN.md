<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg"><img src="docs/banner-light.svg" alt="semantic-release-notes" width="100%"></picture></p>

<p align="center"><a href="README.md">English</a></p>

提交信息写着 “fix: rounding”，代码里却多了一个必填参数。`semantic-release-notes` 生成发布说明，同时拿代码和提交信息对质。

```sh
npx github:mturacode/semantic-release-notes              # 发布说明和建议的版本号
npx github:mturacode/semantic-release-notes check        # 只看结论，隐藏了破坏性变更时退出码为 1
npx github:mturacode/semantic-release-notes changelog    # 写入 CHANGELOG.md
```

- 支持 JavaScript、TypeScript、Python 和 Go。
- 在 15 个知名库的 187 次发布上测试：101 次 patch 没有一次误报，15 次 major 认出 11 次。
- 不打标签，不推送，不发布。

完整说明、测试方法和限制见 [English README](README.md)。MIT 许可。

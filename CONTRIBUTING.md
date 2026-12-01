# 贡献指南

感谢你对 FORMA — Digital Atelier 的关注！本项目基于 React 18 + TypeScript 5 + Vite 6 + Three.js，欢迎提交 Issue 和 Pull Request。

## 本地开发环境

```bash
npm install
npm run dev
```

## 生产构建与预览

```bash
npm run build
npm run preview
```

## 提交前自查清单

- [ ] 代码可以通过 `npm run build` 正常构建，无报错；
- [ ] 本地通过 `npm run dev` / `npm run preview` 手动验证改动的视觉效果（尤其是 3D 场景、滚动动效相关改动，务必截图或录屏确认）；
- [ ] 没有引入未使用的依赖或遗留的调试代码（如 `console.log`）；
- [ ] TypeScript 类型检查通过（若项目配置了 `tsc --noEmit`，请在提交前运行）；
- [ ] 遵循现有代码风格（命名、文件组织方式参考 `src/three/` 等既有目录结构）。

## 代码规范

项目暂未在仓库中声明统一的 Lint/Format 配置文件说明，建议：

- 遵循现有文件中的代码风格（缩进、命名习惯、组件拆分方式）；
- Three.js / GLSL 相关代码尽量保持与现有 `src/three/` 目录一致的组织方式（几何体、材质、着色器分离）；
- 新增交互动效时，优先复用已有的 GSAP / Lenis 封装逻辑，避免重复实现。

## 如何提交 Issue

- Bug 报告请使用仓库提供的 Bug Report 模板，尽量附上浏览器/操作系统信息及复现步骤；
- 功能建议请使用 Feature Request 模板，说明期望解决的问题。

## 如何提交 Pull Request

1. Fork 本仓库并新建分支；
2. 完成改动并通过上面的自查清单；
3. 提交 PR 并填写 PR 模板中的各项信息；
4. 等待维护者 review，根据反馈进行修改。

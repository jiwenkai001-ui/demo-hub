# 员工考勤管理系统 Demo

2026-12-29，Codex。

- 本目录用于员工考勤 Demo 的后续迭代。使用浏览器打开 `index.html`，静态资源均位于 `assets/`。
- `DESIGN.md` 记录统一布局、色彩和交互规则。改动样式时优先使用 `assets/styles.css` 中的主题变量和公共组件。
- `assets/model.js` 生成虚拟员工与考勤并计算日、月状态，`assets/app.js` 负责两种演示身份的页面、审批交互和本地数据读写。数据保存在浏览器的 `employee-attendance-demo-v1` 键中。
- 修改后用 `node --check assets/model.js` 和 `node --check assets/app.js` 做语法检查，从 `file://` 打开页面验证双端交互。重点覆盖重复申请、审批后的月报变化和刷新恢复。
- 工作记录放在 `.codex-log/`，本地验证脚本和截图放在 `.codex-tmp/`。

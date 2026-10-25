# 🎨 交互式 3D WebGL 作品集

<div align="center">
  <img src="https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Three.js-0.182-black?style=for-the-badge&logo=threedotjs" alt="Three.js" />
  <img src="https://img.shields.io/badge/R3F-9.4-purple?style=for-the-badge&logo=react" alt="React Three Fiber" />
  <img src="https://img.shields.io/badge/GSAP-3.14-green?style=for-the-badge&logo=greensock" alt="GSAP" />
  <img src="https://img.shields.io/badge/Vite-7.2-646CFF?style=for-the-badge&logo=vite" alt="Vite" />
</div>

<br/>

欢迎来到 **Tomasz "ITom" Szmajda** 的交互式 3D Web 开发者作品集开源仓库。本项目融合空间化 WebGL 计算、复杂 React 生态与极致优化的前端工程，把现代 Web 技术的边界往前推进了一步。

> [!NOTE]
> 请在浏览器设置中开启硬件加速，才能体验本应用流畅的 60 FPS 高画质渲染。

---

## 🎬 宣传视频

https://github.com/user-attachments/assets/af6b388c-8bfe-4bcb-8b81-6dac3aa41221

---

## 🚀 核心性能架构（2026 标准）

本应用针对跨设备运行做了严格优化，即使在中低端移动处理器上也不会出现卡顿峰值。以下是几项专门为此设计的架构实现：

1. **隐形语义化 SEO 兜底：** 通过精心注入的 `sr-only-seo` 索引 DOM，绕过 WebGL 画布在 SEO 上的天然短板——向原生搜索引擎爬虫暴露完整可见的语义化结构树，而无需挂载沉重的资源包。
2. **异步着色器编译：** 在预加载阶段，于隐藏的 `RoomWarmup` Suspense 边界内强制调用 `gl.compileAsync`。这让 Three.js 可以异步预编译复杂材质，不阻塞 React 主更新线程。
3. **全局色调烘焙与光照提取：** 用预先烘焙好的全局贴图（`apply_global_tint.js`）替代实时 WebGL 阴影贴图和无限光线投射，在保留视觉纵深的同时彻底去掉 GPU 计算开销。
4. **绕过 DOM 变更机制：** 关键动画属性（例如追踪 130+ 个并发贴图请求的 SVG 预加载器状态）直接写入 `ref.current.style`，有意绕开 React 的 `setState` 渲染周期，以节省 CPU。
5. **自适应设备分级：** 自动检测 `navigator.deviceMemory`、硬件线程数与视口尺寸，动态调整 WebGL 分辨率（`dpr`）、抗锯齿算法与贴图加载严格度。

---

## 🏗️ 3D 场景架构

```mermaid
graph TD;
    A[App.jsx] --> B[SceneProvider 上下文];
    A --> C[canvas 画布];
    A --> D[2D DOM / SEO / HUD];

    C --> E[Experience.jsx];
    E --> F[RoomWarmup 预编译器];
    E --> G[无限走廊管理器];

    G --> H[Gallery 展厅];
    G --> I[Studio 工作室];
    G --> J[Contact 联系];
    G --> K[About 关于];

    H -.-> L{useTexture & useGLTF};
    L -.-> M(GPU 显存);
```

---

## 🛠️ 本地开发环境搭建

在本机原生运行本应用：

1. **克隆仓库：**
   ```bash
   git clone https://github.com/Shaun520/interactive-3d-portfolio.git
   cd interactive-3d-portfolio
   ```

2. **安装依赖：**
   请确保 Node.js 版本为 v20 或更高。
   ```bash
   npm install
   ```

3. **启动本地开发服务器：**
   ```bash
   npm run dev
   ```

4. **其他命令：**
   ```bash
   npm run lint    # 运行 ESLint
   npm run build   # 生产构建（输出到 dist/）
   npm run preview # 本地预览生产构建结果
   ```

### 🗂️ Sanity 内容工作室（`studio/`）
CMS 后端是一个 npm workspace（`studio/`，与本仓库同源），连接与前端相同的
Sanity 项目。仅在需要编辑 CMS 内容时才需要运行：

```bash
npm install
npm run dev --workspace=studio   # 启动 Studio 界面
```

### ⚠️ 已知依赖说明
- **前端运行时**报告 `0` 个漏洞。
- `npm audit` 另外提示 **8 条安全公告**，全部来自 **Sanity CLI 工具链**
  （详情见 `studio/`）：`js-yaml`/`smol-toml`（经由 `@vercel/frameworks`）与 `uuid`（经由 `typeid-js`）。
  修复它们需要执行 `npm audit fix --force`，这会把 `sanity` 降级到 v5（对 Studio 3 属于破坏性变更）。
  这些都属于构建/部署阶段的配置解析器，**不在**前端或内容渲染的运行路径上，
  因此我们暂不处理，等 Sanity 发布干净的 6.x 版本后再跟进。

### 🔧 素材处理工具（`scripts/`）
贴图辅助脚本依赖 `sharp`，均为开发期工具，运行时不会用到：
- `scripts/optimize_*.js` —— 将贴图缩放 / 降采样到 2 的幂（POT）尺寸，适配 WebGL。
- `scripts/fix_*.js` —— 一次性的贴图修正（画质、奖项图尺寸）。
- `scripts/upgrade_contact_quality.js` —— 针对联系场景贴图的专项画质优化。

示例：`node scripts/optimize_about.js`

> [!IMPORTANT]
> 由于本项目大量使用 `vite-plugin-compression` 并包含数百张高分辨率贴图，首次本地加载可能需要数秒等待开发服务器缓冲素材。做性能测试时，请务必运行 `npm run build && npm run preview`。

## 🤝 贡献与反馈

欢迎任何改进着色器物理、3D 数学逻辑或组件 memo 化运行效率的 PR。提交前请先阅读我们 `.github` 下的 Issue 与 Pull Request 模板！

1. Fork 本项目
2. 创建功能分支（`git checkout -b feature/AmazingRoom`）
3. 提交改动（`git commit -m 'feat: 给联系房间加上真实流体模拟'`）
4. 推送分支（`git push origin feature/AmazingRoom`）
5. 发起 Pull Request

## 📄 许可协议

本仓库代码基于 [MIT 许可证](LICENSE) 授权。

**注意：** 所有个人素材、3D 贴图、图像与文案的版权归 Tomasz Szmajda 所有，未经明确许可不得复用或转载。

---

*一个交互式 3D WebGL 作品集。原创内容 © Tomasz "ITom" Szmajda —— 详见 [LICENSE](LICENSE)。*

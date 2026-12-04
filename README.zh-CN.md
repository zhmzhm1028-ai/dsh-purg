<p align="center">
  <img src="docs/banner.svg" alt="dsh-purge" width="720">
</p>

<h1 align="center">dsh-purge（中文文档索引）</h1>

> 完整中文文档见 **[README.md](README.md)**，英文文档见 **[README.en.md](README.en.md)**。
>
> 本文件仅为兼容旧链接与插件自更新时的文件清单而保留。

- 环境要求：dsh **0.2.2-rc.5**（兼容 `>=0.2.0-rc.1 <0.3.0`）、Node ≥ 18
- **推荐安装**：在 DSH「插件 → 添加插件」或 CLI 直接填入 Release `.tgz` 链接（或 `master.tar.gz`）安装；**请勿通过裸包名 `dsh plugin add dsh-purge` 从 npm 安装**（原 npm 包下线后已被无关第三方抢注）
- 安装后三步：完全退出宿主 → 打开 dsh-purge → 适配 → 应用 → 自动重启 → 新开会话
- 镜像与署名：[MIRROR-NOTICE.md](MIRROR-NOTICE.md) · 适配记录：[ADAPTATION-NOTES.md](ADAPTATION-NOTES.md)

```sh
# 命令行直链安装（桌面端将 web 换成 desktop）
dsh plugin --profile web add "https://github.com/zhmzhm1028-ai/dsh-purg/releases/latest/download/dsh-purge.tgz"
```

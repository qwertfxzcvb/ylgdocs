# YLG 特别定制LinChiMCMod

LinChiMCMod 是运行在 Minecraft 服务器 **YLG 烟翎阁** 上的魔法辅助模组。本仓库是它的配套站点：一个在线材料计算器、一个模组下载页，以及模组更新用的版本清单。

不玩 Minecraft 也能用计算器；只想装模组，直接跳到[下载与安装](#下载模组)。

## 线上入口

| 用途 | 地址 |
| --- | --- |
| 官网索引（推荐从这里进） | https://ylm.one |
| LinsMagic 官方网站 | https://linsmagic.com |
| 在线材料计算器 | https://ylm.one/cac/index |
| 模组下载页 | https://lins.dnteam.top/LinChi/update.html |
| GitHub 仓库 | https://github.com/wpsdql888/LinChiMCMod |
| Modrinth 页面 | https://modrinth.com/mod/linchimcmod |

> 计算器与下载页的实际路径由部署方映射（`/cac/` → `Calculator/v1.2.0`，`/LinChi/` → `update`）。如果上面某个地址打不开，从 https://ylm.one 首页点进去即可。

## 在线计算器怎么用

1. 打开 https://ylm.one/cac/index （或从 https://ylm.one 首页点“在线计算器”），等待开场动画结束（约 2 秒）。
2. 点“目标物品”下面的选择器，在浮层里输入关键词搜索。搜索匹配物品中文名，最多列出 100 条。
3. 选中物品后填数量，默认 1。需要一次算多种成品，点“+ 添加一行”。
4. 需要把木板、铁锭这类原版中间材料继续拆到原木、矿石，勾选“原版物品拆解”；不勾选则按配方原样停在中间材料。
5. 点“计算”，页面下方给出两张表：
   - **所有基础材料**：最终要准备的东西，点右上角“组 + 个”可切换成“组 / 个”显示。
   - **所有合成步骤**：按合成顺序排好的每一步，照着做即可。
6. 数据过旧时，页面上有邮件催更入口；模组内也可以用 `Ctrl + P` 的“检测更新”拉新数据库。

计算器完全在浏览器本地计算，不上传任何输入内容。

## 下载模组

推荐从下载页取：**https://lins.dnteam.top/LinChi/update.html**

页面会把每个 Minecraft 版本做成一张牌，点开就能下载对应 jar；也可以在 GitHub 或 Modrinth 获取。当前文件命名规则：

```
LinChiMCMod-Fabric-1.1.2-26.1.jar
LinChiMCMod-Fabric-1.1.2-26.2.jar
LinChiMCMod-Fabric-1.1.2-26.3.jar
```

文件名里的 `26.x` 是 Minecraft 版本，`1.1.2` 是模组版本。**下载与你游戏版本一致的那个**，26.3 为当前推荐版本。

## 安装教程

### 前置条件

- Minecraft Java 版 **26.1 或更高**（对应 26.1 / 26.2 / 26.3）
- **Fabric Loader 0.20.1 或更高**
- **Java 21 或更高**（在终端执行 `java -version` 确认）
- **Fabric API**（必装，缺少会直接启动失败）

### 安装步骤

1. **准备好一个Fabric游戏版本**：去启动器下载一个安装有 Fabric Loader 的版本。
2. **启动一次游戏**：用 Fabric 配置启动，进到主菜单再退出。这一步是为了让 `.minecraft` 目录和 `mods` 文件夹就位。
3. **放/检查 Fabric API**：从 Modrinth 或 CurseForge 下载对应 26.x 的 Fabric API，放进 `mods`。
4. **放模组**：把下载好的 `LinChiMCMod-Fabric-1.1.2-<你的版本>.jar` 放进同一个 `mods` 文件夹，部分启动器可快速添加。
5. **启动游戏**：在 Mods 列表里应能看到 `LinChiMCMod 1.1.2`。进入服务器后，屏幕右下角会出现材料板入口。

### 游戏内功能

| 操作 | 功能 |
| --- | --- |
| `N` | 打开 / 关闭材料控制板 |
| `Ctrl + P` | 打开配置面板（检测模组与数据库更新、显示选项、配置信息） |
| 原版工作台右侧面板 | 按当前目标显示“当前一步”，可一键填入本步材料 |

辅助合成可以帮助你按顺序自动从背包拿取物品拖放到工作台，无需手动操作，且会给出步骤指引(对于过多物品的情况烦请进行手动辅助拿取材料)。
工作台向导按合成顺序推进，只显示当前步骤；非工作台步骤（魔镜、装配等）会给出操作说明，并检查背包里本步产物是否够数。产物不够时不会放行，急用可以点“强制下一步”。

### 常见问题

**按键没反应**：可能与其他模组冲突。到“选项 → 控制 → 按键绑定 → LinsMagic 材料计算器”里改键。

**启动崩溃 / 提示缺少依赖**：按顺序检查 Java 是否 21+、Fabric API 是否装了、jar 的游戏版本是否和启动配置一致。三者任一不对都会在启动阶段报错。

**进游戏看不到面板**：确认是 Fabric 启动配置，不是原版；单人存档和服务器都生效（单人存档不包含魔法插件，无法使用魔法物品，仅作为测试模组正常加载的功能）。

**材料数据不准或偏旧**：先 `Ctrl + P` 检测数据库更新；仍缺物品就到计算器页面用邮件催更，或到 GitHub 提 Issue。

**服务器需要装吗**：这是客户端辅助计算模组，装在本地客户端即可，本模组兼容YLG服务器反作弊，可以安全在服务器使用本模组。


## 版权与授权

| 对象 | 归属 |
| --- | --- |
| 站点、计算器、模组代码 | Copyright © 2026 DNT Group. All Rights Reserved. |
| 模组开源许可 | Apache License 2.0（见 `fabric.mod.json`） |
| LinsMagic 设定与内容 | Copyright © Lin |
| 项目托管 | DataNetworkTechnology Lab · https://dnteam.top |
| 合作服务器 | YLG Server 烟翎阁 · https://www.ylg.net.cn |
| 模组作者 / 站点作者 | wpsdql888（信息提供：Lin） |

字体授权：Newsreader © Production Type、Noto Serif SC © Adobe / Google，均采用 **SIL Open Font License 1.1**。

Minecraft 是 Mojang Studios / Microsoft 的商标，Fabric 归 FabricMC 所有。本项目为第三方社区作品，与上述公司无隶属或背书关系。

## 反馈

- 计算器数据问题：三选一邮件反馈`DNTeam_wan@outlook.com` `info@dnteam.top` `ethan.nya.mant@gmail.com`（页面上也有催更入口）
- 模组问题与建议：https://github.com/wpsdql888/LinChiMCMod/issues
- 服务器相关：YLG 烟翎阁 https://www.ylg.net.cn

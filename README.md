# 洛雪TV 去欧易广告

屏蔽洛雪TV（`tv.lxyy.club`）首页与影片详情页的欧易（OKX）横幅 / 竖版广告，可选一并屏蔽每日"注册欧易"公告弹窗。提供 Loon 插件、Egern 模块与 Chrome 油猴脚本三个版本。

基于 2026-12-08 iOS 端抓包与站点前端代码分析：广告由 `api/ads.php` 下发，`ads.banner` / `ads.portrait` 的 `enabled` 字段控制展示；公告由 `api/announcement.php` 下发。

## Loon 插件

在 Loon 中添加插件：

```text
https://raw.githubusercontent.com/sdualasijia/LuoXueTVRemoveAds/main/LuoXueTVRemoveAds.plugin
```

启用插件后，确认 MitM 已开启并信任证书，然后杀掉 App 重新打开。

- 脚本将 `ads.php` 所有广告位 `enabled` 置为 `false`（含未来新增广告位），其余字段保留。
- `/images/ads/` 广告图片兜底拒绝。
- 插件参数「同时屏蔽公告弹窗」默认关闭（公告含发布页地址 `Lx1.LoL`）。

## Egern 模块

在 Egern 中添加模块：

```text
https://raw.githubusercontent.com/sdualasijia/LuoXueTVRemoveAds/main/LuoXueTVRemoveAds.Egern.yaml
```

启用模块后，确认 MitM 已开启并信任证书，然后杀掉 App 重新打开。

- 与 Loon 版共用同一脚本（固定 commit SHA），逻辑一致。
- 模块参数 `block_announcement` 默认 `false`（保留公告）；改为 `true` 屏蔽每日公告弹窗。

## Chrome 油猴脚本

安装 [Tampermonkey](https://www.tampermonkey.net/) 后导入：

```text
https://raw.githubusercontent.com/sdualasijia/LuoXueTVRemoveAds/main/LuoXueTVRemoveAds.user.js
```

四层处理，任一层生效即无广告：

1. 写入站点自己的"今日不显示此广告"localStorage 开关（`lxtv:ad-hidden-today:*`），广告位不渲染、不请求广告图片，跨天自动续期。
2. 拦截 `fetch`，将 `ads.php` 广告位 `enabled` 置为 `false`（与 Loon 版一致）。
3. CSS 兜底隐藏 `.lx-ad-slot`（adoptedStyleSheets，DOM 重建清不掉）。
4. 公告开关开启时，拦截 `announcement.php` 并自动关闭漏开的弹窗。

油猴菜单「屏蔽每日公告弹窗」默认关闭，切换后自动刷新页面生效。

## 说明

- 仅处理洛雪TV 站内欧易广告，不影响播放、搜索、网盘资源等功能。
- 脚本解析失败时原样返回响应，不会导致接口报错。
- 若仍显示广告：确认插件/模块/脚本与 MitM（Loon/Egern）已启用，杀掉 App 或刷新页面；广告按天下发，旧缓存最迟次日失效。
- 站点更换域名或字段后需重新抓包适配。
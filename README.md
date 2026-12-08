# 洛雪TV 去欧易广告 Loon 插件

屏蔽洛雪TV（`tv.lxyy.club`）首页与影片详情页的欧易（OKX）横幅 / 竖版广告，可选一并屏蔽每日"注册欧易"公告弹窗。

基于 2026-12-08 iOS 端抓包分析：广告由 `api/ads.php` 下发，`ads.banner` / `ads.portrait` 的 `enabled` 字段控制展示；插件将其置为 `false`，保留其余字段，App 正常加载不受影响。

## 安装

在 Loon 中添加插件：

```text
https://raw.githubusercontent.com/sdualasijia/LuoXueTVRemoveAds/main/LuoXueTVRemoveAds.plugin
```

启用插件后，确认 MitM 已开启并信任证书，然后杀掉 App 重新打开。

## 插件参数

- **同时屏蔽公告弹窗**（默认关闭）：每日公告为欧易注册劝导，但也包含发布页地址 `Lx1.LoL`，默认保留；开启后不再弹出。

## 处理内容

| 接口 / 路径 | 处理方式 |
| --- | --- |
| `api/ads.php` | 脚本将所有广告位 `enabled` 置为 `false`（含未来新增广告位） |
| `api/announcement.php` | 开关开启时关闭公告弹窗，默认原样放行 |
| `/images/ads/` | 广告图片兜底拒绝（正常流程下不会再请求） |

脚本解析失败时原样返回响应体，不会导致接口报错。

## 说明

- 仅处理洛雪TV 站内欧易广告，不影响播放、搜索、网盘资源等功能。
- 若 App 仍显示广告，先确认插件与 MitM 已启用，再杀掉 App 重开；广告按天下发（`day` 字段），旧缓存最迟次日失效。
- 站点更换域名或字段后需重新抓包适配。
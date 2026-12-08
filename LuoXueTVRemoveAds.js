/*
 * 洛雪TV 去欧易广告
 * /api/ads.php          将 ads.banner / ads.portrait 等广告位 enabled 置为 false
 * /api/announcement.php 插件开关开启时关闭每日"注册欧易"公告弹窗，默认保留
 * 解析失败时原样返回，不影响 App 正常加载
 */
const url = $request.url;
let body = $response.body;

function readArg() {
  try {
    if (typeof $argument === "object" && $argument) return $argument;
    if (typeof $argument === "string") {
      const s = $argument.trim().replace(/^\[|\]$/g, "");
      if (s === "true" || s === "false") return { block_announcement: s };
      if (s.includes("=")) {
        return Object.fromEntries(s.split("&").map((p) => p.split("=")));
      }
    }
  } catch (e) {}
  return {};
}

try {
  const data = JSON.parse(body);
  if (url.includes("/api/ads.php")) {
    if (data.ads && typeof data.ads === "object") {
      for (const key of Object.keys(data.ads)) {
        const ad = data.ads[key];
        if (ad && typeof ad === "object") ad.enabled = false;
      }
    }
    body = JSON.stringify(data);
  } else if (url.includes("/api/announcement.php")) {
    if (String(readArg().block_announcement) === "true" && data.announcement) {
      data.announcement.enabled = false;
      body = JSON.stringify(data);
    }
  }
} catch (e) {}

$done({ body });
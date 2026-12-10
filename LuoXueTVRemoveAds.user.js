// ==UserScript==
// @name         洛雪TV去欧易广告
// @namespace    https://github.com/sdualasijia/LuoXueTVRemoveAds
// @version      1.0.0
// @description  屏蔽洛雪TV首页、详情页、播放页的欧易（OKX）横幅/竖版广告；可选屏蔽每日"注册欧易"公告弹窗（默认保留，油猴菜单切换）。与 Loon 插件同源逻辑，基于 2026-12-08 抓包与站点前端代码适配。
// @author       sdualasijia
// @match        *://tv.lxyy.club/*
// @match        *://*.lxyy.club/*
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// @noframes
// @license      MIT
// @homepageURL  https://github.com/sdualasijia/LuoXueTVRemoveAds
// ==/UserScript==

(function () {
  "use strict";

  const page = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
  const HIDE_PREFIX = "lxtv:ad-hidden-today:";
  const blockAnnouncement = GM_getValue("block_announcement", false);

  GM_registerMenuCommand(
    "屏蔽每日公告弹窗：" + (blockAnnouncement ? "已开启（点击关闭）" : "已关闭（点击开启）"),
    () => {
      GM_setValue("block_announcement", !blockAnnouncement);
      location.reload();
    }
  );

  // 第一层：写入站点自己的"今日不显示此广告"开关（advertisements.js suppressed() 读取），
  // 广告位直接不渲染，不请求广告图片。按 UTC+8 取日期，跨天自动续期。
  function seedHideToday() {
    const day = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
    try {
      ["all", "portrait", "banner"].forEach((k) => {
        if (page.localStorage.getItem(HIDE_PREFIX + k) !== day) {
          page.localStorage.setItem(HIDE_PREFIX + k, day);
        }
      });
    } catch (e) {}
  }

  // 第二层：拦截 fetch，将 ads.php 广告位 enabled 置 false（与 Loon 插件一致），
  // 公告开关开启时同时关闭 announcement.php 弹窗。解析失败原样放行。
  const rawFetch = page.fetch;
  page.fetch = function (input) {
    const url = typeof input === "string" ? input : (input && input.url) || "";
    const promise = rawFetch.apply(this, arguments);
    if (!/\/api\/(ads|announcement)\.php/.test(url)) return promise;
    return promise.then((resp) => {
      const ct = resp.headers.get("content-type") || "";
      if (!ct.includes("json")) return resp;
      return resp
        .clone()
        .json()
        .then((data) => {
          let changed = false;
          if (data && data.ads && typeof data.ads === "object") {
            for (const k of Object.keys(data.ads)) {
              const ad = data.ads[k];
              if (ad && typeof ad === "object" && ad.enabled !== false) {
                ad.enabled = false;
                changed = true;
              }
            }
          }
          if (blockAnnouncement && data && data.announcement && data.announcement.enabled !== false) {
            data.announcement.enabled = false;
            changed = true;
          }
          if (!changed) return resp;
          return new Response(JSON.stringify(data), {
            status: resp.status,
            statusText: resp.statusText,
            headers: resp.headers,
          });
        })
        .catch(() => resp);
    });
  };

  // 第三层：CSS 兜底。站点启动会重建 DOM 清掉早期插入的 style 标签，
  // 优先用 adoptedStyleSheets（不在 DOM 树内，innerHTML 重建清不掉），旧浏览器退回 style 标签。
  const AD_RULE = ".lx-ad-slot{display:none!important}";
  let sheet = null;
  let styleEl = null;
  function ensureStyle() {
    if (sheet) {
      try {
        if (!document.adoptedStyleSheets.includes(sheet)) {
          document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
        }
        if (document.adoptedStyleSheets.includes(sheet)) return;
      } catch (e) {}
      sheet = null;
    }
    try {
      if (typeof CSSStyleSheet === "function" && "adoptedStyleSheets" in document) {
        sheet = new CSSStyleSheet();
        sheet.replaceSync(AD_RULE);
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
        return;
      }
    } catch (e) {
      sheet = null;
    }
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.textContent = AD_RULE;
    }
    if (!styleEl.isConnected) (document.head || document.documentElement).appendChild(styleEl);
  }

  // 第四层：公告开关开启且弹窗仍被打开时（如 fetch 拦截被站点脚本覆盖），立即关闭。
  function closeAnnouncement() {
    const dlg = document.querySelector("dialog.lx-announcement[open]");
    if (dlg) dlg.close();
  }
  if (blockAnnouncement) {
    new MutationObserver(closeAnnouncement).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["open"],
    });
  }

  function maintain() {
    seedHideToday();
    ensureStyle();
    if (blockAnnouncement) closeAnnouncement();
  }
  maintain();
  setInterval(maintain, 60000);
  document.addEventListener("visibilitychange", maintain);
  document.addEventListener("DOMContentLoaded", maintain);
})();
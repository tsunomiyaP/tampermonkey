// ==UserScript==
// @name         Twitter PageManager
// @namespace    http://tampermonkey.net/
// @version      7.0
// @description  try to take over the world!
// @author       You
// @match        https://x.com/*
// @grant        none
// @license      GNU GPLv3
// @icon         https://www.google.com/s2/favicons?domain=x.com
// @run-at       document-body
// @noframes
// ==/UserScript==

(function() {
  'use strict';

  // ==========================================================
  // 変数宣言
  const waitTime = 1000;
  const twMain = 'main';
  const twColumns = ':is([data-testid="tweet" i], li[data-key^="tweet-" i], div[data-testid="cellInnerDiv" i])';
  const twAdWords = ['からの広告'].join('|');
  const xitemDom = 'stayofItem';
  const xitemRem = 'removeItem';
  const abc = JSON.parse(window.sessionStorage.getItem('ABC')) || null;
  // 可変数
  let twMutationManager;
  let oldUrl = '';
  let label = ''; // 現在のタブ
  // ==========================================================
  // stylus: beforebegin, afterbegin, beforeend, afterend
  let appendStylus = '';
  /* AI generator */
  appendStylus += ':is(header[role="banner" i], [data-testid="TopNavBar" i], [role="dialog" i], [aria-modal="true" i], [role="menu" i], [role="listbox" i]) { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; box-shadow: none !important; text-shadow: none !important; } ';

  appendStylus += ':is(li[data-key^="tweet-" i], li[data-key^="tweet-" i] *, article[data-testid="tweet" i], article[data-testid="tweet" i] *, [data-testid="tweetPhoto" i], [data-testid="tweetPhoto" i] *, [data-testid="card.wrapper" i], [data-testid="card.wrapper" i] *, [data-testid="videoPlayer" i], [data-testid="videoPlayer" i] *, [data-testid="UserAvatar-Container-unknown" i], [data-testid*="UserAvatar" i], [data-testid*="UserAvatar" i] *, form[role="search" i], form[role="search" i] *, [role="search" i], [role="search" i] *, [data-testid="SearchBox_Search_Input" i], [role="dialog" i], [role="dialog" i] *, [role="menu" i], [role="menu" i] *, [role="button" i], button) { border-radius: 0 !important; border-top-left-radius: 0 !important; border-top-right-radius: 0 !important; border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important; } ';

  appendStylus += ':is(li[data-key^="tweet-" i], li[data-key^="tweet-" i] > div, article[data-testid="tweet" i], [data-testid="tweetPhoto" i], [data-testid="card.wrapper" i], form[role="search" i], form[role="search" i] > div, form[role="search" i] input, [role="search" i], [role="search" i] > div, [role="search" i] input) { border-radius: 0 !important; } ';

  appendStylus += ':is(a[href*="/grok.com/" i], a[href$="/i/grok" i], a[href$="/communities" i], a[href$="/i/premium_sign_up" i], a[href*="/i/verified-orgs" i], a[href*="business" i]:is(a, [role="menuitem" i]), a[href$="/jobs" i], a[href$="/i/jf/creators/studio" i], a[href$="/i/chat" i], a[href$="/i/monetization" i], a[href$="/i/connect_people" i], a[href*="/i/calls" i], a[href*="/compose/articles" i], a[href*="/i/spaces" i], a[href*="/spaces/" i], a[href*="ads.x.com/" i], [data-testid="GrokDrawer" i], [data-testid*="Space" i][role="menuitem" i], [aria-label*="スペース" i]:is(a, button, [role="menuitem" i]), [aria-label*="Space" i]:is(a, button, [role="menuitem" i]), [aria-label*="ビジネス" i]:is(a, button, [role="menuitem" i], div[role="menuitem" i]), [aria-label*="Business" i]:is(a, button, [role="menuitem" i], div[role="menuitem" i]), aside[aria-label="Grok" i], aside[aria-label*="Premium" i], img[src*="twimg.com/emoji" i]) { display: none !important; } ';
  /* ナビゲーションやダイアログ内で不要リンクを包む行・コンテナごと潰す場合 */
  appendStylus += ':is(nav[role="navigation" i], [role="menu" i], [role="dialog" i]):is(div:has(> a[href$="/i/grok" i]), div:has(> a[href$="/communities" i]), div:has(> a[href$="/i/premium_sign_up" i]), div:has(> a[href*="/i/verified-orgs" i]), div:has(> a[href*="business" i]), div:has(> a[href$="/jobs" i]), div:has(> a[href$="/i/jf/creators/studio" i]), div:has(> a[href$="/i/chat" i]), div:has(> a[href$="/i/monetization" i]), div:has(> a[href$="/i/connect_people" i]), div:has(> a[href*="/i/calls" i]), div:has(> a[href*="/compose/articles" i]), div:has(> a[href*="/i/spaces" i]), div:has(> a[href*="/spaces/" i]), div:has(> a[href*="ads.x.com/" i]), div:has(> :is(a, button, div)[role="menuitem" i][aria-label*="スペース" i]), div:has(> :is(a, button, div)[role="menuitem" i][aria-label*="ビジネス" i]), div:has(> :is(a, button, div)[role="menuitem" i][aria-label*="Business" i])) { height: 0 !important; min-height: 0 !important; max-height: 0 !important; overflow: hidden !important; padding-top: 0 !important; padding-bottom: 0 !important; margin-top: 0 !important; margin-bottom: 0 !important; border: none !important; visibility: hidden !important; } ';

  appendStylus += ':is([data-testid="sidebarColumn" i], aside):not(:is(header[role="banner" i], header[role="banner" i] *, nav[role="navigation" i], nav[role="navigation" i] *)):not(:has(:is(form[role="search" i], [role="search" i], input[type="search" i], [data-testid="SearchBox_Search_Input" i]))) { display: none !important; } ';
  /* 右サイドバー内で検索ボックスを含むブロックの「後ろに続く兄弟要素」をすべて非表示 */
  appendStylus += ':is([data-testid="sidebarColumn" i], aside):not(:is(header[role="banner" i], header[role="banner" i] *, nav[role="navigation" i], nav[role="navigation" i] *)) :is(div, section):has(:is(form[role="search" i], [role="search" i], input[type="search" i], [data-testid="SearchBox_Search_Input" i])) ~ :is(div, section, aside, nav, footer) { display: none !important; } ';

  appendStylus += ':is(li[data-key^="tweet-" i], div[data-testid="cellInnerDiv" i]):has([data-testid="socialContext" i]) { height: 0 !important; min-height: 0 !important; max-height: 0 !important; overflow: hidden !important; padding-top: 0 !important; padding-bottom: 0 !important; margin-top: 0 !important; margin-bottom: 0 !important; border: none !important; visibility: hidden !important; } ';

  appendStylus += ':is(li[data-key^="promoted-tweet-" i], li[data-key^="tweetdetailrelatedtweets" i], li[data-key^="connect-module-" i], li[data-key*="who-to-follow" i], div[data-media-upload-dropzone], div[data-slot="xds-dock-window" i]:has(> button[aria-label*="grok" i]), div[class*="@container" i] button[aria-label="このポストを説明する" i], div[data-testid="cellInnerDiv" i]:has([data-testid="UserCell" i] + [data-testid="UserCell" i]), div[data-testid="cellInnerDiv" i]:has(button[data-testid$="-follow" i] + button[data-testid$="-follow" i]), aside:is([aria-label*="おすすめ" i], [aria-label*="Who to follow" i]) { height: 0 !important; min-height: 0 !important; max-height: 0 !important; overflow: hidden !important; padding-top: 0 !important; padding-bottom: 0 !important; margin-top: 0 !important; margin-bottom: 0 !important; border: none !important; visibility: hidden !important; } ';
  /* AI generator end */

  /* tweet hide */
  appendStylus += twColumns + '.removeItem { height: 0px !important; min-height: 0px !important; max-height: 0px !important; overflow: hidden !important; padding-top: 0px !important; padding-bottom: 0px !important; margin-top: 0px !important; margin-bottom: 0px !important; border: none !important; visibility: hidden !important; } ';

  const stylusElem = document.createElement('style');
  stylusElem.id = 'stylusElemPage';
  stylusElem.textContent = appendStylus;
  // ==========================================================

  // eslint-disable-next-line no-unused-vars
  const isNuN = (selector) => {
    if (selector === null || selector === undefined || selector === '') { return true; } else { return false; }
  };
  // eslint-disable-next-line no-unused-vars
  const waitQuerySelector = async (selector, node = document) => {
    let obj = null;
    while (!obj) {
      await new Promise(resolve => setTimeout(resolve, 100));
      obj = node.querySelector(selector);
    }
    return obj;
  };
  // eslint-disable-next-line no-unused-vars
  const waitQuerySelectorCount = async (cnt, selector, node = document) => {
    let obj = null;
    let num = 0;
    while (!obj) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      if (num < cnt) {
        obj = node.querySelector(selector);
        num++;
        if (!obj) { return obj; }
      } else {
        break;
      }
    }
    while (!obj) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      obj = node.querySelector(selector);
    }
    return obj;
  };
  // eslint-disable-next-line no-unused-vars
  const waitQuerySelectorIframe = async (selector1, selector2, node = document) => {
    let obj = null;
    while (!obj) {
      // iframe.contentWindow.document === iframe.contentDocument
      await new Promise(resolve => setTimeout(resolve, 500));
      obj = node.querySelector(selector1).contentDocument.querySelector(selector2);
    }
    return obj;
  };
  // eslint-disable-next-line no-unused-vars
  const deleteParam = (searchUrl, param) => {
    const base = new URL(location.protocol + '//' + location.hostname);
    const url = new URL(searchUrl, base);
    // URLSearchParamsオブジェクトを取得
    const params = url.searchParams;
    params.delete(param);

    return url;
  };
  // eslint-disable-next-line no-unused-vars
  const searchParams = (searchUrl, param) => {
    const base = new URL(location.protocol + '//' + location.hostname);
    const url = new URL(searchUrl, base);
    // console.log('url section', url);
    // URLSearchParamsオブジェクトを取得
    const params = url.searchParams;

    return params.get(param);
  };
  // eslint-disable-next-line no-unused-vars
  const getParam = (name, url) => {
    if (!url) url = window.location.href;
    name = name.replace(/[\\[\]]/g, '\\$&');
    let regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)');
    let results = regex.exec(url);

    if (!results) return null;
    if (!results[2]) return '';
    return decodeURIComponent(results[2].replace(/\+/g, ' '));
  };
  // eslint-disable-next-line no-unused-vars
  const buildURL = (baseUrl, paramsObject) => {
    const url = new URL(baseUrl);
    url.search = new URLSearchParams(paramsObject).toString();
    return url.toString();
  };
  // eslint-disable-next-line no-unused-vars
  const userAgent = () => {
    const userDevice = navigator.userAgent;
    if (userDevice.indexOf('iPhone') > 0 || userDevice.indexOf('iPod') > 0 || userDevice.indexOf('Android') > 0 && userDevice.indexOf('Mobile') > 0) {
      return false;
    } else if (userDevice.indexOf('iPad') > 0 || userDevice.indexOf('Android') > 0) {
      return false;
    } else {
      // pc
      return true;
    }
  };
  // eslint-disable-next-line no-unused-vars
  const stylusNone = (stylus) => {
    if (isNuN(document.querySelector('style#' + stylus))) {
      return true;
    }
    return false;
  };
  // eslint-disable-next-line no-unused-vars
  const appendClassName = (name) => {
    const appendClass = '.' + name;
    return appendClass;
  };
  // eslint-disable-next-line no-unused-vars
  const appendIdName = (name) => {
    const appendId = '#' + name;
    return appendId;
  };

  const scheduleEverMore = () => new Promise((resolve) => {
    // もっと見る さらに表示
    setTimeout(async () => {
      const nodes = document.querySelectorAll('article:not(:has(> [class*="@container/post" i])) button[type="button" i]');

      for (const el of nodes) {
        if (!el) { continue; }
        if (el.textContent == 'さらに表示') { el.click(); }
      }
      resolve();
    }, 300);
  });
  const scheduleAdWords = () => new Promise((resolve) => {
    // 広告
    setTimeout(async () => {
      const regWord = new RegExp(twAdWords, 'gis');
      const nodes = document.querySelectorAll(twColumns);

      for (const el of nodes) {
        if (!el) { continue; }
        if (regWord.test(el.textContent)) { el.classList.add(xitemRem); break; }
      }
      resolve();
    }, 300);
  });
  const scheduleRemWords = () => new Promise((resolve) => {
    // post remove
    setTimeout(async () => {
      const words = isNuN(abc) ? [] : abc.hideword.join('|');
      const regWord = new RegExp(words, 'gis');
      const nodes = document.querySelectorAll(twColumns + ':not(' + appendClassName(xitemDom) + ')');

      for (const el of nodes) {
        if (!el) { continue; }
        el.classList.add(xitemDom);
        if (regWord.test(el.textContent)) { el.classList.add(xitemRem); break; }
      }
      resolve();
    }, 300);
  });
  const twPath = async (e, nodeMain) => {
    await scheduleEverMore();
    await scheduleAdWords();
    await scheduleRemWords();

    // Mutation Observer
    const config = { 'attributes': false, 'childList': true, 'subtree': true };
    twMutationManager = new MutationObserver(async () => {
      await scheduleEverMore();
      await scheduleAdWords();
      await scheduleRemWords();
    });
    twMutationManager.observe(nodeMain, config);
  };
  const changeUrl = () => {
    const observer = new MutationObserver(() => {
      setTimeout(() => { // 遅延
        window.dispatchEvent(new CustomEvent('urlChange', {'detail': { 'href': window.location.href, 'path': window.location.pathname, 'host': window.location.hostname, 'search': window.location.search }})); // イベントを発火
      }, 50);
    });
    const config = { 'subtree': true, 'childList': true, 'attributes': false, 'characterData': false };
    observer.observe(document.body, config);
  };
  // URL検知
  window.addEventListener('urlChange', async (e) => {
    const tab = await waitQuerySelectorCount(10, 'div[role="presentation" i] div[role="tab" i][aria-selected="true" i] span');
    const tabLabel = isNuN(tab) ? 'NuN' : tab.textContent;

    if (oldUrl !== e.detail.path || label !== tabLabel) {
      oldUrl = e.detail.path; // oldUrlを更新
      label = tabLabel;
      console.log('tab : ', label, '、URL : ', oldUrl);
      if (!isNuN(twMutationManager)) { twMutationManager.disconnect(); }

      const nodeMain = await waitQuerySelector(twMain);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      await twPath(e, nodeMain);
    }
  });
  const eventHandler = () => {
    if (stylusNone(stylusElem.id)) { document.body.insertAdjacentElement('afterbegin', stylusElem); }

    changeUrl();
  };

  if (document.readyState !== 'loading') {
    // DOM解析が完了している場合は即実行
    eventHandler();
  } else {
    // DOM生成されたとき
    document.addEventListener('DOMContentLoaded', eventHandler());
  }
})();

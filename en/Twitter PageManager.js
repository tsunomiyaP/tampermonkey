// ==UserScript==
// @name         Twitter PageManager
// @namespace    http://tampermonkey.net/
// @version      6.0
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
  /* eslint-disable no-unused-vars */
  const twMain = 'main[role="main" i]';
  const twColumns = 'div[data-testid="cellInnerDiv" i]';
  const twPost = 'section[aria-labelledby^="accessible-list-" i] > div[aria-label*="会話" i]';
  const xitemDom = 'stayofItem';
  const xitemRem = 'removeItem';
  const remReTweet = 'span[data-testid="socialContext" i]';
  const remAd = 'div[data-testid="tweet" i] div[class="css-g5y9jx r-zl2h9q" i] *[dir="ltr" i] > span';
  const regStatus = '/status/';
  const abc = JSON.parse(window.sessionStorage.getItem('ABC')) || null;
  // 可変数
  let twMutationManager, newest = false;
  let oldUrl = '';
  let label = ''; // 現在のタブ
  // ==========================================================
  // stylus: beforebegin, afterbegin, beforeend, afterend
  let appendStylus = '';
  appendStylus += 'header[role="banner" i], [data-testid="TopNavBar" i], [role="dialog" i], [aria-modal="true" i], [role="menu" i], [role="listbox" i] { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; box-shadow: none !important; text-shadow: none !important; } ';
  appendStylus += '[data-testid="tweet" i], [role="button" i] { transition: none !important; animation: none !important; } ';
  appendStylus += '[data-testid="tweet" i] { overflow-anchor: auto !important; transform: translateZ(0) !important; } ';
  appendStylus += '[data-testid="tweetPhoto" i], [data-testid="tweetPhoto" i] img, [data-testid="videoPlayer" i], [data-testid="card.wrapper" i] { max-height: 80vh !important; } ';

  appendStylus += 'article[data-testid="tweet" i] { content-visibility: auto !important; } ';
  appendStylus += 'div[data-testid="cellInnerDiv" i] .r-1867qdf { border-radius: 0px !important; } ';
  appendStylus += 'form[aria-label="検索" i] > div > div.r-sdzlij { border-bottom-left-radius: 0px !important; border-bottom-right-radius: 0px !important; border-top-left-radius: 0px !important; border-top-right-radius: 0px !important; } ';

  // div[aria-label="ホームタイムライン" i] > div[class="css-g5y9jx r-14lw9ot r-184en5c" i] div[class="css-g5y9jx r-18u37iz r-184en5c" i]
  appendStylus += 'div[aria-label*="タイムライン" i] > div[class="css-g5y9jx r-14lw9ot r-184en5c" i] { display: none !important; transition-duration: 0s !important; animation-duration: 0s !important; } ';
  appendStylus += 'div[data-testid="cellInnerDiv" i] div:has(> div[data-testid="Tweet-User-Avatar" i]) { display: none !important; transition-duration: 0s !important; animation-duration: 0s !important; } ';

  appendStylus += 'img[src*="twimg.com/emoji" i] { display: none !important; } ';
  appendStylus += 'div[data-testid="cellInnerDiv" i]:has(article div[data-testid="User-Name" i] + div svg + div button[data-testid="caret" i]), div[data-testid="cellInnerDiv" i]:has(article a[href*="twclid=" i]) { display: none !important; } ';
  appendStylus += 'a[href*="/grok.com/" i], div[data-testid="GrokDrawer" i], button[aria-label*="Grok" i], aside[aria-label="Grok" i], aside[aria-label*="Premium" i], button[aria-label="プロフィールの要約" i], button[aria-label="チャット" i] { display: none !important; } ';
  // menu item status 最新
  appendStylus += 'div[role="group" i] div[role="menu" i]:has(div[data-testid="Dropdown" i] > div > div[class="css-146c3p1 r-bcqeeo r-1ttztb7 r-qvutc0 r-1tl8opc r-a023e6 r-rjixqe r-16dba41" i]) { display: none !important; } ';
  appendStylus += 'div[role="menu" i] div[role="group" i]:has(div[data-testid="sheetDialog" i]) { display: none !important; } ';
  // ext area stylus
  appendStylus += 'div[aria-label="トレンド" i] > div > div:not(:has(form[aria-label="検索" i])) { display: none !important; } ';
  const morelinks = [
    'div[data-testid="TopNavBar" i] a[href="/i/premium_sign_up" i]',
    'nav[role="navigation" i] > a[href$="/i/grok" i]',
    'div[role="dialog" i] div:has(> a[href$="/i/grok" i])',
    'nav[role="navigation" i] > a[href$="/communities" i]',
    'div[role="dialog" i] div:has(> a[href$="/communities" i])',
    'nav[role="navigation" i] > a[href$="/i/premium_sign_up" i]',
    'div[role="dialog" i] div:has(> a[href$="/i/premium_sign_up" i])',
    'nav[role="navigation" i] > a[href$="/i/verified-orgs-signup" i]',
    'div[role="dialog" i] div:has(> a[href$="/i/verified-orgs-signup" i])',
    'nav[role="navigation" i] > a[href$="/jobs" i]',
    'div[role="dialog" i] div:has(> a[href$="/jobs" i])',
    'nav[role="navigation" i] > a[href$="/i/jf/creators/studio" i]',
    'div[role="dialog" i] div:has(> a[href$="/i/jf/creators/studio" i])',
    'nav[role="navigation" i] > a[href$="/i/chat" i]',
    'div[role="dialog" i] div:has(> a[href$="/i/chat" i])',
    'nav[role="navigation" i] > a[href$="/i/monetization" i]',
    'div[role="dialog" i] div:has(> a[href$="/i/monetization" i])',
    'nav[role="navigation" i] > a[href$="/i/connect_people" i]',
    'div[role="dialog" i] div:has(> a[href$="/i/connect_people" i])',
    'nav[role="navigation" i] > a[href*="/i/calls" i]',
    'div[role="dialog" i] div:has(> a[href*="/i/calls" i])',
    'nav[role="navigation" i] > a[href*="/compose/articles" i]',
    'div[role="dialog" i] div:has(> a[href*="/compose/articles" i])',

    'div[role="menu" i] div[data-testid="Dropdown" i] a[href$="/i/premium_sign_up" i]',
    'div[role="dialog" i] div:has(> a[href$="/i/premium_sign_up" i])',
    'div[role="menu" i] div[data-testid="Dropdown" i] a[href$="/i/verified-orgs-signup" i]',
    'div[role="dialog" i] div:has(> a[href$="/i/verified-orgs-signup" i])',
    'div[role="menu" i] div[data-testid="Dropdown" i] a[href$="/i/jf/creators/studio" i]',
    'div[role="dialog" i] div:has(> a[href$="/i/jf/creators/studio" i])',
    'div[role="menu" i] div[data-testid="Dropdown" i] a[href*="ads.x.com/" i]',
    'div[role="dialog" i] div:has(> a[href*="ads.x.com/" i])'
  ].join(',');
  appendStylus += morelinks + ' { display: none !important; } ';
  appendStylus += 'header[role="banner" i] div:has(> div > button[aria-label="アカウントメニュー" i]) { display: none !important; } ';
  // おすすめ
  appendStylus += 'div:is([aria-label^="タイムライン: " i]:not(:is([aria-label*="通知" i], [aria-label*="フォロー" i], [aria-label*="フォロワー" i], [aria-label*="ミュート" i], [aria-label*="ブロック" i], [aria-label*="リスト" i])), [aria-label$="さんのポスト" i]) > div > div[data-testid="cellInnerDiv" i]:not(:has(:is(article[data-testid="tweet" i], div[data-testid="trend" i], li[role="listitem" i]))) { display : none !important; } ';
  // トレンドタブ：話題を検索 pc
  appendStylus += 'div[aria-label="ホームタイムライン" i] > div:has(div[role="presentation" i] > a[href$="/for_you" i][aria-selected="true" i]) ~ div:has(div[aria-label="タイムライン: 話題を検索" i]) { display: none !important; } ';
  // トレンドタブ：話題を検索 mobile
  appendStylus += 'div#react-root > div > div > div#layers:has(div[role="presentation" i] > a[href$="/for_you" i][aria-selected="true" i]) ~ div[dir="ltr" i]:has(div[aria-label="タイムライン: 話題を検索" i]) { display: none !important; } ';
  appendStylus += 'div[aria-label="ホームタイムライン" i] > div div[role="presentation" i] > a[href$="/news" i] { display: none !important; } ';
  appendStylus += 'div[aria-label="ホームタイムライン" i] > div div[role="presentation" i] > a[href$="/sports" i] { display: none !important; } ';
  appendStylus += 'div[aria-label="ホームタイムライン" i] > div div[role="presentation" i] > a[href$="/entertainment" i] { display: none !important; } ';
  // navigation:
  appendStylus += 'nav[role="navigation" i] > a[href$="/i/grok" i], div[role="dialog" i] div:has(> a[href$="/i/grok" i]), nav[role="navigation" i] > a[href$="/communities" i], div[role="dialog" i] div:has(> a[href$="/communities" i]), nav[role="navigation" i] > a[href$="/i/premium_sign_up" i], div[role="dialog" i] div:has(> a[href$="/i/premium_sign_up" i]), nav[role="navigation" i] > a[href$="/i/verified-orgs-signup" i], div[role="dialog" i] div:has(> a[href$="/i/verified-orgs-signup" i]), nav[role="navigation" i] > a[href$="/jobs" i], div[role="dialog" i] div:has(> a[href$="/jobs" i]), nav[role="navigation" i] > a[href$="/i/jf/creators/studio" i], div[role="dialog" i] div:has(> a[href$="/i/jf/creators/studio" i]), nav[role="navigation" i] > a[href$="/i/chat" i], div[role="dialog" i] div:has(> a[href$="/i/chat" i]), nav[role="navigation" i] > a[href$="/i/monetization" i], div[role="dialog" i] div:has(> a[href$="/i/monetization" i]), nav[role="navigation" i] > a[href$="/i/connect_people" i], div[role="dialog" i] div:has(> a[href$="/i/connect_people" i]), div[role="menu" i] div[data-testid="Dropdown" i] a[href$="/i/premium_sign_up" i], div[role="dialog" i] div:has(> a[href$="/i/premium_sign_up" i]), div[role="menu" i] div[data-testid="Dropdown" i] a[href$="/i/verified-orgs-signup" i], div[role="dialog" i] div:has(> a[href$="/i/verified-orgs-signup" i]), div[role="menu" i] div[data-testid="Dropdown" i] a[href$="/i/jf/creators/studio" i], div[role="dialog" i] div:has(> a[href$="/i/jf/creators/studio" i]), div[role="menu" i] div[data-testid="Dropdown" i] a[href*="ads.x.com/" i], div[role="dialog" i] div:has(> a[href*="ads.x.com/" i]) { display: none !important; }';
  // tweet hide
  appendStylus += 'div[data-testid="cellInnerDiv" i].removeItem { height: 0px !important; min-height: 0px !important; max-height: 0px !important; overflow: hidden !important; padding-top: 0px !important; padding-bottom: 0px !important; margin-top: 0px !important; margin-bottom: 0px !important; border: none !important; visibility: hidden !important; } ';
  appendStylus += 'div[data-testid="cellInnerDiv" i]:has(span[data-testid="socialContext" i]) { display: none !important; } ';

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

  const removeElements = async (e) => {
    let timelineItems = null;
    if (new RegExp(regStatus, 'gis').test(e.detail.path)) {
      timelineItems = document.querySelectorAll(twColumns + ':not(.stayofItem)');
    } else {
      timelineItems = document.querySelectorAll(twColumns + ':not(.stayofItem)');
    }
    console.log('tweet item length > ', timelineItems.length);

    for await (const tweet of timelineItems) {
      tweet.classList.add(xitemDom);
      // もっと見るクリック
      // isNuN(tweet.querySelector('button[data-testid="tweet-text-show-more-link" i]')) ? '' : tweet.querySelector('button[data-testid="tweet-text-show-more-link" i]').click();

      if (!tweet.classList.contains(xitemRem)) {
        const words = isNuN(abc) ? [] : abc.hideword;
        // 非表示対象文字列
        for (const word of words) {
          const regWord = new RegExp(word, 'gis');
          if (regWord.test(tweet.textContent)) {
            console.log([word, tweet.textContent]);
            // tweet.style.setProperty('display', 'none', 'important');
            tweet.classList.add(xitemRem);
            break;
          }
        }
      }
    }
  };
  const twPath = async (e, nodeMain) => {
    await new Promise(resolve => setTimeout(resolve, waitTime));

    // 現在のタブの状態変化が「最新」ではないことを格納
    newest = false;
    await removeElements(e);

    // Mutation Observer
    const config = { 'attributes': false, 'childList': true, 'subtree': true };
    twMutationManager = new MutationObserver(async () => {
      await removeElements(e);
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

// ==UserScript==
// @name         Youtube WatchMode
// @namespace    http://tampermonkey.net/
// @version      2.0
// @description  try to take over the world!
// @author       You
// @match        https://*.youtube.com/*
// @exclude      https://music.youtube.com/*
// @exclude      https://studio.youtube.com/*
// @grant        none
// @license      GNU GPLv3
// @icon         https://www.google.com/s2/favicons?domain=youtube.com
// @run-at       document-body
// @noframes
// ==/UserScript==

(function() {
  'use strict';

  // ==========================================================
  // 変数宣言
  const waitTime = 1000;
  // true: 再生画面 チャット 非表示
  const isChatMode = true;
  // true: 再生画面 動画要素 非表示
  const isMovieMode = false;
  // true: 再生画面 翻訳、次の動画再生 無効
  const isProgress = true;
  // true: 再生画面 一定音量 無効
  const isSTVol = true;
  // true: 再生画面 画質自動変更
  const isQuality = true;

  const settingBtn = [
    'button.ytp-settings-button[aria-label="設定" i]',
    'player-top-controls button.player-settings-icon[aria-label="再生設定" i]'
  ].join(',');
  const drcBtn = [
    'div.ytp-drc-menu-item[aria-label="一定音量" i][role="menuitemcheckbox" i]',
    'player-settings-menu > stable-volume-toggle div.ytListItemViewModelTrailing > switch-button-view-model > button[aria-label="一定音量" i]'
  ].join(',');
  const closeBtn = [
    'ytd-app',
    'ytm-app > bottom-sheet-container[role="dialog" i] > ytw-scrim'
  ].join(',');

  const manager = 'ytd-app, ytm-app[id="app" i]';
  const player = 'div#movie_player.html5-video-player';
  // youtube  画質 [0 : 144, 1 : 240, 2 : 360, 3 : 480, 4 : 720, 5 : 1080, 6 : auto]
  const qualitys = ['tiny', 'small', 'medium', 'large', 'hd720', 'hd1080', 'auto'];
  const regWatch = '^/watch|^/live';
  let oldUrl = '', ytMobPlayer = '';
  let settingController = null;
  // ==========================================================
  // 静的style適用エリア
  // stylus: beforebegin, afterbegin, beforeend, afterend
  let appendStylusProgress = '';
  appendStylusProgress += 'div.ytp-gradient-bottom { background-image: none !important; } ';
  appendStylusProgress += 'div.html5-video-player { background-color: #000; } ';
  appendStylusProgress += 'div.annotation.annotation-type-custom.iv-branding { display: none; } ';
  appendStylusProgress += 'button.ytp-suggested-action-badge-content-forward { display: none; } ';
  // 常時表示
  // appendStylusProgress += 'ytd-watch-flexy[full-bleed-player][is-vertical-video_] div#full-bleed-container { z-index: 999; } ytd-watch-flexy[full-bleed-player][is-vertical-video_] div#columns { z-index: 998; } ytd-watch-flexy[full-bleed-player][is-vertical-video_] div#columns.ytd-watch-flexy { padding-top: 55px !important; } ytd-watch-flexy[full-bleed-player][is-vertical-video_] ytd-player#ytd-player { height: calc(100% + 55px) !important; } ytd-watch-flexy[full-bleed-player][is-vertical-video_] div#container div.html5-video-container > video { top: 0 !important; } ytd-watch-flexy[full-bleed-player][is-vertical-video_] div#movie_player.ended-mode:has(video) video { display: none !important; } ';
  // appendStylusProgress += 'ytd-watch-flexy[full-bleed-player]:not([is-vertical-video_]) div#full-bleed-container { z-index: 999; } ytd-watch-flexy[full-bleed-player]:not([is-vertical-video_]) div#columns { z-index: 998; } ytd-watch-flexy[full-bleed-player]:not([is-vertical-video_]) div#columns.ytd-watch-flexy { padding-top: 55px !important; } ytd-watch-flexy[full-bleed-player]:not([is-vertical-video_]) ytd-player#ytd-player { height: calc(100% + 55px) !important; } ytd-watch-flexy[full-bleed-player]:not([is-vertical-video_]) div#container div.html5-video-container > video { top: 0 !important; } ytd-watch-flexy[full-bleed-player]:not([is-vertical-video_]) div#movie_player.ended-mode:has(video) video { display: none !important; } ';
  // appendStylusProgress += 'ytd-watch-flexy:not([full-bleed-player]) div#columns div#player { z-index: 999; } ytd-watch-flexy:not([full-bleed-player]) div#columns div#below { z-index: 998; } ytd-watch-flexy:not([full-bleed-player]) div#columns div#primary-inner > div#below { padding-top: 55px !important; } ytd-watch-flexy:not([full-bleed-player]) div#columns ytd-player#ytd-player { height: calc(100% + 55px) !important; } ytd-watch-flexy:not([full-bleed-player]) div#columns div.html5-video-container > video { top: 0 !important; } ytd-watch-flexy:not([full-bleed-player]) div#movie_player.ended-mode:has(video) video { display: none !important; } ';
  appendStylusProgress += 'ytd-watch-flexy div#full-bleed-container, ytd-watch-flexy div#player { z-index: 995 !important; /** 2147483647 */ } ';
  appendStylusProgress += 'div.ytp-chrome-bottom { position: fixed !important; inset: auto 0 0 !important; margin: auto !important; opacity: 1 !important; background: #000 !important; } ';
  // 既定スライドバーを所定の位置に移動
  appendStylusProgress += 'div.ytp-chrome-bottom div.ytp-progress-bar-container { position: absolute !important; top: 5px !important; height: 20px !important; z-index: 998 !important; } ';
  // 作成スライドバーを所定のサイズに変更
  appendStylusProgress += 'div.ytp-chrome-bottom div.ytp-progress-bar-container-painting { position: absolute !important; top: 5px !important; height: 10px !important; z-index: 997 !important; background-color: #FF1600 !important; } ';
  appendStylusProgress += 'div.ytp-chrome-bottom div.ytp-chrome-controls { z-index: 996 !important; } ';
  // .ytp-scrubber-container
  appendStylusProgress += 'div.ytp-chrome-bottom .ytp-progress-bar[role="slider"] > * { display: none !important; } ';
  appendStylusProgress += 'div.ytp-gradient-bottom { display: none !important; } ';
  appendStylusProgress += 'div.ytp-heat-map-container { display: none !important; } ';

  let appendStylusDom = '';
  appendStylusDom += '.remove_item, .own_ch_NuN { display: none !important; } ';

  const morelinks = [
    // ヘッダー
    'div[id="masthead-ad" i]:has(ytd-ad-slot-renderer)',
    ':is(yt-tab-shape[tab-title="ホーム" i][role="tab" i], yt-tab-shape[tab-title="ショート" i][role="tab" i], div.tabGroupShapeSlider)',
    ':is([page-subtype="home" i], [page-subtype="subscriptions" i], [page-subtype="channels" i]) :is(ytd-rich-grid-renderer, ytd-item-section-renderer) :is(:is(ytd-rich-item-renderer, ytd-rich-section-renderer):has(:is(ytd-ad-slot-renderer, ytd-chips-shelf-with-video-shelf-renderer, a[href*="/shorts/" i], a[href*="&start_radio=" i], a[href*="&list=" i], ytd-rich-shelf-renderer)), ytd-statement-banner-renderer, ytd-channel-video-player-renderer, ytd-channel-featured-content-renderer)',
    // 動画
    'ytd-watch-flexy :is(div[id="panels" i], div[id="related" i], div[id="contents" i], div[id="items" i]) > :is(ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-ads" i], div[id="player-ads" i], ytd-ad-slot-renderer, ytd-compact-video-renderer, yt-lockup-view-model:has(a[href*="/shorts/" i]), yt-lockup-view-model:has(a[href*="&start_radio=" i]), yt-lockup-view-model:has(a[href*="&list=" i]))',
    'ytd-watch-flexy :is(div#full-bleed-container:not(:has(div#player-container)), div[class="html5-endscreen ytp-player-content videowall-endscreen" i], div[class*="ytp-ce-element" i], div[class="ytp-endscreen-content" i], div.ytp-fullscreen-grid)',
    /* 検索 */
    'ytd-search :is(ytd-ad-slot-renderer, ytd-channel-renderer, grid-shelf-view-model, ytd-video-renderer:has([title*="#shorts" i]), ytd-shelf-renderer, ytd-video-renderer:has(a[href*="/shorts/" i]), ytd-video-renderer:has(a[href*="&start_radio=" i]), ytd-video-renderer:has(a[href*="&list=" i]), ytd-horizontal-card-list-renderer)',
    /* チャンネル */
    '[page-subtype="channels" i] :is(ytd-item-section-renderer:has(ytd-channel-video-player-renderer), ytd-item-section-renderer:has(ytd-channel-featured-content-renderer), ytd-item-section-renderer:has([title*="#shorts" i]), ytd-item-section-renderer:has(a[href*="/shorts/" i]), ytd-item-section-renderer:has(a[href*="&start_radio=" i]))',
    'ytd-guide-section-renderer > div#items.ytd-guide-section-renderer > ytd-guide-entry-renderer > a#endpoint[title="ショート" i]',
    'ytd-mini-guide-renderer > div#items.ytd-mini-guide-renderer > ytd-mini-guide-entry-renderer > a#endpoint[title="ショート" i]',
    /* サイドバー */
    'ytd-guide-renderer > div#sections > ytd-guide-section-renderer > div#items > ytd-guide-entry-renderer > a[title="ショート" i]',
    'ytd-guide-renderer > div#sections > ytd-guide-section-renderer:nth-child(n+3)',
    'ytd-guide-renderer > div#footer',
    'div[class="tab-content" i]:is([tab-title="ホーム" i], [tab-title="動画" i], [tab-title="ライブ" i], [tab-identifier="FEsubscriptions" i]) :is(:is(ytm-rich-section-renderer, ytm-item-section-renderer, ytm-rich-item-renderer):has(:is(a[href*="/shorts/" i], a[href*="&start_radio=" i], a[href*="&list=" i], ytm-channel-featured-video-renderer, ad-slot-renderer, ytm-radio-renderer, ytm-badge-supported-renderer)), ytm-statement-banner-renderer, ytm-rich-section-renderer)',
    'ytm-watch :is(ytm-compact-playlist-renderer, ytm-compact-radio-renderer, ytm-item-section-renderer ytm-video-with-context-renderer:has(a[href*="/shorts/" i]), ytm-item-section-renderer ytm-video-with-context-renderer:has(a[href*="&start_radio=" i]), ytm-item-section-renderer ytm-video-with-context-renderer:has(a[href*="&list=" i]), ytm-video-with-context-renderer:has(ytm-badge-supported-renderer), div.ytVideoMetadataCarouselViewModelCarouselContainer:has(yt-carousel-item-view-model[aria-label="コメント" i])), ytm-custom-control div#player-control-overlay div.player-controls-background-container',
    'ytm-search :is(ytm-universal-watch-card-renderer, ytm-horizontal-card-list-renderer, ytm-reel-shelf-renderer:has(a[href*="/shorts/" i]), ytm-video-with-context-renderer:has(a[href*="/shorts/" i]), ytm-video-with-context-renderer:has(a[href*="&start_radio=" i]), ytm-video-with-context-renderer:has(a[href*="&list=" i]), ytm-video-with-context-renderer:has(ytm-badge-supported-renderer), ytm-video-with-context-renderer:has([aria-label*="#shorts" i]), ytm-compact-channel-renderer, ytm-compact-playlist-renderer, ytm-compact-radio-renderer, grid-shelf-view-model)',
    'ytm-pivot-bar-item-renderer:has(div.pivot-bar-item-tab.pivot-shorts)',
    'header.mobile-topbar-header div.mobile-topbar-header-sign-in-button',
    'button-view-model:has(button[aria-label="報告" i])',
  ].join(',');

  const itemremover = [
    // [ショート]動画 削除
    ':has(a[href*="/shorts" i])',
    // [Mix & playlist] [他(headline)]動画 削除
    ':has(a[href*="&list=" i], #rich-shelf-header-container, .rich-shelf-header, chips-shelf-with-video-shelf-renderer, ytd-brand-video-singleton-renderer, ytd-brand-video-shelf-renderer)',
  ].join(',');
  const moredoms = [
    // pc
    '[page-subtype="home" i] div#primary > ytd-rich-grid-renderer > div#contents > *:is(' + itemremover + ')',
    '[page-subtype="subscriptions" i] div#primary > ytd-rich-grid-renderer > div#contents > *:is(' + itemremover + ')',
    'ytd-watch-flexy div#related div#items > *:is(' + itemremover + ')',
    '[page-subtype="channels" i] div#primary > ytd-rich-grid-renderer > div#contents > *:is(' + itemremover + ')',
    'ytd-search div#primary > ytd-section-list-renderer > div#contents:is(:not(:has(ytd-item-section-renderer > div#contents)), :has(ytd-item-section-renderer > div#contents) ytd-item-section-renderer > div#contents) > *:is(' + itemremover + ')',

    // mobile
    'div.tab-content[tab-identifier="FEwhat_to_watch" i] div.rich-grid-renderer-contents > *:is(' + itemremover + ')',
    'div.tab-content[tab-identifier="FEsubscriptions" i] > ytm-tab-renderer > * > :is(lazy-list, div.rich-grid-renderer-contents) > *:is(' + itemremover + ')',
    'div.related-items-container > ytm-item-section-renderer > lazy-list > *:is(' + itemremover + ')',
    'ytm-browse ytm-tab-renderer > ytm-rich-grid-renderer > div.rich-grid-renderer-contents > *:is(' + itemremover + ')',
    'ytm-search > ytm-section-list-renderer > lazy-list:is(:not(:has(ytm-item-section-renderer > lazy-list)), :has(ytm-item-section-renderer > lazy-list) ytm-item-section-renderer > lazy-list) > *:is(' + itemremover + ')',
  ].join(',');
  appendStylusDom += morelinks + ' { display: none !important; } ';
  appendStylusDom += moredoms + ' { display: none !important; } ';

  // 動画要素非表示
  if (isMovieMode) {
    // pc
    appendStylusDom += 'div#secondary { visibility: hidden !important; }';
    // appendStylusDom += 'div#related.ytd-watch-flexy { display: none !important; } ';
  }

  const stylusElemProgress = document.createElement('style');
  stylusElemProgress.id = 'stylusElemProgress';
  stylusElemProgress.textContent = appendStylusProgress;

  const stylusElemDom = document.createElement('style');
  stylusElemDom.id = 'stylusElemDom';
  stylusElemDom.textContent = appendStylusDom;

  const stylusElemSettings = document.createElement('style');
  stylusElemSettings.id = 'stylusElemSettings';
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
    console.log('url section', url);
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

  // 小数点以下切り捨て
  const mathFloor = (floor) => {
    return floor | 0;
  };
  const videoTime = (ytPlayer) => {
    // const MS = 1;
    // const SECOND = 1000 * MS;
    // const MINUTE = 60 * SECOND;
    // const HOUR = 60 * MINUTE;
    // const DAY = 24 * HOUR;
    // const WEEK = 7 * DAY;
    // const MONTH = 30 * DAY;
    // const YEAR = 365 * DAY;

    const seconds = String(mathFloor(ytPlayer.currentTime % 60));
    const minutes = String(mathFloor((ytPlayer.currentTime % 3600) / 60));
    const hours = String(mathFloor(ytPlayer.currentTime / 3600));
    if (ytPlayer.currentTime / 60 > 60) {
      return hours + ':' + minutes.padStart(2, 0) + ':' + seconds.padStart(2, 0);
    } else {
      return minutes + ':' + seconds.padStart(2, 0);
    }
  };
  const isProgressBar = async () => {
    // update its width on video progress
    // the surrounding MutationObserver is needed for when navigating from youtube.com to a video instead of opening it in a new tab
    // could also try https://www.tampermonkey.net/documentation.php?locale=en#api:window.onurlchange

    const ytVideo = await waitQuerySelector('#movie_player video');
    const ytPlayer = await waitQuerySelector('#ytd-player');
    const ytChrome = await waitQuerySelector('.ytp-chrome-bottom');
    await waitQuerySelector('span.ytp-clip-watch-full-video-button');
    // style progress bar
    const bar = document.createElement('div');
    bar.className = 'ytp-progress-bar-container-painting';

    let isLive = document.querySelector('span.ytp-clip-watch-full-video-button').textContent.indexOf('ライブ') != -1 ? true : false;
    ytChrome.insertAdjacentElement('afterbegin', bar);

    ytVideo.addEventListener('timeupdate', async () => {
      // youtube live か判定
      isLive = document.querySelector('span.ytp-clip-watch-full-video-button').textContent.indexOf('ライブ') != -1 ? true : false;
      if (isLive) { bar.style.width = '0'; return false; }

      await waitQuerySelector('.ytp-time-current');
      // Math.round to smooth progress movement a bit; could also round to percentage for fewer/coarser visual updates
      const math = mathFloor(ytVideo.currentTime) / ytVideo.duration * 100 + '%';
      bar.style.width = math;
      const currentTime = ytPlayer.querySelector('.ytp-time-current');
      if (!currentTime) return false;
      currentTime.innerText = videoTime(ytVideo);
    });
  };
  const ytProgressArea = async () => {
    await new Promise(resolve => setTimeout(resolve, waitTime));
    await isProgressBar();

    if (!isNuN(ytMobPlayer)) { ytMobPlayer.disconnect(); }

    const columns = await waitQuerySelector('div#columns.ytd-watch-flexy');
    // console.log('> chat columns', columns);
    const primary = await waitQuerySelector('div#primary.ytd-watch-flexy');
    // console.log('> chat primary', primary);
    const ytVid = await waitQuerySelector(player + ' video');
    // console.log('> chat video', ytVid);
    primary.style.width = '';
    if (isMovieMode) { columns.style.display = 'grid'; }
    // 動画要素位置設定
    const num = parseInt(ytVid.style.width) + parseInt(ytVid.style.left) * 2;
    primary.style.width = num + 'px';

    if (num + 'px' !== primary.style.width) { console.log('> yt retry...'); return await isProgressBar(); }

    const config = { 'attributes': true, 'childList': false, 'subtree': false };
    ytMobPlayer = new MutationObserver(async () => {
      const columns = await waitQuerySelector('div#columns.ytd-watch-flexy');
      const primary = await waitQuerySelector('div#primary.ytd-watch-flexy');
      const ytVid = await waitQuerySelector(player + ' video');
      if (isMovieMode) { columns.style.display = 'grid'; }
      // 動画要素サイズ変更時、再生バー位置サイズ変更
      const num = parseInt(ytVid.style.width) + parseInt(ytVid.style.left) * 2;
      primary.style.width = num + 'px';
      // console.log('> yt reload... resize... ytMobPlayer');
    });
    ytMobPlayer.observe(document.querySelector(player), config);
  };
  const ytChatArea = async (flag) => {
    if (flag) {
      const chat = await waitQuerySelector('div#chat-container');
      if (!isNuN(chat)) { chat.remove(); }
    }
  };
  const ytNavBtn = async (flag) => {
    if (flag) {
      const cssControls = 'div[class="ytp-right-controls" i]';
      const cssToggleNav = 'button.ytp-autonav-toggle';
      const cssToggleNavCheck = 'div.ytp-autonav-toggle-button';

      const toggleNavBtn = await waitQuerySelector(cssControls + ' ' + cssToggleNav);
      const toggleNavCheck = await waitQuerySelector(cssControls + ' ' + cssToggleNav + ' ' + cssToggleNavCheck);
      console.log('> yt auto nav clicker...');
      if (toggleNavCheck.getAttribute('aria-checked') === 'true') { toggleNavBtn.click(); return ytNavBtn(); } else { return false; }
    }
  };
  const ytSubBtn = async (flag) => {
    if (flag) {
      const cssControls = 'div[class="ytp-right-controls" i]';
      const cssToggleSubBtn = 'button.ytp-subtitles-button';

      const toggleSubBtn = await waitQuerySelector(cssControls + ' ' + cssToggleSubBtn);
      console.log('> yt subtitle clicker...');
      if (toggleSubBtn.getAttribute('aria-pressed') === 'true') { toggleSubBtn.click(); return ytSubBtn(); } else { return false; }
    }
  };
  const ytStableVolume = async (ytPlayer, flag) => {
    if (flag) {
      stylusElemSettings.textContent += 'div.ytp-popup.ytp-settings-menu { display: none !important; } '; // pc
      stylusElemSettings.textContent += 'ytm-app[id="app" i] > :is(bottom-sheet-container[aria-modal="true" i]) { display: none !important; } '; // mobile

      console.log('> yt DRC Audio is already waiting...', settingController);
      if (!isNuN(settingController)) {
        settingController.click();
      }
      await new Promise(resolve => setTimeout(resolve, 1000));

      const drcMenuItem = document.querySelector(drcBtn);
      if (!isNuN(drcMenuItem)) {
        if (drcMenuItem.getAttribute('aria-checked') === 'true') {
          drcMenuItem.click();
          console.log('> yt DRC Audio : Disabled...');
        } else {
          console.log('> yt DRC Audio is already Disabled');
        }
      } else {
        console.log('> yt DRC Audio is nothing...');
      }
      // history.replaceState(null, '', window.location.pathname + window.location.search);
      if (!isNuN(document.querySelector(closeBtn))) { document.querySelector(closeBtn).click(); }
    }
  };
  const ytQualityFix = async (ytPlayer, flag, level) => {
    // ytPlayer.pauseVideo();
    // ytPlayer.mute();
    // ytPlayer.unMute();
    // ytPlayer.playVideo();
    // 自動再生
    if (flag) {
      let wit = qualitys[level];
      let low = qualitys[0];
      // if (ytPlayer.getPlaybackQuality() === 'unknown') { return await ytQualityFix(flag, level); }
      // low quality set initialize
      ytPlayer.setPlaybackQualityRange(low);
      ytPlayer.setPlaybackQuality(low);
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('low quality set initialize...', ytPlayer.getPlaybackQuality());

      // ライブ配信か否か pc, mobile
      const stats = ytPlayer.getVideoStats() || {};
      if (stats.live === 'live' || stats.live === 'dvr' || stats.live === 'lp') {
        // 最低画質
        console.log('> yt can Live ... Live stream : ', low);
        wit = low;
      } else {
        if (ytPlayer.getAvailableQualityLevels()) { // PC版
          console.log(wit, ytPlayer.getAvailableQualityLevels());
          if (!ytPlayer.getAvailableQualityLevels().includes(wit)) {
            console.log('> yt quality FIX ... is not quality ... : ', ytPlayer.getPlaybackQuality());
            if (0 < level) { // YT画質[最低値: tiny]
              return await ytQualityFix(ytPlayer, flag, parseInt(level, 10) - 1); // 10進数変換;
            }
          }
        }
      }
      // 画質設定
      ytPlayer.setPlaybackQualityRange(wit);
      ytPlayer.setPlaybackQuality(wit);
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('now quality set power on...', ytPlayer.getPlaybackQuality());
    }
  };
  const waitPlayerState = async (ytPlayer) => {
    // video tag : video.getPlayerState()
    // -1 YT.PlayerState.UNSTARTED未開始（動画が読み込まれていない状態）
    // 0  YT.PlayerState.ENDED終了（最後まで再生し終わった）
    // 1  YT.PlayerState.PLAYING再生中
    // 2  YT.PlayerState.PAUSED一時停止中
    // 3  YT.PlayerState.BUFFERINGバッファリング中（読み込み中）
    // 5  YT.PlayerState.CUED頭出し済み（方法1・2で解説した、停止状態での読込完了）

    // 1. 最初はミュート＆音量0でブラウザの自動再生制限を回避
    ytPlayer.unMute();
    ytPlayer.setVolume(0);

    // 2. 動画の再生を開始
    if (ytPlayer.getPlayerState() !== 1) {
      ytPlayer.playVideo();
    }

    // 3. 再生(-1, 3)以外の間は待機
    await new Promise(resolve => setTimeout(resolve, 500));
    while (ytPlayer.getPlayerState() === -1 || ytPlayer.getPlayerState() === 3) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // 4. 再生中(1)または一時停止(2)になったら、要素（設定ボタン）の出現を待つループに入る
    // ※何度も再生・停止を繰り返さず、一度再生状態にしてボタンの描画を促す
    let attempts = 0;
    const maxAttempts = 100; // 最大10秒程度待つ

    while (attempts < maxAttempts) {
      // DOMから設定ボタンを取得してみる
      settingController = document.querySelector(settingBtn);
      if (!isNuN(settingController)) {
        console.log('設定ボタンが見つかりました！', settingController);
        break; // 見つかったらループを抜ける
      }
      attempts++;
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // pause video
    ytPlayer.pauseVideo();

    /*
    // 読み込み位置を強制的に「はじめに(0)」戻す
    const stats = ytPlayer.getVideoStats() || {};
    if (stats.live === 'live' || stats.live === 'dvr' || stats.live === 'lp') {
      console.log('LIVE Stream のため巻き戻しは行わない');
    } else {
      ytPlayer.seekTo(0, true);
    }
    **/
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
    if (oldUrl !== e.detail.path + e.detail.search) {
      oldUrl = e.detail.path + e.detail.search; // oldUrlを更新

      // 設定ポップアップ初期非表示
      if (isChatMode) { stylusElemSettings.textContent = 'div#chat-container { display: none !important; } '; } else { stylusElemSettings.textContent = ''; }
      if (new RegExp(regWatch, 'gis').test(e.detail.path)) {
        // 初期処理
        await waitQuerySelector(manager);
        const ytPlayer = await waitQuerySelector(player);

        console.log('動画の再生が開始されました');
        // 分岐コード: -1 未開始: まだ読み込まれていません
        // 分岐コード: 0 再生終了: 動画が最後まで流れました
        // 分岐コード: 1 再生中: 動画が動いています
        // 分岐コード: 2 一時停止中: ユーザーが動画を止めました
        // 分岐コード: 3 バッファリング中: 読み込みを待っています
        // 分岐コード: 5 再生準備完了: 動画の準備ができています
        // ytPlayer.getPlayerState();
        await waitPlayerState(ytPlayer);

        if ('www.youtube.com' === e.detail.host) {
          // pc
          console.log('> yt chat area ... remover');
          ytChatArea(isChatMode);
          console.log('> yt auto nav next movies setting...');
          ytNavBtn(isProgress);
          console.log('> yt auto subtitle setting...');
          ytSubBtn(isProgress);
          console.log('> yt progress bar initialize...');
          ytProgressArea();
          console.log('> yt watch quality ... changing');
          await ytQualityFix(ytPlayer, isQuality, 4);
          console.log('> yt stable volume 一定音量 setting...');
          await ytStableVolume(ytPlayer, isSTVol);
        } else if ('m.youtube.com' === e.detail.host) {
          console.log('> yt watch quality ... changing');
          await ytQualityFix(ytPlayer, isQuality, 4);
          console.log('> yt stable volume 一定音量 setting...');
          await ytStableVolume(ytPlayer, isSTVol);
        }

        // seek to mute lock, video
        ytPlayer.mute();

        await new Promise(resolve => setTimeout(resolve, 500));
        while (ytPlayer.getPlayerState() === -1 || ytPlayer.getPlayerState() === 3) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        console.log('動画の準備（頭出し）が完了しました！現在の状態 : ', ytPlayer.getPlayerState());

        // video play
        ytPlayer.playVideo();

        // video mute unlock
        ytPlayer.unMute();
        ytPlayer.setVolume(100);
      }
      // style 無効化
      await new Promise(resolve => setTimeout(resolve, 500));
      if (isChatMode) { stylusElemSettings.textContent = 'div#chat-container { display: none !important; } '; } else { stylusElemSettings.textContent = ''; }
    }
  });
  const eventHandler = () => {
    // DOM stylus
    if (stylusNone(stylusElemDom.id)) { document.body.insertAdjacentElement('afterbegin', stylusElemDom); }
    if (stylusNone(stylusElemProgress.id)) { document.body.insertAdjacentElement('afterbegin', stylusElemProgress); }
    if (stylusNone(stylusElemSettings.id)) { document.body.insertAdjacentElement('afterbegin', stylusElemSettings); }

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

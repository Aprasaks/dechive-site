/* DECHIVE 방문 기록 (2026-12-05). 쿠키·IP 저장 없음: 하루마다 바뀌는 익명 해시만 남는다. https://dechive.dev/privacy */
(function () {
  if (window.__dechiveT) return;
  window.__dechiveT = 1;
  if (
    navigator.webdriver ||
    /^(localhost|127\.|\[::1\])/.test(location.hostname)
  )
    return;
  var url = "https://pexoeftnkbcowauxhopf.supabase.co/rest/v1/rpc/traffic_hit";
  var key = "sb_publishable_l_wSycnldZk5Q_-9PZQegA_Gvx8ibSh";
  var last = "",
    first = true;
  function hit() {
    var p = location.pathname;
    if (p === last) return;
    last = p;
    var ref = first ? document.referrer || null : null;
    first = false;
    try {
      fetch(url, {
        method: "POST",
        keepalive: true,
        mode: "cors",
        credentials: "omit",
        headers: { apikey: key, "Content-Type": "application/json" },
        body: JSON.stringify({ p_path: p, p_referrer: ref }),
      }).catch(function () {});
    } catch (e) {}
  }
  hit();
  var push = history.pushState,
    replace = history.replaceState;
  history.pushState = function () {
    var r = push.apply(this, arguments);
    setTimeout(hit, 0);
    return r;
  };
  history.replaceState = function () {
    var r = replace.apply(this, arguments);
    setTimeout(hit, 0);
    return r;
  };
  addEventListener("popstate", hit);
})();

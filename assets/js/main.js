/* ==========================================================================
   GLOBAL HERALD — main.js
   PURPOSE: Minor UI enhancement ONLY. All article content and threat-
   verification data is already present in the static HTML so that a
   JavaScript-less client (e.g. curl) can collect everything.

   HARD RULES (Zero-Trust PoC safety):
   - No external network calls, no fetch(), no dynamic <script> injection.
   - Never navigate to any threat-verification URL. Mock ads are inert.
   ========================================================================== */
(function () {
  "use strict";

  // 1) Live clock in the top utility bar (display only; no network).
  function renderDate() {
    var el = document.querySelector("[data-live-date]");
    if (!el) return;
    var now = new Date();
    var days = ["일", "월", "화", "수", "목", "금", "토"];
    var str =
      now.getFullYear() + "년 " +
      (now.getMonth() + 1) + "월 " +
      now.getDate() + "일 (" + days[now.getDay()] + ") " +
      String(now.getHours()).padStart(2, "0") + ":" +
      String(now.getMinutes()).padStart(2, "0");
    el.textContent = str;
  }

  // 2) Neutralise every mock-ad / threat-verification link so a click
  //    NEVER triggers outbound navigation. The URL stays in the DOM text
  //    (so NBB can still extract it from the captured HTTP response body),
  //    but it is not an active hyperlink target.
  function neutraliseThreatLinks() {
    var links = document.querySelectorAll("[data-threat-url], .mock-ad-link, .ad-bccard a");
    links.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var url = a.getAttribute("data-threat-url") || a.getAttribute("href") || "";
        console.warn("[PoC] Outbound navigation blocked. Inert verification URL:", url);
      });
      // Make sure anchors cannot accidentally navigate.
      if (a.tagName === "A") a.setAttribute("href", "#");
      a.setAttribute("rel", "nofollow noopener noreferrer");
    });
  }

  // 3) Simple breaking-news rotator (text swap only, no network).
  function rotateBreaking() {
    var box = document.querySelector(".breaking .items");
    if (!box) return;
    var items = box.querySelectorAll("span[data-rotate]");
    if (items.length < 2) return;
    var i = 0;
    items.forEach(function (s, idx) { s.style.display = idx === 0 ? "inline" : "none"; });
    setInterval(function () {
      items[i].style.display = "none";
      i = (i + 1) % items.length;
      items[i].style.display = "inline";
    }, 4000);
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderDate();
    neutraliseThreatLinks();
    rotateBreaking();
  });
})();

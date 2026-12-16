// @ts-check
// Spark lab: remembers which steps have been opened on this device.
//
// Stored only in this browser (localStorage). No accounts, nothing sent anywhere.
// The preview copy (/preview/) keeps its own progress, so trying new things
// there doesn't change his progress in the real lab.
//
// Every page loads this. A step page loads it with data-step="<folder>" so the
// home page can show that step as opened. Steps also save their own guesses
// under the same key; see shared/kit/memory.js.
(function () {
  var PREVIEW = /\/preview\//.test(location.pathname);
  var KEY = PREVIEW ? "sparklab.preview.v1" : "sparklab.v1";

  function load() {
    try {
      return JSON.parse(/** @type {string} */ (localStorage.getItem(KEY))) || { visited: {} };
    } catch (e) {
      return { visited: {} };
    }
  }

  /** @param {any} data */
  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {}
  }

  /** @type {any} */ (window).SparkLab = { load: load, save: save, preview: PREVIEW };

  // Mark this step as opened.
  var script = /** @type {HTMLScriptElement | null} */ (document.currentScript);
  var step = script && script.dataset.step;
  if (step) {
    var data = load();
    data.visited = data.visited || {};
    data.visited[step] = Date.now();
    save(data);
  }

  // On the preview copy, a small "Preview" tag at the top of every page.
  if (PREVIEW) {
    var addTag = function () {
      var tag = document.createElement("div");
      tag.className = "lab-preview";
      tag.textContent = "Preview";
      tag.title = "Work in progress. The real lab is one folder up.";
      document.body.appendChild(tag);
    };
    if (document.body) addTag();
    else document.addEventListener("DOMContentLoaded", addTag);
  }
})();

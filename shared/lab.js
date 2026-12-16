// Spark lab: remembers which steps have been opened on this device.
// Stored only in this browser (localStorage). No accounts, nothing sent anywhere.
// The preview copy (/preview/) keeps its own progress so trying new things
// there doesn't change his progress in the real lab.
(function () {
  var PREVIEW = /\/preview\//.test(location.pathname);
  var KEY = PREVIEW ? 'sparklab.preview.v1' : 'sparklab.v1';
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { visited: {} }; }
    catch (e) { return { visited: {} }; }
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  window.SparkLab = { load: load, save: save, preview: PREVIEW };
  var me = document.currentScript && document.currentScript.dataset.step;
  if (me) { var d = load(); d.visited = d.visited || {}; d.visited[me] = Date.now(); save(d); }
  if (PREVIEW) {
    var tag = function () {
      var t = document.createElement('div');
      t.className = 'lab-preview';
      t.textContent = 'Preview';
      t.title = 'Work in progress. The real lab is one folder up.';
      document.body.appendChild(t);
    };
    if (document.body) tag(); else document.addEventListener('DOMContentLoaded', tag);
  }
})();

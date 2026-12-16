// Spark lab: remembers which steps have been opened on this device.
// Stored only in this browser (localStorage). No accounts, nothing sent anywhere.
(function () {
  var KEY = 'sparklab.v1';
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { visited: {} }; }
    catch (e) { return { visited: {} }; }
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  window.SparkLab = { load: load, save: save };
  var me = document.currentScript && document.currentScript.dataset.step;
  if (me) { var d = load(); d.visited = d.visited || {}; d.visited[me] = Date.now(); save(d); }
})();

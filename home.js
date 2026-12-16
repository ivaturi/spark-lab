// @ts-check
// The home page: mark the steps he has opened, and highlight the next one to try.
(function () {
  var data = /** @type {any} */ (window).SparkLab.load(),
    visited = data.visited || {},
    links = document.querySelectorAll("a.step"),
    /** @type {Element | null} */ next = null,
    opened = 0;
  links.forEach(function (/** @type {any} */ link) {
    if (visited[link.dataset.step]) {
      link.classList.add("seen");
      opened++;
    } else if (!next) next = link;
  });
  if (next) next.classList.add("next");

  var say = /** @type {HTMLElement} */ (document.getElementById("say"));
  if (opened === links.length)
    say.textContent =
      "You've tried them all! Go back to any of them. Things often look different the second time.";
  else if (opened > 0)
    say.textContent = "Welcome back. Pick up where you left off, or go back to any step you like.";
})();

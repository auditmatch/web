// The pages work without this file. It adds two things.
(function () {
  "use strict";

  // 1. Say so when results are old. A saved page cannot know today's date.
  var checked = document.querySelector("[data-checked-at]");
  var days = Math.floor((Date.now() - Date.parse(checked.dataset.checkedAt)) / 86400000);
  if (days > Number(checked.dataset.oldAfterDays)) {
    var old = document.createElement("p");
    old.className = "old";
    old.textContent = "These results are " + days + " days old. Things may have changed since then.";
    checked.after(old);
  }

  // 2. Search in a list. The box is hidden until the script runs.
  var box = document.querySelector("[data-search]");
  if (!box) return;
  var input = box.querySelector("input");
  var status = box.querySelector("[role=status]");
  var items = Array.from(document.querySelectorAll("[data-words]"));
  box.hidden = false;
  input.addEventListener("input", function () {
    var typed = input.value.trim();
    var words = typed.toLowerCase();
    var shown = 0;
    items.forEach(function (item) {
      item.hidden = !item.dataset.words.toLowerCase().includes(words);
      if (!item.hidden) shown++;
    });
    // An address is C and 55 more characters from A to Z and 2 to 7. Text that
    // looks like one but is short, long or has a wrong character is probably
    // mistyped, which is not the same as a contract that is not on the list.
    // A name such as Comet has small letters, so it does not look like one.
    // The checksum is not checked here.
    var address = /^C[A-Z2-7]{55}$/.test(typed);
    var mistyped = !address && (/^C[A-Z0-9]+$/.test(typed) || /^C[A-Za-z0-9]{55}$/.test(typed));
    status.textContent =
      words === ""
        ? ""
        : shown > 0
          ? shown + " found"
          : mistyped
            ? "That address looks incomplete or mistyped. A contract address has 56 characters. Check it and try again."
            : box.dataset.search;
  });
})();

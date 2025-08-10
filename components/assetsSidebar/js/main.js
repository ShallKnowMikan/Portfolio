/*==================== SHOW NAVBAR ====================*/
const showMenu = (headerToggle, navbarId) => {
  const toggleBtn = document.getElementById(headerToggle),
    nav = document.getElementById(navbarId);

  // Validate that variables exist
  if (headerToggle && navbarId) {
    const sections = [];
    sections.push(document.getElementById("hook"));
    sections.push(document.getElementById("skills"));
    sections.forEach((section) => {
      section.addEventListener("click", function () {
        if (nav.classList.contains("show-menu")) {
          nav.classList.add("show-menu");
          toggleBtn.click();
        }
      });
    });

    toggleBtn.addEventListener("click", () => {
      // We add the show-menu class to the div tag with the nav__menu class
      nav.classList.toggle("show-menu");
    });
  }
};
showMenu("nav_header-toggle", "navbar");

/*==================== LINK ACTIVE ====================*/
const linkColor = document.querySelectorAll(".nav__link");

function colorLink() {
  linkColor.forEach((l) => l.classList.remove("active"));
  this.classList.add("active");
}

linkColor.forEach((l) => l.addEventListener("click", colorLink));

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("searchbar");
  const hook = document.getElementById("hook");

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      scroll(input);
    }
  });
  input.addEventListener("input", () => {
    scroll(input);
  });
});

function scroll(input) {
  const query = input.value.trim().toLowerCase();
  if (!query) return;

  // Gets all textual child elements
  const elements = hook.querySelectorAll("*");

  for (const el of elements) {
    if (el.children.length > 0) continue;
    if (el.textContent.toLowerCase().includes(query)) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      break;
    }
  }
}

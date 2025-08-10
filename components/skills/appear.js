const skills = document.querySelectorAll(".skill");

let prevScrollY = window.scrollY;
let scrollDir = "down";

window.addEventListener(
  "scroll",
  () => {
    scrollDir = window.scrollY > prevScrollY ? "down" : "up";
    prevScrollY = window.scrollY;
  },
  { passive: true },
);

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const rect = entry.boundingClientRect;

      if (scrollDir === "down") {
        // Se sto andando giù e l'elemento entra dall'alto → visible
        if (entry.isIntersecting && rect.top >= 0) {
          entry.target.classList.add("visible");
          entry.target.classList.remove("invisible");
        }
      } else {
        // Se sto andando su e l'elemento esce dal basso → invisible
        if (!entry.isIntersecting && rect.bottom >= window.innerHeight) {
          entry.target.classList.add("invisible");
          entry.target.classList.remove("visible");
        }
      }
    });
  },
  { threshold: 0.25 },
);

skills.forEach((skill) => observer.observe(skill));

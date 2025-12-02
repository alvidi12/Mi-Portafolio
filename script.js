// Animación de acordeones
const accordions = document.querySelectorAll("details");

accordions.forEach((accordion) => {
  const content = accordion.querySelector(".accordion-content");
  accordion.addEventListener("click", (e) => {
    e.preventDefault();
    if (accordion.hasAttribute("open")) {
      content.style.maxHeight = content.scrollHeight + "px";
      requestAnimationFrame(() => {
        content.style.maxHeight = "0";
        content.style.opacity = "0";
      });
      setTimeout(() => {
        accordion.removeAttribute("open");
      }, 500);
    } else {
      accordion.setAttribute("open", "");
      content.style.maxHeight = "0";
      content.style.opacity = "0";
      requestAnimationFrame(() => {
        content.style.maxHeight = content.scrollHeight + "px";
        content.style.opacity = "1";
      });
    }
  });
});

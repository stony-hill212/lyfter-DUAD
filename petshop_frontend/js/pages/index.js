const menuToggle= document.querySelector("#menuToggle");
const navLinks= document.querySelector("#navLinks");
const currentYear= document.querySelector("#currentYear");

menuToggle.addEventListener("click", ()=> {
    const isExpanded= menuToggle.getAttribute("aria-expanded")=== "true";
    menuToggle.getAttribute("aria-expanded", String(!isExpanded));
    navLinks.classList.toggle("is-open");
});

currentYear.textContent= new Date().getFullYear();
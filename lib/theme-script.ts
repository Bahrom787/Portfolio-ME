// Runs before the first paint (inline in <head>): applies the saved theme (dark
// is the default look of the brand; a visitor's choice is remembered) so
// the page never flashes, and marks that JavaScript is available for the
// scroll-reveal styles. If React never starts, the content is shown anyway.
export const THEME_SCRIPT = `(function(){try{var d=document.documentElement;var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t="dark"}d.dataset.theme=t;d.classList.add("js");setTimeout(function(){if(!window.__reveal)d.classList.remove("js")},4000)}catch(e){}})();`;

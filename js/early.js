/* the app icon chosen in the app (one of the g's, js/p1.js ICONS), set before anything else so an install picks it up */
try{var n=localStorage.getItem("tracktor-icon");if(n&&/^g(1|13|14)$/.test(n)){var q=function(r){return document.querySelector('link[rel="'+r+'"]')};
q("manifest").href="icons/"+n+".json?v=7";q("apple-touch-icon").href="icons/"+n+"-a.png?v=7";var f=q("icon");f.href="icons/"+n+".webp?v=7";f.type="image/webp"}}catch(e){}
/* the phone's font size as the app applies it (MainActivity.textZoom, up to twice): past 130% the figures and headings
   (20px and up) grow less than the words (--tm, --tl), and rows side by side go under each other (html.tx, css/p1.css
   「大字」). What the phone said last is kept, so the first frame is already right (js/app.js cutSync asks again) */
function textBig(z){var r=document.documentElement;z=+z||1;r.classList.toggle("tx",z>1.3);r.style.setProperty("--tm",Math.min(1,1.5/z).toFixed(3));r.style.setProperty("--tl",Math.min(1,1.3/z).toFixed(3))}
try{textBig(localStorage.getItem("tracktor-tz"))}catch(e){}
/* mFlow (the music on its own, the app's other flavour: its user agent ends in mFlow): only the music shows (js/mflow.js) */
try{if(/mFlow/.test(navigator.userAgent))document.documentElement.classList.add("mflow")}catch(e){}

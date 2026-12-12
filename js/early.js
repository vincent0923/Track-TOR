/* the app icon chosen in the app (one of the g's, js/p1.js ICONS), set before anything else so an install picks it up */
try{var n=localStorage.getItem("tracktor-icon");if(n&&/^g([1-9]|1[01])$/.test(n)){var q=function(r){return document.querySelector('link[rel="'+r+'"]')};
q("manifest").href="icons/"+n+".json?v=3";q("apple-touch-icon").href="icons/"+n+"-a.png?v=3";var f=q("icon");f.href="icons/"+n+".webp?v=3";f.type="image/webp"}}catch(e){}
/* mFlow (the music on its own, the app's other flavour: its user agent ends in mFlow): only the music shows (js/mflow.js) */
try{if(/mFlow/.test(navigator.userAgent))document.documentElement.classList.add("mflow")}catch(e){}

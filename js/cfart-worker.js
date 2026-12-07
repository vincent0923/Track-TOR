/* 薄g · draws the focus page's record covers off the main thread (asked by js/p1focus.js cfArt): a song cover far out
   of focus, or the move's own design (js/cfart.js, the same code the page uses), encoded to JPEG here, so opening the
   focus page never waits on the drawing. Answers {key, blob}; a blob of null sends the page back to drawing it itself */
importScripts("cfart.js");
onmessage = async e => {
  const { key, S, h, P, des, bmp } = e.data;
  try{
    const cv = new OffscreenCanvas(S, S), g = cv.getContext("2d");
    if(bmp){
      g.filter = "blur(26px)";
      const k = Math.max(S / bmp.width, S / bmp.height) * 1.35, cw = bmp.width * k, ch = bmp.height * k;
      g.drawImage(bmp, (S - cw) / 2, (S - ch) / 2, cw, ch);
      g.filter = "none"; bmp.close();
    }else cfDesign(g, S, h, P, des);
    cfFinish(g, S);
    postMessage({ key, blob: await cv.convertToBlob({ type: "image/jpeg", quality: .86 }) });
  }catch(err){ postMessage({ key, blob: null }); }
};

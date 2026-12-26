package app.bg.g

import org.junit.Assert.assertEquals
import org.junit.Test
import java.io.File

/* the widget's choice of MiniDisc against the page's: the same made-up covers and songs through MdPick here and through
   js/mddiscs.js in node, one line for every one of them that differs */
class MdPickTest {
    @Test fun sameAsThePage() {
        val root = generateSequence(File("").absoluteFile) { it.parentFile }.first { File(it, "js/mddiscs.js").exists() }
        val js = File(root, "js/mddiscs.js").readText(); val all = MdPick.parse(js)
        val run = js + """
            const out=[];let z=7;const rnd=()=>(z=(Math.imul(z,1103515245)+12345)>>>0)/4294967296;
            for(let k=0;k<600;k++){const a=[0,0,0].map(()=>rnd()*256),b=[0,0,0].map(()=>rnd()*256),v=k%3?1:rnd()*.3,px=new Uint8ClampedArray(65536),g=c=>{const m=(c[0]+c[1]+c[2])/3;return c.map(q=>m+(q-m)*v)};
              const A=g(a),B=g(b),t=rnd()*128;for(let i=0;i<16384;i++){const c=(i>>7)<t?A:B;for(let j=0;j<3;j++)px[i*4+j]=c[j]+(i*7%23);px[i*4+3]=255}
              const seed="歌 "+k+"|Artist "+(k%7);out.push([seed,...[A,B].flat().map(q=>q.toString()),t,mdPickDisc(Object.keys(MD_SHELLS),mdCoverFeat(px),seed),mdOneOf(Object.keys(MD_SHELLS),seed)].join("\t"))}
            console.log(Object.keys(MD_SHELLS).join());console.log(out.join("\n"));"""
        val f = File.createTempFile("mdpick", ".js"); f.writeText(run)
        val lines = ProcessBuilder("node", f.path).redirectErrorStream(true).start().inputStream.bufferedReader(Charsets.UTF_8).readLines(); f.delete()
        assertEquals(lines[0], all.keys.joinToString(","))
        /* what Uint8ClampedArray keeps: rounded, halves to even, 0 to 255 */
        fun b8(v: Double) = Math.rint(v).toInt().coerceIn(0, 255)
        val bad = lines.drop(1).filter { ln -> val p = ln.split("\t"); val A = p.subList(1, 4).map { it.toDouble() }; val B = p.subList(4, 7).map { it.toDouble() }; val t = p[7].toDouble()
            val px = IntArray(16384) { i -> val c = if ((i shr 7) < t) A else B; val n = i * 7 % 23; (255 shl 24) or (b8(c[0] + n) shl 16) or (b8(c[1] + n) shl 8) or b8(c[2] + n) }
            MdPick.pick(all, MdPick.feat(px), p[0]) != p[8] || MdPick.oneOf(all.keys, p[0]) != p[9] }
        assertEquals(601, lines.size); assertEquals(emptyList<String>(), bad)
    }

    /* new discs over the air (MdDiscs): the list and the pictures have the hashes tools/stamp.py wrote, and a disc left
       out leaves a list that still reads */
    @Test fun overTheAir() {
        val root = generateSequence(File("").absoluteFile) { it.parentFile }.first { File(it, "js/mddiscs.js").exists() }
        val list = MdDiscs.body(File(root, "js/mddiscs.js").readText()); val man = File(root, "css/themes/manifest.json").readText().substringAfter("\"md\":")
        assertEquals(Regex("\"list\":\"(\\w+)\"").find(man)!!.groupValues[1], MdDiscs.hash(list.toByteArray()))
        val ids = MdPick.parse("const MD_SHELLS = {$list\n};").keys.toList()
        for (id in ids) assertEquals(id, Regex("\"$id\":\"(\\w+)\"").find(man)!!.groupValues[1], MdDiscs.hash(File(root, "img/mdflow/$id.webp").readBytes()))
        val gone = setOf(ids.first(), ids[5], ids.last()); val left = MdDiscs.without(list, gone)
        assertEquals(ids - gone, MdPick.parse("const MD_SHELLS = {$left\n};").keys.toList())
        val f = File.createTempFile("mddiscs", ".js"); f.writeText("console.log(Object.keys(JSON.parse(" + "`{$left\n}`" + ")).length)")
        assertEquals("${ids.size - 3}", ProcessBuilder("node", f.path).redirectErrorStream(true).start().inputStream.bufferedReader().readText().trim()); f.delete()
    }
}

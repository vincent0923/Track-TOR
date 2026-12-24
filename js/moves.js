/* The move library: the common moves by the part they train, for the training-day page (js/bowls.js), the move picker
   (js/p1day.js xLibrary) and the engine (which part a move is for, whether it is done with a weight).
   A row is [id, 中文, English, extra]: extra "s" counts seconds, "w" is done with a weight (dumbbell, bar, cable; the rest
   are the body's own weight, and any weight is extra on top), "q" is done fast by nature (no slow version), "a" / "b" say
   an arm move pushes or pulls. A grip or stance that changes the move (wide, close, sumo) is a move of its own. An id is for good: the user's records are kept under it, so never change or reuse one. */
const MOVE_PARTS=[["chest","胸","Chest"],["back","背","Back"],["shoulder","肩","Shoulders"],["arm","手臂","Arms"],["core","核心","Core"],["leg","腿臀","Legs & glutes"]];
/* a part's picture (js/bowls.js shows it on the part's own colour, --p<part> in css/parts/bowls.css); own: the user's own moves */
const PART_ICON=(p=>Object.fromEntries(Object.entries(p).map(([k,d])=>[k,'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'])))({
  done:'<path d="M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500M12 8v4.500l3 1.800"/>',
  own:'<path d="m14.500 5.500 4 4M4 20l1-4.500L16 4.500a1.800 1.800 0 0 1 2.600 0l.9.9a1.800 1.800 0 0 1 0 2.600L8.500 19 4 20z"/>',
  chest:'<path d="M12 8.500C10 6.300 6 6 4 7.800c-1 4.700.7 8.900 4 8.900 2.200 0 4-1.300 4-3.400 0 2.100 1.800 3.400 4 3.400 3.300 0 5-4.200 4-8.900-2-1.800-6-1.500-8 .7zM12 8.500v4.800"/>',
  back:'<path d="M4.500 4.500c2 1.300 4.500 1.700 7.500 1.700s5.500-.4 7.500-1.700c.8 5.500-1.300 9.500-3.700 15H8.200c-2.400-5.500-4.500-9.500-3.700-15zM12 6.200v13.300M7.500 10.500l4.500 2.800 4.500-2.800"/>',
  shoulder:'<circle cx="12" cy="5" r="2.500"/><path d="M8.500 10h7M3.500 18v-2.500a5 5 0 0 1 5-5.500c0 3-1.500 5.300-5 5.500M20.500 18v-2.500a5 5 0 0 0-5-5.500c0 3 1.500 5.300 5 5.500"/>',
  arm:'<path d="M12.409 13.017A5 5 0 0 1 22 15c0 3.866-4 7-9 7-4.077 0-8.153-.82-10.371-2.462-.426-.316-.631-.832-.62-1.362C2.118 12.723 2.627 2 10 2a3 3 0 0 1 3 3 2 2 0 0 1-2 2c-1.105 0-1.640-.444-2-1M15 14a5 5 0 0 0-7.584 2M9.964 6.825C8.019 7.977 9.500 13 8 15"/>',
  core:'<rect x="6.500" y="3.500" width="11" height="17" rx="4"/><path d="M12 3.500v17M6.500 9h11M6.500 14.500h11"/>',
  leg:'<path d="M7.500 3c-.5 4 .6 6.200 1 8.700.3 2.200-.9 4.300-.5 9.300h9c0-2-1.700-2.900-4.200-3.500 0-2.500 1.200-3.900 1.200-6.300 0-2.200 1.500-4 1.500-8.200"/>'});
const MOVE_LIB={
  chest:[["std","标准俯卧撑","Push-ups"],["incline","斜板俯卧撑","Incline push-ups"],["decline","下斜俯卧撑","Decline push-ups"],["diamond","钻石俯卧撑","Diamond push-ups"],["archer","弓箭手俯卧撑","Archer push-ups"],
    ["widepu","宽距俯卧撑","Wide push-ups"],["kneepu","跪姿俯卧撑","Knee push-ups"],["dip","双杠臂屈伸","Dips"],["bench","杠铃卧推","Bench press","w"],["inbench","上斜卧推","Incline bench press","w"],
    ["dbbench","哑铃卧推","Dumbbell bench press","w"],["dbinbench","上斜哑铃卧推","Incline dumbbell press","w"],["dbfly","哑铃飞鸟","Dumbbell flyes","w"],["cablefly","绳索夹胸","Cable flyes","w"],["machpress","器械推胸","Machine chest press","w"]],
  back:[["pullup","标准引体","Strict pull-ups"],["chinup","反手引体","Chin-ups"],["widepull","宽握引体","Wide-grip pull-ups"],["closepull","窄握引体","Close-grip pull-ups"],["neutpull","对握引体","Neutral-grip pull-ups"],["ecc","离心引体","Negative pull-ups"],["bandpu","弹力带引体","Band pull-ups"],["row","反向划船","Inverted rows"],["rowft","抬脚反向划船","Feet-up inverted rows"],
    ["hang","悬吊","Dead hang","s"],["scappu","肩胛引体","Scapular pull-ups"],["bbrow","杠铃划船","Barbell rows","w"],["dbrow","单臂哑铃划船","One-arm dumbbell rows","w"],["cablerow","坐姿划船","Seated cable rows","w"],
    ["latpull","高位下拉","Lat pulldowns","w"],["closelat","窄握高位下拉","Close-grip pulldowns","w"],["pullover","哑铃上拉","Dumbbell pullovers","w"],["deadlift","硬拉","Deadlifts","w"],["sumodl","相扑硬拉","Sumo deadlifts","w"],["superman","俯身挺背","Supermans"]],
  shoulder:[["pike","派克俯卧撑","Pike push-ups"],["pikeft","抬脚派克俯卧撑","Feet-up pike push-ups"],["wallhs","靠墙倒立","Wall handstand","s"],["ohp","杠铃推举","Overhead press","w"],["dbohp","哑铃推举","Dumbbell shoulder press","w"],
    ["arnold","阿诺德推举","Arnold press","w"],["latraise","侧平举","Lateral raises","w"],["frontraise","前平举","Front raises","w"],["rearfly","俯身飞鸟","Rear delt flyes","w"],["facepull","面拉","Face pulls","w"],
    ["uprow","直立划船","Upright rows","w"],["shrug","耸肩","Shrugs","w"]],
  arm:[["dbcurl","哑铃弯举","Dumbbell curls","wb"],["bbcurl","杠铃弯举","Barbell curls","wb"],["hammer","锤式弯举","Hammer curls","wb"],["concurl","集中弯举","Concentration curls","wb"],["cablecurl","绳索弯举","Cable curls","wb"],
    ["benchdip","凳上臂屈伸","Bench dips","a"],["closepu","窄距俯卧撑","Close-grip push-ups","a"],["cgbench","窄握卧推","Close-grip bench press","wa"],["pushdown","绳索下压","Triceps pushdowns","wa"],["skull","仰卧臂屈伸","Skull crushers","wa"],["ohtri","颈后臂屈伸","Overhead triceps extensions","wa"],
    ["kickback","哑铃后伸","Triceps kickbacks","wa"],["wristcurl","腕弯举","Wrist curls","wb"]],
  core:[["plank","平板支撑","Plank","s"],["sideplank","侧平板","Side plank","s"],["situp","仰卧起坐","Sit-ups"],["crunch","卷腹","Crunches"],["revcrunch","反向卷腹","Reverse crunches"],["bicycle","单车卷腹","Bicycle crunches"],
    ["kneeraise","悬垂举膝","Hanging knee raises"],["legraise","悬垂举腿","Hanging leg raises"],["lyraise","仰卧举腿","Lying leg raises"],["hollow","空心支撑","Hollow hold","s"],["lsit","L 型支撑","L-sit","s"],["russian","俄罗斯转体","Russian twists"],
    ["deadbug","死虫","Dead bugs"],["birddog","鸟狗","Bird dogs"],["climber","登山跑","Mountain climbers","q"],["abwheel","健腹轮","Ab wheel"],["cablecrunch","绳索卷腹","Cable crunches","w"]],
  leg:[["squat","深蹲","Squats"],["widesq","宽距深蹲","Wide-stance squats"],["narrowsq","窄距深蹲","Narrow-stance squats"],["splitsq","分腿蹲","Split squats"],["bulgarian","保加利亚分腿蹲","Bulgarian split squats"],["lunge","弓步蹲","Lunges"],["stepup","登台阶","Step-ups"],["jumpsq","深蹲跳","Jump squats","q"],["pistol","单腿深蹲","Pistol squats"],
    ["wallsit","靠墙静蹲","Wall sit","s"],["bridge","臀桥","Glute bridges"],["slbridge","单腿臀桥","Single-leg glute bridges"],["calf","提踵","Calf raises"],["nordic","北欧挺","Nordic curls"],["bbsquat","杠铃深蹲","Barbell squats","w"],["goblet","高脚杯深蹲","Goblet squats","w"],
    ["rdl","罗马尼亚硬拉","Romanian deadlifts","w"],["hipthrust","负重臀推","Hip thrusts","w"],["legpress","腿举","Leg press","w"],["legext","腿屈伸","Leg extensions","w"],["legcurl","腿弯举","Leg curls","w"],["dbcalf","负重提踵","Weighted calf raises","w"]]};
/* id → {id, name, en, unit, part, kg (done with a weight), quick, arm} */
const MOVE_OF={};Object.keys(MOVE_LIB).forEach(p=>MOVE_LIB[p].forEach(([id,name,en,x])=>{x=x||"";
  MOVE_OF[id]={id,name,en,unit:x.includes("s")?"秒":"个",part:p,kg:x.includes("w"),quick:x.includes("q"),arm:x.includes("a")?"push":x.includes("b")?"pull":null}}));

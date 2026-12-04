import * as fs from "node:fs";
import * as zlib from "node:zlib";
const W=1024,H=1024;
const px=new Uint8Array(W*H*3);
function set(x:number,y:number,r:number,g:number,b:number){if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*3;px[i]=r;px[i+1]=g;px[i+2]=b;}
function rect(x:number,y:number,w:number,h:number,c:number[]){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)set(i,j,c[0],c[1],c[2]);}
function circ(cx:number,cy:number,r:number,c:number[]){for(let j=cy-r;j<=cy+r;j++)for(let i=cx-r;i<=cx+r;i++){const d=(i-cx)*(i-cx)+(j-cy)*(j-cy);if(d<=r*r)set(i,j,c[0],c[1],c[2]);}}
function line(x0:number,y0:number,x1:number,y1:number,c:number[],t=2){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let k=0;k<=n;k++){const x=Math.round(x0+(x1-x0)*k/n),y=Math.round(y0+(y1-y0)*k/n);rect(x,y,t,t,c);}}
function poly(pts:number[][],c:number[]){let mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;for(const p of pts){mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mny=Math.min(mny,p[1]);mxy=Math.max(mxy,p[1]);}for(let y=mny;y<=mxy;y++)for(let x=mnx;x<=mxx;x++){let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const xi=pts[i][0],yi=pts[i][1],xj=pts[j][0],yj=pts[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))inside=!inside;}if(inside)set(x,y,c[0],c[1],c[2]);}}
const INK=[20,20,25],PAP=[247,243,232],RED=[178,30,35],BLU=[25,70,140],GRN=[20,110,70],ORG=[200,110,20],GRY=[90,90,95],LBL=[210,225,245],LG=[225,235,220];
const F:Record<string,string[]>={A:["01110","10001","10001","11111","10001","10001","10001"],B:["11110","10001","10001","11110","10001","10001","11110"],C:["01110","10001","10000","10000","10000","10001","01110"],D:["11100","10010","10001","10001","10001","10010","11100"],E:["11111","10000","10000","11110","10000","10000","11111"],F:["11111","10000","10000","11110","10000","10000","10000"],G:["01110","10001","10000","10111","10001","10001","01111"],H:["10001","10001","10001","11111","10001","10001","10001"],I:["01110","00100","00100","00100","00100","00100","01110"],J:["00111","00010","00010","00010","00010","10010","01100"],K:["10001","10010","10100","11000","10100","10010","10001"],L:["10000","10000","10000","10000","10000","10000","11111"],M:["10001","11011","10101","10101","10001","10001","10001"],N:["10001","11001","10101","10011","10001","10001","10001"],O:["01110","10001","10001","10001","10001","10001","01110"],P:["11110","10001","10001","11110","10000","10000","10000"],Q:["01110","10001","10001","10001","10101","10010","01101"],R:["11110","10001","10001","11110","10100","10010","10001"],S:["01111","10000","10000","01110","00001","00001","11110"],T:["11111","00100","00100","00100","00100","00100","00100"],U:["10001","10001","10001","10001","10001","10001","01110"],V:["10001","10001","10001","10001","10001","01010","00100"],W:["10001","10001","10001","10101","10101","11011","10001"],X:["10001","01010","00100","00100","00100","01010","10001"],Y:["10001","01010","00100","00100","00100","00100","00100"],Z:["11111","00001","00010","00100","01000","10000","11111"],"0":["01110","10001","10011","10101","11001","10001","01110"],"1":["00100","01100","00100","00100","00100","00100","01110"],"2":["01110","10001","00001","00110","01000","10000","11111"],"3":["11111","00010","00100","00010","00001","10001","01110"],"4":["00010","00110","01010","10010","11111","00010","00010"],"5":["11111","10000","11110","00001","00001","10001","01110"],"6":["00110","01000","10000","11110","10001","10001","01110"],"7":["11111","00001","00010","00100","01000","01000","01000"],"8":["01110","10001","10001","01110","10001","10001","01110"],"9":["01110","10001","10001","01111","00001","00010","01100"]," ":["00000","00000","00000","00000","00000","00000","00000"],".":["00000","00000","00000","00000","00000","01100","01100"],",":["00000","00000","00000","00000","01100","00100","01000"],":":["00000","01100","01100","00000","01100","01100","00000"],"-":["00000","00000","00000","01110","00000","00000","00000"],"/":["00001","00010","00010","00100","01000","01000","10000"],"'":["00100","00100","01000","00000","00000","00000","00000"],"(":["00010","00100","01000","01000","01000","00100","00010"],")":["01000","00100","00010","00010","00010","00100","01000"],"+":["00000","00100","00100","01110","00100","00100","00000"],"%":["11001","11010","00010","00100","01000","01011","10011"],"$":["00100","01111","10100","01110","00101","11110","00100"],"&":["01100","10010","10100","01000","10101","10010","01101"],"!":["00100","00100","00100","00100","00100","00000","00100"]};
function tw(s:string,sc:number){return s.length*6*sc-sc;}
function txt(x:number,y:number,s:string,sc:number,c:number[]){let cx=x;for(const ch of s.toUpperCase()){const g=F[ch]||F[" "];for(let r=0;r<7;r++)for(let col=0;col<5;col++)if(g[r][col]==="1")rect(cx+col*sc,y+r*sc,sc,sc,c);cx+=6*sc;}}
function wrap(x:number,y:number,s:string,sc:number,c:number[],maxw:number,lh:number){const words=s.split(" ");let ln="",yy=y;for(const w of words){const t=ln?ln+" "+w:w;if(tw(t,sc)>maxw&&ln){txt(x,yy,ln,sc,c);yy+=lh;ln=w;}else ln=t;}if(ln)txt(x,yy,ln,sc,c);return yy+lh;}
rect(0,0,W,H,PAP);
rect(0,0,W,84,INK);txt(24,8,"THE WORLD IN ONE DAY",4,[255,255,255]);txt(24,44,"FRIDAY 4 DECEMBER 2026",4,[255,210,90]);txt(800,12,"ALL STORIES",2,[255,255,255]);txt(800,32,"4 DECEMBER",2,[255,255,255]);txt(800,52,"EARLY EDITION",2,[200,200,200]);
rect(0,84,W,28,RED);txt(24,92,"13 MOURNED IN KYIV  |  13:30 UTC US JOBS DUE  |  41C SYDNEY  |  24H ITALY AIR STRIKE  |  S$330M STARHUB DEAL",1,[255,255,255]);
function lead(x:number,n:string,head:string,body:string,src:string,tag:string,tc:number[],scene:number){
 rect(x,118,324,200,[255,255,255]);rect(x,118,324,4,tc);rect(x,314,324,4,tc);rect(x,118,4,200,tc);rect(x+320,118,4,200,tc);
 circ(x+20,138,14,tc);txt(x+14,131,n,2,[255,255,255]);
 rect(x+42,124,272,40,scene===0?[235,235,240]:scene===1?[250,225,180]:LBL);
 if(scene===0){rect(x+70,128,4,32,INK);rect(x+74,136,26,9,[60,110,200]);rect(x+74,145,26,9,[240,200,60]);for(let k=0;k<4;k++){rect(x+130+k*22,146,8,14,[245,240,220]);circ(x+134+k*22,142,4,ORG);}}
 if(scene===1){circ(x+280,136,12,ORG);rect(x+60,142,120,14,GRN);rect(x+70,134,90,9,INK);circ(x+82,160,6,INK);circ(x+150,160,6,INK);rect(x+50,164,180,3,GRY);}
 if(scene===2){rect(x+70,150,14,12,BLU);rect(x+92,140,14,22,BLU);rect(x+114,146,14,16,RED);circ(x+210,144,15,[255,255,255]);line(x+210,144,x+210,133,INK,2);line(x+210,144,x+219,148,INK,2);}
 let yy=wrap(x+12,172,head,3,INK,300,24);yy=wrap(x+12,yy+2,body,1,INK,300,11);
 txt(x+12,296,src,1,GRY);txt(x+12,306,tag,1,tc);}
lead(16,"1","KYIV MOURNS 13","FLAGS HALF-MAST, EVENTS BANNED TODAY FOR 13 CIVILIANS KILLED IN RUSSIAN ATTACKS ON 2-3 DEC.","SOURCE: MAYOR KLITSCHKO / CITY ADMIN","OFFICIAL - TODAY",RED,0);
lead(350,"2","KIM HOME AT DAWN","KIM JONG UN REACHED HOME BY TRAIN AT DAWN AFTER STATE VISIT TO CHINA. TIES AT NEW HIGHER STAGE.","SOURCE: KCNA VIA REUTERS SEOUL 4 DEC","CONFIRMED",BLU,1);
lead(684,"3","US JOBS DUE 13:30","NOVEMBER PAYROLLS DUE 13:30 UTC TODAY; FORECAST ABOUT 90,000, JOBLESS 4.1%, BEFORE FED DEC 9.","SOURCE: BLS SCHEDULE / NEWSQUAWK","SCHEDULED TODAY 13:30 UTC",GRN,2);
function card(x:number,y:number,n:string,h:string,b:string,s:string,t:string,c:number[],sc:number){rect(x,y,192,140,[255,255,255]);rect(x,y,192,3,c);circ(x+14,y+14,11,c);txt(x+10,y+8,n,1,[255,255,255]);rect(x+30,y+5,154,26,sc===0?LBL:sc===1?[250,225,180]:LG);if(sc===0){rect(x+44,y+20,60,6,BLU);line(x+54,y+20,x+74,y+10,INK,2);}if(sc===1){circ(x+70,y+17,9,ORG);rect(x+95,y+10,40,5,GRN);}if(sc===2){circ(x+62,y+17,8,GRN);rect(x+85,y+11,34,12,BLU);}let yy=wrap(x+8,y+36,h,2,INK,176,15);wrap(x+8,yy+1,b,1,GRY,176,10);txt(x+8,y+118,s,1,GRY);txt(x+8,y+128,t,1,c);}
card(16,326,"4","ITALY: STRIKE STOPS TRAINS","24H GENERAL STRIKE TODAY; RAIL 21:00 THU-21:00 FRI, AIRPORTS ALL DAY.","US EMBASSY ALERT","CONFIRMED",RED,0);
card(216,326,"5","SYDNEY: 41C HEATWAVE","EXTREME HEATWAVE WARNING; HIGH 41C, UV EXTREME TODAY.","WEATHER.COM / BOM","CONFIRMED",ORG,1);
card(416,326,"6","WOOLWORTHS MISLED SHOPPERS","AUSTRALIA FEDERAL COURT: DISCOUNTS BASED ON INFLATED PRICES WERE NOT GENUINE.","REUTERS 4 DEC","CONFIRMED",BLU,2);
card(616,326,"7","MODI IN TIRUPATI TODAY","DARSHAN ABOUT 19:00 IST, THEN POLICE CHIEFS CONFERENCE 5-6 DEC.","PMO / PIB","SCHEDULED TODAY",ORG,1);
card(816,326,"8","INDIA RATE CALL DUE","RBI DECISION DUE 10:00 IST TODAY; HIKE EXPECTED, SIZE UNCLEAR.","HINDU BUSINESSLINE","SCHEDULED TODAY",GRN,2);
card(16,472,"9","TRUMP AT TSMC ARIZONA","PHOENIX GROUNDBREAKING TODAY FOR FIFTH FAB, PART OF $265BN PUSH.","WHITE HOUSE / AZCENTRAL","SCHEDULED TODAY",BLU,0);
card(216,472,"10","CANADA JOBS DUE TOO","NOVEMBER DATA 13:30 UTC; FORECAST ABOUT +20,000, JOBLESS 6.7%.","STATCAN SCHEDULE","SCHEDULED TODAY",GRN,2);
card(416,472,"11","VISAYAS GRID GETS BATTERIES","NEW BATTERY STORAGE REPORTED TODAY TO BOOST VISAYAS SUPPLY.","MANILA TIMES 4 DEC","CONFIRMED",BLU,1);
card(616,472,"12","MERCOSUR LEADERS MEET","MONTEVIDEO SUMMIT TODAY; MILEI TAKES CHAIR AS BRAZIL WARNS ON TRADE.","CLARIN / EFE REPORTS","SCHEDULED TODAY",GRN,0);
card(816,472,"13","INDONESIA LEAGUE FRIDAY","BALI UNITED V PSM, PERSIJA PLAY TONIGHT IN SUPER LEAGUE.","AKTUALITA 4 DEC","SCHEDULED TODAY",RED,2);
rect(16,620,992,108,LBL);txt(24,626,"WHERE IT HAPPENED: STORIES 1-13",1,INK);
poly([[50,652],[110,640],[180,644],[215,658],[200,676],[160,686],[110,684],[70,676],[52,664]],LG);
poly([[150,688],[185,686],[200,698],[188,710],[165,708],[152,698]],LG);
poly([[460,648],[530,640],[600,644],[615,658],[565,668],[500,668],[465,660]],LG);
poly([[485,670],[545,668],[562,684],[545,704],[508,702],[490,686]],LG);
poly([[615,644],[730,638],[840,644],[890,658],[855,676],[760,682],[660,676],[620,660]],LG);
poly([[825,688],[900,684],[935,694],[918,706],[855,706],[832,698]],LG);
const pins=[[545,656],[820,658],[165,668],[500,656],[910,698],[880,692],[700,678],[675,672],[95,672],[140,652],[825,678],[180,700],[790,690]];
pins.forEach((p,i)=>{circ(p[0],p[1],8,RED);const s=String(i+1);txt(p[0]-(s.length>1?5:3),p[1]-4,s,1,[255,255,255]);});
txt(24,716,"1 KYIV 2 PYONGYANG 3 WASHINGTON 4 ROME 5 SYDNEY 6 AUSTRALIA 7-8 INDIA 9 PHOENIX 10 OTTAWA 11 MANILA 12 MONTEVIDEO 13 INDONESIA",1,INK);
rect(16,736,992,104,[255,255,255]);rect(16,736,992,3,INK);txt(24,742,"BRIEFS - 4 DECEMBER (SOURCE + STATUS ON EACH LINE)",2,INK);
const briefs=["14. SINGAPORE: STARHUB SELLS ENSIGN STAKE S$330M - REUTERS CONFIRMED","15. SOUTH AFRICA V BANGLADESH ODI TODAY - FIXTURE SCHEDULED TODAY","16. NEPAL V ITALY CRICKET QUALIFIER TODAY - FIXTURE SCHEDULED TODAY","17. DHAKA: MOHAMMEDAN V POLICE FC TODAY - FIXTURE SCHEDULED TODAY","18. AL AHLI V AL FAISALY TONIGHT - AKTUALITA SCHEDULED TODAY","19. JUVENTUS V SASSUOLO CUP, EARLY FRI WIB - AKTUALITA SCHEDULED TODAY","20. US MICHIGAN SENTIMENT PRELIM DUE TODAY - DOW JONES SCHEDULED TODAY","21. ECB LANE SPEAKS TODAY - REUTERS SCHEDULED TODAY"];
const briefs2=["22. CANADA IVEY PMI DUE 15:00 UTC - CALENDAR SCHEDULED TODAY","23. DON TOLIVER, KING GIZZARD ALBUMS OUT - RELEASE LISTS CONFIRMED","24. NIGERIA: ZINOLEESKY EUPHORIA EP OUT - QNC NEWS CONFIRMED","25. JOBURG SOUL 1969-81 COMPILATION OUT - UNKNOWN DIVIDE CONFIRMED","26. PHILIPPINES: RSSI-HIT FARMERS GET AID - MANILA TIMES CONFIRMED","27. SANDTON CITY IN R14.3BN PROPERTY DEAL - NEWS SA CONFIRMED","28. RAMAPHOSA URGES GBV AWARENESS FOR BOYS - NEWS SA CONFIRMED"];
briefs.forEach((b,i)=>{txt(24,762+i*10,b,1,INK);});
briefs2.forEach((b,i)=>{txt(520,762+i*10,b,1,INK);});
rect(16,848,992,58,[255,240,200]);rect(16,848,992,3,ORG);txt(24,854,"DATE CHECK - 3 DECEMBER, LEFT OUT ON PURPOSE",2,RED);
wrap(24,874,"3 DEC: KYIV MALL STRIKE DEATHS | NVIDIA HUANG SENATE GRILLING | NEPAL 3,915 DECLARED DEAD | WMO STRONGEST EL NINO | INDIA PARLIAMENT EXPANSION | HORMUZ TANKER-MINE CLAIM | EU EUR112BN STUDY",1,INK,960,10);
rect(0,914,W,110,INK);wrap(24,922,"EVERY STORY ABOVE HAPPENED OR WAS FIRST REPORTED ON FRIDAY 4 DECEMBER 2026 (ANY TIME ZONE). SCHEDULED ITEMS HAD NOT YET HAPPENED AT COMPILE TIME. SCENES ARE ILLUSTRATIONS, NOT PHOTOS.",1,[255,255,255],960,11);
txt(24,956,"LEGEND: CONFIRMED = REPORTED AS HAPPENED | OFFICIAL = AUTHORITY SAYS SO | CLAIM = UNVERIFIED CLAIM | SCHEDULED TODAY = LATER TODAY",1,[255,210,90]);
txt(24,976,"FRIDAY 4 DECEMBER 2026 - WORLD NEWS IN ONE IMAGE",2,[255,255,255]);
function crc32(buf:Buffer){let t=crc32.t;if(!t){t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}crc32.t=t;}let c=0xFFFFFFFF;for(const b of buf)c=t[(c^b)&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
crc32.t=null as any;
function chunk(type:string,data:Buffer){const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const td=Buffer.concat([Buffer.from(type),data]);const cr=Buffer.alloc(4);cr.writeUInt32BE(crc32(td));return Buffer.concat([len,td,cr]);}
const raw=Buffer.alloc(H*(1+W*3));for(let y=0;y<H;y++){raw[y*(1+W*3)]=0;px.subarray(y*W*3,(y+1)*W*3).forEach((v,i)=>raw[y*(1+W*3)+1+i]=v);}
const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(W,0);ihdr.writeUInt32BE(H,4);ihdr[8]=8;ihdr[9]=2;
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",ihdr),chunk("IDAT",zlib.deflateSync(raw,{level:9})),chunk("IEND",Buffer.alloc(0))]);
const dir=process.env.MAKEFUN_OUTPUT_DIR||"out";fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+"/entry.png",png);

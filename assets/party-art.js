/* Original, build-free crayon artwork for Eunse's first birthday.
   Each SVG is self-contained. All drawing IDs are namespaced by asset. */
(() => {
  'use strict';
  const C = { paper:'#fffdf9', pink:'#f1b5ca', blush:'#fbe7ee', ink:'#352c32', mint:'#bfdccd', butter:'#f1dfa8', lavender:'#d6c8e9', line:'#9e7385', berry:'#d9829f', green:'#95baa2' };
  const art = {};
  function tools(key, viewBox) {
    const ns = `eunse-${key}`;
    let seed = key.split('').reduce((s,c) => s + c.charCodeAt(0), 0) + 91;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    let grain = '';
    for (let i=0;i<130;i++) { const x=rand()*96, y=rand()*96, len=.5+rand()*4.1; grain += `M${x.toFixed(2)} ${y.toFixed(2)}l${len.toFixed(2)} ${(-len*.52).toFixed(2)} `; }
    const defs = `<defs><pattern id="${ns}-wax" width="96" height="96" patternUnits="userSpaceOnUse"><path d="${grain}" fill="none" stroke="${C.paper}" stroke-width="1.1" stroke-linecap="round" opacity=".58"/><path d="M-6 18l28-12M29 52l35-16M69 84l30-13M5 81l14-6M71 16l23-10" fill="none" stroke="${C.paper}" stroke-width=".8" opacity=".3"/></pattern><filter id="${ns}-edge" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".065" numOctaves="2" seed="${(seed%80)+1}" result="fuzz"/><feDisplacementMap in="SourceGraphic" in2="fuzz" scale=".78" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
    const shape = (d, fill, line=C.line, width=2.5, extra='') => `<g ${extra}><path d="${d}" fill="${fill}" stroke="${line}" stroke-width="${width}"/><path d="${d}" fill="url(#${ns}-wax)" stroke="none"/><path d="${d}" fill="none" stroke="${line}" stroke-width="${width*.48}" opacity=".28" transform="translate(.9 -.65)"/></g>`;
    const stroke = (d, color=C.line, width=2.5, opacity=1, extra='') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}" ${extra}/>`;
    const ellipse = (cx,cy,rx,ry,fill,line=C.line,width=2) => shape(`M${cx-rx} ${cy}a${rx} ${ry} 0 1 0 ${rx*2} 0a${rx} ${ry} 0 1 0 ${-rx*2} 0`,fill,line,width);
    const star = (x,y,r=13,color=C.butter) => shape(`M${x} ${y-r}L${x+r*.29} ${y-r*.26}L${x+r} ${y-r*.14}L${x+r*.47} ${y+r*.32}L${x+r*.61} ${y+r}L${x} ${y+r*.6}L${x-r*.61} ${y+r}L${x-r*.45} ${y+r*.29}L${x-r} ${y-r*.14}L${x-r*.29} ${y-r*.26}Z`,color,C.line,1.8);
    const svg = content => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${defs}<g filter="url(#${ns}-edge)">${content}</g></svg>`;
    return {shape,stroke,ellipse,star,svg};
  }
  {
    const {shape,stroke,svg}=tools('envelope-back','0 0 600 400');
    art.envelopeBack=svg(shape('M13 11Q151 4 300 9Q447 3 588 12L587 387Q301 396 13 388Z',C.pink,C.line,3.2)+shape('M25 25Q301 17 575 25L574 373Q300 380 25 373Z',C.blush,'#d59cb2',1.6)+stroke('M29 33Q300 23 568 32',C.paper,4,.8)+stroke('M17 380Q297 390 583 380','#bc8298',2,.4));
  }
  {
    const {shape,stroke,svg}=tools('envelope-front','0 0 600 400');
    art.envelopeFront=svg(shape('M12 12L300 215L588 12L588 388Q300 397 12 388Z','#f6c7d7',C.line,2.7)+shape('M12 14Q159 116 298 219L14 387Z','#f4bfd2',C.line,2.3)+shape('M588 14Q445 117 302 218L587 387Z','#f8cedd',C.line,2.3)+shape('M13 387Q148 279 300 185Q448 279 588 387Q300 397 13 387Z','#f8d4e1',C.line,2.4)+stroke('M31 381Q158 280 300 197Q433 279 569 380','#ffedf4',3,.9)+stroke('M32 347l39-25M48 358l44-28M484 352l42 27M496 339l46 31','#e7acc2',1.4,.52)+stroke('M139 348q34-5 57 2M410 349q28-4 50 2',C.paper,2.4,.7));
  }
  {
    const {shape,stroke,svg}=tools('envelope-flap','0 0 600 400');
    art.envelopeFlap=svg(shape('M13 10Q299 4 588 11Q449 116 311 219Q301 228 290 220Q154 121 13 10Z','#f9dce7',C.line,2.7)+stroke('M34 20Q158 112 300 211Q434 111 568 20','#fff4f7',3.1,.88)+stroke('M20 14Q299 9 580 14','#c58aa1',1.8,.5));
  }
  {
    const {shape,stroke,ellipse,svg}=tools('ribbon','0 0 340 240');
    art.ribbon=svg(shape('M150 108Q125 154 111 220L83 199L69 203Q93 145 143 99Z','#ecc0d2',C.line,2.6)+shape('M180 109Q208 150 247 207L222 204L209 221Q190 165 166 121Z','#f0b4cd',C.line,2.6)+shape('M167 106Q101 24 48 43Q13 60 44 103Q77 146 158 118Z',C.pink,C.line,2.9)+shape('M173 106Q238 22 290 44Q320 65 291 105Q258 144 180 119Z','#efbad1',C.line,2.9)+shape('M150 105Q107 71 65 70Q75 100 149 117Z','#dea1ba','#bb809a',1.8)+shape('M189 105Q237 70 277 70Q265 99 190 117Z','#e5a3bf','#bb809a',1.8)+stroke('M49 54Q90 40 144 93M289 53Q248 41 194 93','#fff0f6',5,.7)+stroke('M49 58Q89 48 141 96M289 58Q247 47 198 96','#fff0f6',1.9,.75)+shape('M150 95Q167 90 185 97L192 121Q170 135 146 121Z','#e7a9c2',C.line,2.6)+stroke('M157 99l-2 21M180 100l4 18','#ffebf4',3,.65)+stroke('M138 129Q115 166 104 193M188 136q19 33 35 61','#ffedf5',3,.8)+stroke('M123 149l-18 38M215 177l-21-33','#c38aa3',1.3,.48)+ellipse(168,112,5,3,'#f1b7ce','none',0));
  }
  {
    const {shape,stroke,ellipse,star,svg}=tools('garland','0 0 900 280');
    let s=stroke('M-18 38Q202 109 450 124Q697 125 918 34','#8a6d79',3.4)+stroke('M-17 42Q201 114 449 128Q700 129 918 38','#b28b9b',1.4,.5);
    const flags=[{x:39,y:56,a:17,c:C.pink},{x:135,y:84,a:11,c:C.butter},{x:231,y:105,a:6,c:C.mint},{x:326,y:117,a:3,c:C.lavender},{x:421,y:124,a:0,c:C.pink},{x:516,y:120,a:-4,c:C.butter},{x:611,y:108,a:-7,c:C.mint},{x:706,y:85,a:-12,c:C.lavender},{x:798,y:57,a:-18,c:C.pink}];
    flags.forEach((f,i)=>{s+=`<g transform="translate(${f.x} ${f.y}) rotate(${f.a} 30 0)">`+shape('M0 0Q29 5 60 0L32 92Q13 47 0 0Z',f.c,C.line,2)+stroke('M7 11Q29 15 53 10',C.paper,2,.75); if(i===3)s+=stroke('M17 34Q17 20 31 21Q45 23 43 38Q42 51 30 50Q16 48 17 34Z',C.ink,3.2,.75);else if(i===4)s+=stroke('M18 50L18 22L41 49L41 22',C.ink,3.2,.75);else if(i===5)s+=stroke('M42 23L20 23L20 49L41 49M21 36L36 35',C.ink,3.2,.75);else if(i%2===0){s+=ellipse(30,33,5,5,C.paper,'none',0)+ellipse(23,28,4,5,C.paper,'none',0)+ellipse(37,28,4,5,C.paper,'none',0)+ellipse(29,24,4,5,C.paper,'none',0)+ellipse(24,37,4,5,C.paper,'none',0)+ellipse(36,37,4,5,C.paper,'none',0)+ellipse(30,31,3.3,3.3,C.butter,'none',0)}else s+=star(30,34,11,C.paper);s+='</g>'});
    s+=stroke('M23 53Q0 4 20 11Q42 15 23 53Q54 17 66 36Q58 55 23 53M23 53L11 92M23 53L36 91',C.berry,4,.86)+stroke('M873 47Q850 2 872 10Q894 15 873 47Q905 11 915 29Q910 49 873 47M873 47L861 87M873 47L887 85',C.berry,4,.86);
    s+=star(91,181,9,C.butter)+star(754,198,11,C.blush)+stroke('M157 211q-9 4-6 11q4 7 13 0M672 213q11-7 14 1q3 8-9 13',C.berry,2.4,.55);
    art.garland=svg(s);
  }
  function balloon(key,color,kind) {
    const {shape,stroke,ellipse,svg}=tools(key,'0 0 180 400');
    const body=kind==='heart'?'M89 48Q52-4 24 36Q-7 81 31 130L88 198Q137 152 162 106Q186 59 154 31Q122 8 89 48Z':kind==='round'?'M91 16Q25 15 14 82Q7 147 88 196Q153 160 165 99Q176 27 112 18Q100 15 91 16Z':'M92 12Q29 8 18 75Q6 143 89 204Q154 162 162 97Q167 29 111 15Q103 13 92 12Z';
    let s=stroke('M90 199Q62 246 91 281Q122 317 86 395','#a18a93',1.7,.84)+stroke('M92 208Q70 246 95 279','#cfbcc5',1,.55)+shape(body,color,C.line,2.9)+shape('M89 192L81 211Q88 215 98 210Z',color,C.line,2)+stroke(kind==='heart'?'M32 45Q17 72 33 103':'M37 51Q22 72 29 100',C.paper,7,.67)+stroke(kind==='heart'?'M37 46Q25 68 35 86':'M43 44Q29 63 33 82',C.paper,2.4,.85)+stroke('M123 159q12-13 18-28',C.line,2,.18)+stroke('M86 213Q64 200 66 215Q68 227 86 215Q112 197 111 214Q107 228 89 215M86 218l-8 20M94 218l11 19',C.berry,2.5,.8)+ellipse(46,112,3,6,C.paper,'none',0);
    return svg(s);
  }
  art.balloonPink=balloon('balloon-pink',C.pink,'heart');
  art.balloonMint=balloon('balloon-mint',C.mint,'round');
  art.balloonLavender=balloon('balloon-lavender',C.lavender,'oval');
  {
    const {shape,stroke,ellipse,star,svg}=tools('cake','0 0 520 430');
    let s=ellipse(260,399,178,12,'#eadce0','none',0);
    // The stand is drawn first so the cake rests on it.
    s+=shape('M237 335Q249 365 238 381L214 391Q259 402 304 391L282 381Q270 359 283 335Z','#bfd6cd','#8ca59a',2.3)+stroke('M246 352Q253 369 247 379','#eaf5ec',4,.8)+ellipse(260,342,187,24,'#dce9df','#92aa9c',2.5)+shape('M74 340Q260 374 447 340L445 352Q260 387 76 352Z','#bfd9ca','#92aa9c',2.1)+stroke('M89 351Q259 382 434 350','#f4f7ed',3,.65);
    // Lower pink cake, uneven pastel-wax stripes and cream icing.
    s+=shape('M108 235Q260 258 412 235L412 323Q260 357 108 323Z','#ecc0d3',C.line,2.8);
    [126,162,198,234,270,306,342,378].forEach((x,i)=>{s+=shape(`M${x} 245q8 2 15 2L${x+14} ${334+(i>4?-2:0)}l-14-3Z`,i%2?'#f5d1df':'#e8afc8','none',0)});
    s+=ellipse(260,235,152,33,'#fff5f3',C.line,2.4)+shape('M108 235Q121 252 136 250Q146 270 163 254Q174 278 191 258Q205 280 222 259Q239 281 255 262Q272 283 289 260Q309 281 324 258Q344 277 356 255Q376 270 385 249Q401 252 412 235L411 252Q398 265 385 261Q370 282 355 268Q338 291 321 272Q303 293 286 276Q268 294 253 277Q236 291 219 274Q204 289 189 269Q173 285 158 267Q142 276 133 261Q117 263 108 251Z','#fff9f5',C.line,1.6);
    // Upper tier, soft butter crayon with scalloped cream.
    s+=shape('M158 149Q259 169 365 149L365 226Q260 252 158 226Z',C.butter,C.line,2.7)+stroke('M174 174v46M190 180l1 46M207 183v47M325 181v46M343 175v48','#fff5cf',6,.65)+ellipse(261,148,104,25,'#fff9ec',C.line,2.3)+shape('M158 149Q172 161 186 158Q194 177 209 164Q219 183 235 166Q252 185 265 169Q282 183 294 166Q308 181 322 162Q338 175 344 158Q356 161 365 149L365 166Q353 176 344 170Q334 186 320 175Q306 190 293 180Q281 195 263 181Q249 196 233 179Q218 194 206 176Q189 187 182 173Q170 177 158 165Z','#fffdf9',C.line,1.7);
    // Little hand-piped dots.
    [[179,211],[211,219],[245,222],[278,221],[311,218],[344,211]].forEach(p=>{s+=ellipse(p[0],p[1],4.4,5,'#f7f6e6','#e7d6ad',1)});
    [[129,315],[162,324],[197,331],[233,335],[268,335],[304,332],[341,327],[380,317]].forEach(p=>{s+=ellipse(p[0],p[1],5.5,4.8,'#fff5f6','#d4a5ba',1.1)});
    // Number-one candle, flame, and small crayon light rays.
    s+=shape('M242 85L259 72L276 73L275 135L287 135L287 148L237 148L237 135L250 135L251 91L242 97Z','#f0b1c8',C.line,2.1)+stroke('M265 82l-1 53','#ffe7ef',4,.8)+stroke('M263 72l1-11','#6c5863',2.1)+shape('M264 29Q282 48 270 61Q254 68 251 53Q251 42 264 29Z','#f3dea1','#c8ad75',1.8)+shape('M264 44Q270 52 265 58Q259 58 260 53Z','#fff8d7','none',0)+stroke('M237 39l-8-7M288 42l9-6M265 16v-6','#ddbb81',2.6,.75);
    function strawberry(x,y,rot=0) {return `<g transform="translate(${x} ${y}) rotate(${rot})">`+shape('M-12 1Q-14-13 0-13Q15-14 13 1Q9 13 0 20Q-9 13-12 1Z','#da8da4','#b46f88',1.8)+shape('M0-13L-12-18L-7-10L-16-10L-5-5L0-10L8-4L5-12L14-15L3-16L0-23Z','#a5c3a9','#8ea68f',1.4)+stroke('M-7-2l1 3M4-3l1 3M0 6l1 3','#ffe5c5',1.6,.95)+'</g>'}
    s+=strawberry(183,139,-14)+strawberry(338,140,18)+strawberry(126,227,-18)+strawberry(394,226,17);
    // Crayon flowers beside the cake stand.
    s+=stroke('M64 366q-18-22-16-44M454 366q15-23 12-47','#a5bba0',2.5,.8)+ellipse(45,330,9,5,'#d6e3cf','none',0)+ellipse(56,345,10,5,'#c4d6bd','none',0)+ellipse(475,333,10,5,'#c4d6bd','none',0)+star(69,193,12,C.lavender)+star(449,171,10,C.butter);
    art.cake=svg(s);
  }
  {
    const {shape,stroke,svg}=tools('gift-back','0 0 600 440');
    art.giftBack=svg(shape('M36 204Q298 160 565 205L565 403L34 405Z','#ebbacd',C.line,3)+shape('M36 204L300 143L565 205L300 283Z','#dba6bc',C.line,2.7)+shape('M56 204L300 157L545 205L300 267Z','#eac3d4','#ba8b9e',1.6)+stroke('M71 207Q298 162 528 208','#f9deea',4,.72)+shape('M37 205L35 402L73 389L74 218Z','#f2c9da',C.line,2)+shape('M565 205L565 403L527 391L528 217Z','#e5aec5',C.line,2));
  }
  {
    const {shape,stroke,ellipse,svg}=tools('gift-front','0 0 600 440');
    let s=shape('M35 261Q160 293 300 307Q435 293 565 261L561 412Q435 437 300 438Q162 436 39 411Z','#f2c0d4',C.line,3);
    s+=shape('M35 261Q164 292 300 307L300 438Q159 435 39 411Z','#f3c8d9','#b98a9f',1.8)+shape('M300 307Q437 291 565 261L561 412Q435 438 300 438Z','#eab5cc','#b98a9f',1.8);
    s+=shape('M275 304L302 307L328 303L328 436L277 437Z','#fff0e8','#c99ba8',1.5)+stroke('M288 311L289 429','#f5dacd',3,.8)+stroke('M317 310l1 118','#f5dacd',3,.8);
    for(let y=324;y<405;y+=33){for(let x=82;x<535;x+=60){if(x>260&&x<345)continue;s+=ellipse(x+(y%3)*4,y+(x>300?-5:0),3.5,3.5,'#fff2f6','none',0)}}
    s+=stroke('M48 398Q174 428 299 428Q430 428 551 400','#ffeaf3',3.6,.75)+stroke('M46 271Q165 302 270 310M337 310Q443 297 555 271','#ffe8f0',2.3,.73);
    art.giftFront=svg(s);
  }
  {
    const {shape,stroke,svg}=tools('gift-lid','0 0 600 440');
    let s=shape('M35 69L299 17L563 69L562 116L301 173L35 115Z','#f0b7ce',C.line,3)+shape('M35 69L299 17L563 69L301 127Z','#f8cede',C.line,2.2)+shape('M35 69L301 127L562 69L561 115L301 173L35 115Z','#e6a5bf',C.line,2.3)+shape('M273 23L299 17L328 23L329 122L302 128L275 121Z','#fff2e8','#c29aa5',1.5)+shape('M273 122L302 128L329 122L329 167L302 173L274 167Z','#f9e7df','#c29aa5',1.4)+stroke('M49 78L300 136L548 79','#f8d8e7',3.2,.8);
    s+=shape('M298 58Q233-9 204 19Q193 46 279 72Z','#fff0e8','#bb8e9e',2.4)+shape('M305 58Q367-11 396 20Q408 49 325 72Z','#fff0e8','#bb8e9e',2.4)+shape('M290 53Q302 47 315 54L324 73Q302 83 282 72Z','#f7dacf','#bb8e9e',2)+stroke('M213 26Q240 16 279 57M388 26Q360 16 326 57','#f0cfbf',3,.8)+shape('M284 69L253 108L271 101L281 111L302 78Z','#fff0e8','#bb8e9e',1.8)+shape('M318 68L348 105L332 100L324 111L307 78Z','#fff0e8','#bb8e9e',1.8);
    art.giftLid=svg(s);
  }
  {
    const {shape,stroke,ellipse,star,svg}=tools('party-popper','0 0 240 280');
    // Tilted hand-drawn opening on the party horn.
    let s=shape('M45 239L78 127L158 181Z',C.butter,C.line,3)+shape('M55 202L67 164L129 190L97 213Z',C.pink,C.line,1.4)+shape('M45 239L55 202L82 222Z',C.lavender,C.line,1.3)+shape('M78 127Q94 113 130 139Q164 164 158 181Q144 197 105 166Q76 144 78 127Z','#ddb1c6',C.line,2.6)+shape('M86 130Q99 126 125 145Q151 164 151 175Q139 180 111 159Q87 143 86 130Z','#bf8ca5','#a7788e',1.8)+stroke('M53 226L77 146','#fff4d9',3,.75);
    s+=stroke('M132 111Q114 92 128 78Q142 69 130 55M164 123Q190 112 183 92Q177 80 192 73M102 104Q85 80 93 66',C.berry,4.5,.86)+stroke('M149 96Q153 74 163 59',C.mint,5.5,.95)+shape('M194 42L207 44L204 59L192 56Z',C.lavender,'none',0)+shape('M74 38L87 31L93 40L80 48Z',C.pink,'none',0)+star(151,29,11,C.butter)+star(207,104,10,C.mint)+ellipse(107,32,4,6,C.mint,'none',0)+ellipse(205,155,5,5,C.pink,'none',0)+shape('M163 15L170 14L174 28L167 30Z',C.lavender,'none',0)+shape('M47 94L61 91L64 99L50 104Z',C.butter,'none',0);
    art.partyPopper=svg(s);
  }
  window.PartyArt = Object.freeze(art);
})();

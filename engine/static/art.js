// Local artwork, 100 × 80 view box. Exterior paths also drive the etched action symbols.
const BLACK='#100e19', WHITE='#fffef6';
const shape={
 Shooter:'M5 20L24 19 30 15 48 16 53 23 88 25 88 21 96 21 96 40 87 41 87 37 61 39 55 47 41 47 38 65 20 62 25 42 11 42 11 36 4 35Z',
 Blaster:'M4 24L29 21 37 24 43 17 88 13 95 17 98 44 88 49 44 46 34 41 32 47 25 65 10 62 17 42 5 39Z',
 Roller:'M4 9H89V13L97 17V41L61 43 56 50 53 70 39 70 43 46 52 37 90 36 90 27 86 27V32H4Z',
 Charger:'M2 27L26 26 32 20 51 20 58 26 86 28 88 25 98 25 98 38 55 38 47 42 31 43 27 60 15 58 19 40 4 44Z',
 Slosher:'M12 20L77 12 90 19 87 30 80 32 73 66 32 70 21 56 20 36 13 34Z',
 Spinner:'M6 27L18 13 36 15 42 22 47 22 49 17 59 18 60 25 95 24 97 48 57 47 53 54 37 55 34 65 18 64 19 53 5 49Z',
 Maneuver:'M36 9H94V25L72 29 66 48 53 46 56 30 38 30Z M6 33H51L50 50 35 53 29 72 14 69 18 53 7 51Z',
 Brush:'M4 58L52 28 61 17 78 8 98 32 72 44 59 40 14 69Z',
 Shelter:'M4 42L12 26Q32 6 49 11Q77 5 97 42L77 37 64 46 57 44 47 70 37 66 45 43 32 46 22 38Z',
 Stringer:'M22 3L47 8 57 24 69 30 74 24 95 35 75 49 68 43 59 50 49 71 23 77 20 69 39 59 45 44 10 46 9 33 44 33 37 18 20 11Z',
 Saber:'M4 55L26 44 23 36 30 32 36 35 78 9 98 10 92 28 46 51 45 58 36 61 32 56 11 70Z'
};
const special={
SpUltraShot:'M16 20H39V48L33 52V61H21V52L16 48Z M42 10H64V41L59 45V57H47V45L42 41Z M68 19H90V48L85 52V61H73V52L68 48Z M28 62H75V71H28Z',
SpBlower:'M8 8L41 23V35H63V11H91V62H65V47H53V70H38V49H30V61L9 70Z',
SpCastle:'M48 4L76 18 94 50 74 46 80 68 62 62 51 73 38 64 22 69 28 45 6 50 24 18Z',
SpChariot:'M7 9L25 16 30 8 36 28 29 39 39 41 42 15 58 15 61 41 71 39 64 28 70 8 75 16 93 9 91 36 78 52 95 68 71 64 50 72 29 64 5 68 22 52 9 36Z',
SpChimney:'M9 18L41 8 45 20H56L60 8 91 18V62L63 68 57 49H43L37 68 9 62Z',
SpEnergyStand:'M16 16L25 7H75L85 16 80 22 76 65 62 73H35L22 67 20 22Z',
SpFirework:'M17 20L28 8 40 21 34 39 21 42Z M53 11L75 3 86 22 71 35 55 31Z M31 48L57 39 72 55 64 71 38 71Z',
SpGreatBarrier:'M5 58Q6 20 42 13L49 4 58 13Q95 19 95 58L64 64 60 74H40L36 64Z',
SpInkStorm:'M24 49C0 48 6 16 27 20C35 0 68 0 74 21C100 17 100 51 76 49L66 69 60 69 62 49H47L37 73H30L33 49Z',
SpJetpack:'M12 10H35L43 29H56L65 10H88V52H77L74 73 64 52H56L51 59 42 52H35L25 73 21 52H12Z',
SpMicroLaser:'M5 27L14 10 34 7 47 24 36 45 14 45Z M49 24L62 7 85 11 95 30 82 44 60 45Z M31 60L41 38 61 38 72 62 52 76Z',
SpMultiMissile:'M13 19L28 5 44 19V65L27 74 12 65Z M57 19L73 5 88 19V65L73 74 56 65Z',
SpNiceBall:'M7 44L19 32 16 12 34 17 50 3 67 17 91 12 81 32 95 48 72 51 68 69 48 74 29 66 24 51Z',
SpPogo:'M9 52L8 22 21 20 25 8 58 9 66 26 80 22 91 36 69 59 61 71 27 71Z',
SpShockSonar:'M39 7H61L68 22 61 47Q106 54 85 66Q52 80 12 65Q0 51 39 47L32 22Z',
SpSkewer:'M3 34L24 37 39 27 34 6 61 22Q88 23 97 46L83 60 54 61 38 72 39 56 21 51 7 62Z',
SpSuperHook:'M6 39L39 29 38 9 53 13 60 27 76 7 89 15 77 33 92 42 81 55 62 49 52 72 34 70 35 51 6 56Z',
SpTripleTornado:'M10 8L91 10 83 25 62 30 75 39 59 48 62 60 39 74 38 58 23 46 31 39 11 26Z',
SpUltraStamp:'M8 11H87L94 18V43L85 50H60L56 74H40L39 50H8Z'};
const subshape={
Bomb_Splash:'M49 7L90 67H9Z M49 28L31 57H68Z',Bomb_Suction:'M33 6H67V13H76V47H55V57L80 68H20L45 57V47H24V13H33Z',
Bomb_Quick:'M27 15L44 19 60 7 64 22C97 39 77 73 50 72C20 71 7 39 35 23Z',Bomb_Fizzy:'M28 9H71V16L66 20 74 29V64L67 71H28L24 64V30L34 18Z',
Bomb_Curling:'M6 43L26 29H40V14H64V29L93 42 90 63H9Z',Bomb_Torpedo:'M5 34L24 38 46 15Q83 7 96 31L67 57 42 55 22 68Z',Bomb_Robot:'M14 41L21 16 43 12 47 2H54L59 12 79 16 88 41 74 48V60L86 67 58 70 53 47H45L38 70 11 67 26 59V48Z',
Beacon:'M12 8H22L39 31H61L78 8H88L72 42 58 49 70 71H31L41 49 27 42Z',LineMarker:'M6 58L61 16 93 8 83 32 24 70Z',PointSensor:'M8 40L29 9H70L91 40 71 70H28Z M29 40L41 25H59L70 40 59 55H41Z',
PoisonMist:'M22 24L41 19 43 6H59V20L78 25 87 63 68 71H32L13 63Z',Shield:'M5 7H95V27H84V65H74V27H56V72H44V27H24V65H14V27H5Z',
Sprinkler:'M4 18L14 9 25 23H75L86 9 96 18 82 39H58V53L72 69H28L42 53V39H18Z',Trap:'M9 53L18 28H40V8H60V28H82L92 53 76 68H24Z'};
function form(k){
 if(special[k]||subshape[k])return special[k]||subshape[k];
 let type=k.split('_')[0],o=shape[type]||shape.Shooter;
 if(k.includes('Scope'))o+=' M37 18V8H72V18Z';
 if(/Pencil|Light_0/.test(k)&&type==='Charger')o='M1 33L19 26 86 27 98 34 84 42 34 42 29 59 18 56 20 42H1Z';
 if(type==='Shooter'&&/Heavy|Gravity|Long|QuickLong/.test(k))o='M4 16H45L52 26H94V45H60V54H43L38 67H19L23 48H4Z';
 if(type==='Shooter'&&/QuickMiddle/.test(k))o='M6 22H96V37L46 39 39 48 32 68 15 62 24 39H6Z';
 if(type==='Shooter'&&/Precision|Short/.test(k))o='M4 30L18 24 28 28 39 22 58 27 63 14 85 16 87 24 95 25 95 45 80 47 72 42 56 45 52 51 41 51 34 66 20 62 23 45 6 43Z';
 return o
}
function parts(k,color='#50d6cf'){
 let id=KITS[k]?.[4]||0,tp=k.split('_')[0],ink=BLACK,ice='#e8f3ee',metal='#9197a8',secondary=['#f56b42','#ef486f','#aed94b','#83cdef','#fbaf26','#edeee9'][id%6],v=KITS[k]?.[5]||[];
 let outer=form(k),a=[[outer,subshape[k]?ink:ice,ink,4]];
 function add(path,fill=color,line=2){a.push([path,fill,ink,line])}
 if(subshape[k])return a;
 if(special[k]){
 if(k==='SpUltraShot')for(let i=0;i<3;i++){
 let x=16+26*i,y=i===1?10:20;add('M'+x+' '+y+'h22v11h-22Z',color);add('M'+x+' '+(y+22)+'h22v10h-22Z','#3e4252')
 }else{add('M31 34L49 22 65 35 53 51 35 47Z',color);add('M39 34L49 28 55 34 47 40Z',ice,0)}
 return a}
 if(tp==='Roller'){add('M5 10H87V30H5Z');add('M9 12H85V18H9Z',ice,0);add('M6 10H14V31H6Z M80 10H87V31H80Z',metal);add('M42 48H55L52 69H40Z',secondary)}
 else if(tp==='Maneuver'){add('M38 10H61V26H38Z M8 35H29V50H8Z');add('M63 12H89V17H63Z M32 37H48V42H32Z',secondary,0)}
 else if(tp==='Brush'){add('M63 19L79 9 97 32 76 42Z');add('M51 29L63 18 76 42 60 40Z',metal);add('M6 59L24 49 32 59 14 68Z',secondary)}
 else if(tp==='Slosher'){add('M26 36L79 29 72 64 34 67Z');add('M14 22L76 14 89 21 28 29Z',ink);add('M35 38L54 36 52 60 39 61Z',secondary)}
 else if(tp==='Stringer'){add('M25 5L45 10 55 28 46 30 37 17 24 11Z M48 44L58 49 47 68 24 75 23 69 40 59Z');add('M15 35H79V42H15Z',metal)}
 else if(tp==='Saber'){add('M39 38L81 11 95 11 79 26 44 46Z');add('M6 56L26 46 32 55 12 67Z',secondary)}
 else if(tp==='Shelter'){add('M9 38Q26 5 49 13L33 43 22 36Z M54 13Q77 12 93 39L76 35 65 43Z');add('M47 21H55L57 41H43Z',secondary)}
 else if(tp==='Spinner'){add('M7 28L19 14 34 17 40 26 35 48 9 48Z');add('M48 23H58V50H48Z M77 25H84V46H77Z',secondary);add('M59 30H95V35H59Z M59 39H95V43H59Z',metal)}
 else if(tp==='Charger'){add('M9 29L39 26 43 35 8 39Z');add('M56 28H90V36H56Z',metal);add('M29 26H46V34H29Z',secondary)}
 else if(tp==='Blaster'){add('M45 19L87 16 89 46 45 44Z');add('M80 16H91L94 45H82Z',metal);add('M8 26L26 24 23 39H7Z',secondary)}
 else{let b=32+(v[0]||33)*.16;add('M9 25H'+b+'L36 40 9 38Z');add('M51 28H88V36H51Z',metal);add('M75 25H90V39H75Z',secondary);add('M23 46H35L31 60 20 58Z',ink)}
 if(KITS[k]){
 let x=tp==='Maneuver'?46:tp==='Roller'?25:tp==='Brush'?74:tp==='Shelter'?47:tp==='Stringer'?49:tp==='Saber'?60:tp==='Slosher'?47:tp==='Spinner'?18:tp==='Charger'?33:tp==='Blaster'?59:27;
 let y=tp==='Maneuver'?17:tp==='Roller'?21:tp==='Slosher'?45:tp==='Shelter'?27:tp==='Brush'?26:tp==='Saber'?32:32;
 let tag=k.split('_').at(-1),vv=['00','01','02','S','H','O','Oct'].indexOf(tag);
 let detail=['l5 -4 5 4 -5 4Z','h11l-3 5H'+(x-5)+'Z','l4 -4 4 4 -4 5Z','h10v6h-10Z','l3 -6 7 6 -2 3H'+(x-5)+'Z','a5 5 0 1 0 10 0a5 5 0 1 0 -10 0','l10 -4 -2 9Z'][vv]||'h8v4h-8Z'
 add('M'+(x-5)+' '+y+detail,['#fffde8','#fc568c','#6cfedf','#fca652','#ffe438','#ffffff','#ff383f'][vv]||ice,1.7)
 }
 return a
}
function svgArt(k){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80" width="300" height="240">'+parts(k,['#ffa039','#e85098','#52cec9','#81a6ff','#f1e623'][(KITS[k]?.[4]||2)%5]).map(([d,f,l,w])=>'<path d="'+d+'" fill="'+f+'" stroke="'+(w?l:'none')+'" stroke-width="'+w+'" stroke-linejoin="round" fill-rule="evenodd"/>').join('')+'</svg>'}

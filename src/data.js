// 时间为原型估算；轨道速度、半径和倾角可在这里调整。
export const settings={total:120,accent:'#3e9fe8',clockHeight:175,floatDistance:4,orbitSpeed:.00012,orbitRadiusX:.40,orbitRadiusY:.34,tilt:.55,clockScale:1.22,parallax:12,depthSpread:.12,autoStepSeconds:8,visualGain:1.8};
export const objects=[
{name:'油锅',en:'DEEP FRYING',stage:'油锅炸制',start:90,end:100,image:'deep-fry.png',sound:'油锅炸制.mp3'},
{name:'竹蒸笼',en:'BAMBOO STEAMER',stage:'蒸制',start:90,end:100,image:'带盖蒸笼.png',sound:'蒸汽.wav'},
{name:'菜刀',en:'CLEAVER',stage:'切配食材',start:25,end:35,image:'菜刀.png',sound:'快速切.wav'},
{name:'洗菜',en:'WASHING',stage:'清洗食材',start:20,end:25,image:'../reference/wash.png',sound:'洗菜.mp3'},
{name:'调料',en:'SEASONING',stage:'调料罐',start:45,end:65,image:'../reference/spices.png',sound:'调料罐.aiff'},
{name:'拍蒜',en:'GARLIC',stage:'拍蒜',start:25,end:35,image:'../reference/garlic.png',sound:'拍蒜.wav',loop:false},
{name:'石臼',en:'MORTAR',stage:'捣蒜',start:25,end:35,image:'mortar.png',sound:'捣蒜.wav',offset:3,fadeIn:.15},
{name:'揉面',en:'KNEADING',stage:'揉制面团',start:35,end:45,image:'kneading.png',sound:'揉面.mp3'},
{name:'饺子',en:'DUMPLING',stage:'吃饺子',start:100,end:120,image:'renyili.png',sound:'咀嚼.flac'},
{name:'买菜',en:'MARKET',stage:'食材采购',start:0,end:20,image:'../reference/market.png',sound:'集市（清晰中文）.mp3',offset:30,fadeIn:1.5},
{name:'和面',en:'MAKING DOUGH',stage:'打开面粉袋 · 浇水 · 揉面',start:35,end:45,image:'flour-bag.png',sequence:[{sound:'面粉袋打开.mp3'},{sound:'倒热水.wav'},{sound:'揉面.mp3'}]},
{name:'沸水',en:'BOILING',stage:'沸水冒泡',start:90,end:100,image:'../reference/boil.jpg',sound:'沸水冒泡.mp3'},
{name:'擀面杖',en:'ROLLING PIN',stage:'擀制面皮',start:65,end:75,image:'rolling.png',sound:'擀面杖滚动.mp3'},
{name:'馅料',en:'FILLING',stage:'搅拌馅料',start:45,end:65,image:'filling.png',sound:'搅拌馅料.mp3'},
{name:'剁肉',en:'CHOPPING',stage:'剁肉',start:25,end:35,image:'../reference/chop.jpg',sound:'快速切.wav'},
{name:'煎锅',en:'FRYING PAN',stage:'煎制',start:90,end:100,image:'../reference/fry.jpg',sound:'平底锅煎制.wav'},
{name:'包制',en:'FOLDING',stage:'包饺子',start:75,end:90,image:'包虾饺.png',sound:'揉面.mp3',loop:false,provisional:true},
{name:'面团',en:'DOUGH',stage:'摔打面团',start:35,end:45,image:'whole-dough.png',sound:'摔打面团.flac',loop:false}
];

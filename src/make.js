const wrappers=[{name:'水晶薄皮',image:'crystal-cutout.png',note:'清透柔韧的面皮'},{name:'小麦面皮',image:'whole-dough.png',note:'以小麦面团制作的面皮'},{name:'米制面皮',image:'粉1.png',note:'以米粉为灵感的选择'}];
const fillings=[{name:'白菜猪肉馅',image:'filling.png',note:'蔬菜与肉馅的组合'},{name:'鲜虾馅',image:'虾仁.png',note:'鲜虾的清甜风味'},{name:'蔬菜馅',image:'washing.png',note:'以蔬菜为主的组合'}];
const wheels=[{el:document.querySelector('#wrapperWheel'),items:wrappers,index:0},{el:document.querySelector('#fillingWheel'),items:fillings,index:0}];

// Initial selections follow the recipe estimates in each dumpling archive.
const archiveRecipes={
'三河米饺':['米制面皮','五花肉、豆腐干馅'],'回宝珍饺子':['小麦面皮','牛肉蔬菜馅'],'太极水饺':['小麦面皮','猪肉鸡肉馅'],'户县辣子疙瘩':['小麦面皮','小白菜虾米馅'],'沙木波萨':['小麦面皮','羊肉米饭馅'],'清明艾饺':['米制面皮','糖馅'],'潮汕鱼饺':['鱼肉皮','猪肉荸荠馅'],'王麻子锅贴':['小麦面皮','五花肉蔬菜馅'],'老蔡记蒸饺':['小麦面皮','猪肉馅'],'苏州圆笼蟹黄蒸饺':['小麦面皮','蟹黄馅'],'荔浦芋角':['芋头面皮','猪肉鸡肉馅'],'蓬莱鱼馅水饺':['小麦面皮','鱼肉韭菜馅'],'薄皮鲜虾饺':['水晶薄皮','虾肉笋馅'],'西安饺子宴':['小麦面皮','鱼肉青笋香菇馅'],'认一力蒸饺':['小麦面皮','羊肉白菜馅'],'钟水饺':['小麦面皮','猪肉馅']};
const ingredientImages={'回宝珍饺子':['ingredient-beef-ref.png','牛肉为主要食材示意'],'三河米饺':['ingredient-pork-ref.png','五花肉为配方食材示意'],'太极水饺':['猪肉.png','猪肉为主要食材示意'],'户县辣子疙瘩':['washing.png','蔬菜为主要食材示意'],'沙木波萨':['ingredient-lamb-ref.png','羊肉为主要食材示意'],'清明艾饺':['ingredient-sugar.png','糖为配方食材示意'],'潮汕鱼饺':['猪肉.png','猪肉为主要食材示意'],'王麻子锅贴':['ingredient-pork-ref.png','五花肉为主要食材示意'],'老蔡记蒸饺':['猪肉.png','猪肉为主要食材示意'],'苏州圆笼蟹黄蒸饺':['ingredient-crab.png','蟹黄为主要食材示意'],'荔浦芋角':['猪肉.png','猪肉为主要食材示意'],'蓬莱鱼馅水饺':['ingredient-fish.png','鱼肉为主要食材示意'],'薄皮鲜虾饺':['虾仁.png','虾仁为主要食材示意'],'西安饺子宴':['ingredient-fish.png','鱼肉为配方食材示意'],'认一力蒸饺':['ingredient-lamb-ref.png','羊肉为主要食材示意'],'钟水饺':['猪肉.png','猪肉为主要食材示意']};
// All recipes share one complete selection; opening an archive selects its own pair.
for(const [dumpling,[wrapper,filling]] of Object.entries(archiveRecipes)){
  if(!wrappers.some(item=>item.name===wrapper))wrappers.push({name:wrapper,image:wrapper==='鱼肉皮'?'fish-dough-ref.png':wrapper==='芋头面皮'?'taro-dough-ref.png':'',note:wrapper==='鱼肉皮'?'鱼肉面团示意':'面皮素材待补充'});
  if(!fillings.some(item=>item.name===filling)){const visual=ingredientImages[dumpling];fillings.push({name:filling,image:visual?.[0]||'',note:visual?.[1]||'暂无对应食材图片 · 示意'})}
}
const archivedName=sessionStorage.getItem('jiaoziSelected'),recipe=archiveRecipes[archivedName];
if(recipe){wheels[0].index=wrappers.findIndex(item=>item.name===recipe[0]);wheels[1].index=fillings.findIndex(item=>item.name===recipe[1]);document.querySelector('.headline h1').textContent=archivedName;document.querySelector('.headline p').textContent='自由组合面皮与馅料，制作属于自己的饺子。'}

function render(){for(const wheel of wheels){wheel.el.innerHTML='';for(let d=-1;d<=1;d++){let idx=(wheel.index+d+wheel.items.length)%wheel.items.length,item=wheel.items[idx],b=document.createElement('button');b.className='choice pos'+(d+1);b.setAttribute('aria-label',item.name);b.innerHTML=`<span class="dot"></span>${item.image?`<img src="./assets/images/${encodeURIComponent(item.image)}" alt="">`:'<span class="ingredient-missing">素材待补充</span>'}<span class="label"><b>${item.name}</b><small>${item.note}</small></span>`;b.onclick=()=>{wheel.index=idx;render()};wheel.el.append(b)}}document.querySelector('#result').textContent=wrappers[wheels[0].index].name+' × '+fillings[wheels[1].index].name}
for(const wheel of wheels){let last=0;wheel.el.addEventListener('wheel',e=>{e.preventDefault();if(Date.now()-last<350)return;last=Date.now();wheel.index=(wheel.index+(e.deltaY>0?1:-1)+wheel.items.length)%wheel.items.length;render()},{passive:false})}render();

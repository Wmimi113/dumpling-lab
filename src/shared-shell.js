(() => {
  const script = document.currentScript;
  const root = new URL('../', script.src);
  const pages = [
    ['饺响乐章', 'index.html'],
    ['饺子家族', 'family.html'],
    ['饺友闲谈', 'talk.html'],
    ['包个饺子', 'make.html', true],
    ['热量对比', 'calorie/index.html', true]
  ];
  const params = new URLSearchParams(location.search);
  if (params.has('embedded')) {
    // User gestures inside the embedded page can unlock the shell's audio as well.
    const unlock = () => window.parent.jiaoziBackground?.start();
    document.addEventListener('pointerdown', unlock, {capture:true});
    document.addEventListener('keydown', unlock, {capture:true});
    const style = document.createElement('style');
    style.textContent = '.responsive-header, body > .site-header, main > header {visibility:hidden!important;pointer-events:none!important}';
    document.head.append(style);
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
      const url = new URL(link.href, location.href);
      const match = pages.find(([, path]) => new URL(path, root).pathname === url.pathname);
      if (match && window.parent !== window) {
        event.preventDefault();
        window.parent.postMessage({type:'jiaozitime:navigate', path:match[1]}, location.origin);
      }
    });
    return;
  }
  document.addEventListener('DOMContentLoaded', () => {
    const bgm = new Audio(new URL('assets/audio/bgm-house.mp3', root).href);
    bgm.loop = true; bgm.preload = 'auto';
    const bgmLevel = 0.35, duckedLevel = 0.025, fadeDownMs = 600, fadeUpMs = 900;
    let fadeFrame = 0, ducked = false, context, gain, bgmAnalyser;
    function setupAudio(){
      if(context)return;
      try{context=new AudioContext();gain=context.createGain();gain.gain.value=ducked?duckedLevel:bgmLevel;bgmAnalyser=context.createAnalyser();bgmAnalyser.fftSize=256;bgmAnalyser.smoothingTimeConstant=.7;context.createMediaElementSource(bgm).connect(gain).connect(bgmAnalyser).connect(context.destination);bgm.volume=1}catch(error){context=null;gain=null;bgm.volume=ducked?duckedLevel:bgmLevel}
    }
    function fadeTo(target,duration){
      if(gain&&context){const now=context.currentTime;gain.gain.cancelScheduledValues(now);gain.gain.setValueAtTime(gain.gain.value,now);gain.gain.linearRampToValueAtTime(target,now+duration/1000);return}
      cancelAnimationFrame(fadeFrame);const initial=bgm.volume,started=performance.now();
      function tick(now){const t=Math.min(1,(now-started)/duration);bgm.volume=Math.max(0,Math.min(1,initial+(target-initial)*t));if(t<1)fadeFrame=requestAnimationFrame(tick)}requestAnimationFrame(tick);
    }
    function startBgm(){setupAudio();if(context?.state==='suspended')context.resume().catch(()=>{});if(bgm.paused)bgm.play().catch(()=>{})}
    bgm.volume=bgmLevel;
    window.jiaoziBackground={start:startBgm,getSpectrum(target){if(!bgmAnalyser||bgm.paused){target.fill(0);return}bgmAnalyser.getByteFrequencyData(target)},duck(){ducked=true;startBgm();fadeTo(duckedLevel,fadeDownMs)},restore(){if(!ducked)return;ducked=false;startBgm();fadeTo(bgmLevel,fadeUpMs)}};
    document.addEventListener('pointerdown',startBgm,{capture:true});
    document.addEventListener('keydown',startBgm,{capture:true});
    startBgm();
    const pathToPage = () => pages.find(([, path]) => new URL(path, root).pathname === location.pathname) || pages[0];
    const style = document.createElement('style');
    style.textContent = `
      @font-face{font-family:SharedFangYuan;src:url('${new URL('assets/fonts/AlimamaFangYuanTiVF.ttf',root).href}') format('truetype');font-weight:100 900;font-display:swap}
      html,body{margin:0!important;width:100%;height:100%;overflow:hidden!important}
      body > :not(#shared-shell):not(script){display:none!important}
      #shared-shell{position:fixed;inset:0;z-index:2147483647;background:#fff}
      #shared-shell iframe{display:block;width:100%;height:100%;border:0}
      #shared-header{position:absolute;z-index:1;top:0;left:0;right:0;height:78px;padding:12px 3%;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;background-color:#fff;background-image:linear-gradient(#f2f2f2 1px,transparent 1px),linear-gradient(90deg,#f2f2f2 1px,transparent 1px);background-size:10px 10px}
      #shared-header.talk-header{background:none;pointer-events:none}#shared-header.talk-header a{pointer-events:auto}
      #shared-header .shared-logo{display:block;width:96px;height:58px}#shared-header .shared-logo svg{display:block;width:100%;height:100%}
      #shared-header .shared-logo span{background:white;color:#111;font:800 18px/1 SharedFangYuan,'PingFang SC',sans-serif;white-space:nowrap;letter-spacing:-1px}
      #shared-header nav{display:flex;gap:clamp(20px,4vw,65px);align-items:center}
      #shared-header nav a{font:12px SharedFangYuan,'PingFang SC',sans-serif;color:#222;text-decoration:none;white-space:nowrap}
      #shared-header nav a[aria-current="page"]{font-weight:700}
      #shared-header a:focus-visible{outline:2px solid #111;outline-offset:4px}
      @media(max-width:700px){#shared-header{height:60px}#shared-header .shared-logo{width:72px}#shared-header .shared-logo span{font-size:14px}#shared-header nav{gap:10px}#shared-header nav a{font-size:10px}}
    `;
    document.head.append(style);
    const shell = document.createElement('div'); shell.id = 'shared-shell';
    const frame = document.createElement('iframe'); frame.title = '食饺时页面内容';
    const header = document.createElement('header'); header.id = 'shared-header';
    const logo = document.createElement('a'); logo.className = 'shared-logo'; logo.href = new URL('index.html', root).href; logo.setAttribute('aria-label', '包个饺子首页');
    logo.innerHTML="<svg width=\"148\" height=\"71\" viewBox=\"0 0 148 71\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n<mask id=\"stroke0_711_125\" maskUnits=\"userSpaceOnUse\" x=\"15\" y=\"-0.000244141\" width=\"114\" height=\"71\" fill=\"black\">\n<rect fill=\"white\" x=\"15\" y=\"-0.000244141\" width=\"114\" height=\"71\"/>\n<path d=\"M69.3678 7.00232C74.2579 6.94017 77.2167 8.02336 80.4236 8.70702C84.729 9.6304 88.9015 8.38739 92.1173 9.77246C95.4748 11.2197 97.0162 14.6113 99.9839 16.1651C103.483 17.9941 106.734 18.2516 109.126 21.0661C110.189 23.0549 111.252 25.0438 112.315 27.0326C114.504 30.1845 118.649 31.2233 120.607 34.9168C122.849 39.1431 121.918 44.275 121.032 48.7676C120.067 53.6863 124.142 60.1411 119.757 63.2575C117.214 65.0688 103.625 63.08 99.5587 62.4052C83.223 59.6794 61.9175 59.7771 45.5553 62.4052C41.1259 63.1155 26.9163 65.2552 24.5067 62.8314C20.9809 59.2888 24.8876 53.349 23.8689 48.5545C22.3717 41.5226 22.7704 34.615 27.6959 30.6551C29.3259 29.4476 30.9559 28.2401 32.586 27.0326C34.6412 24.0938 35.3322 20.6755 38.3265 18.7222C40.5235 17.8698 42.7205 17.0175 44.9174 16.1651C48.2572 14.4426 49.7898 10.7402 53.8471 9.34629C58.6752 7.69485 65.337 8.92899 69.3678 7.00232Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\"/>\n</mask>\n<path d=\"M69.3678 7.00232C74.2579 6.94017 77.2167 8.02336 80.4236 8.70702C84.729 9.6304 88.9015 8.38739 92.1173 9.77246C95.4748 11.2197 97.0162 14.6113 99.9839 16.1651C103.483 17.9941 106.734 18.2516 109.126 21.0661C110.189 23.0549 111.252 25.0438 112.315 27.0326C114.504 30.1845 118.649 31.2233 120.607 34.9168C122.849 39.1431 121.918 44.275 121.032 48.7676C120.067 53.6863 124.142 60.1411 119.757 63.2575C117.214 65.0688 103.625 63.08 99.5587 62.4052C83.223 59.6794 61.9175 59.7771 45.5553 62.4052C41.1259 63.1155 26.9163 65.2552 24.5067 62.8314C20.9809 59.2888 24.8876 53.349 23.8689 48.5545C22.3717 41.5226 22.7704 34.615 27.6959 30.6551C29.3259 29.4476 30.9559 28.2401 32.586 27.0326C34.6412 24.0937 35.3322 20.6755 38.3265 18.7222C40.5235 17.8698 42.7205 17.0175 44.9174 16.1651C48.2572 14.4426 49.7898 10.7402 53.8471 9.34629C58.6752 7.69485 65.337 8.92899 69.3678 7.00232Z\" stroke-width=\"14\" stroke=\"#FFF7B8\" mask=\"url(#stroke0_711_125)\"/>\n<path d=\"M32.936 17.5358C32.968 17.5358 32.984 17.5518 32.984 17.5838V18.8558H47.48C47.496 18.8558 47.504 18.8638 47.504 18.8798C47.52 18.8798 47.528 18.8878 47.528 18.9038V33.3518C47.528 33.3678 47.52 33.3838 47.504 33.3998C47.504 33.3998 47.496 33.3998 47.48 33.3998H42.68C42.648 33.3998 42.632 33.3838 42.632 33.3518V30.6158C42.632 30.5838 42.648 30.5678 42.68 30.5678H44.648V21.6878H30.152C30.136 21.6878 30.12 21.6878 30.104 21.6878C30.104 21.6718 30.104 21.6558 30.104 21.6398V17.5838C30.104 17.5518 30.12 17.5358 30.152 17.5358H32.936ZM41.216 23.6078C41.232 23.6078 41.24 23.6158 41.24 23.6318C41.256 23.6318 41.264 23.6398 41.264 23.6558V32.7998C41.264 32.8158 41.256 32.8318 41.24 32.8478C41.24 32.8478 41.232 32.8478 41.216 32.8478H30.104C30.072 32.8478 30.056 32.8318 30.056 32.7998V30.0878C30.056 30.0558 30.072 30.0398 30.104 30.0398H38.384V26.4158H31.496V36.5198H46.304V34.3118C46.304 34.2798 46.32 34.2638 46.352 34.2638H49.136C49.168 34.2638 49.184 34.2798 49.184 34.3118V39.2798C49.184 39.2958 49.176 39.3038 49.16 39.3038C49.16 39.3198 49.152 39.3278 49.136 39.3278H28.664C28.648 39.3278 28.632 39.3198 28.616 39.3038C28.616 39.3038 28.616 39.2958 28.616 39.2798V23.6558C28.616 23.6398 28.616 23.6318 28.616 23.6318C28.632 23.6158 28.648 23.6078 28.664 23.6078H41.216ZM63.464 24.4718C63.496 24.4718 63.512 24.4878 63.512 24.5198V39.5918C63.512 39.6238 63.496 39.6398 63.464 39.6398H60.536C60.504 39.6398 60.488 39.6238 60.488 39.5918V24.5198C60.488 24.4878 60.504 24.4718 60.536 24.4718H63.464ZM64.904 17.7278C64.936 17.7438 64.96 17.7598 64.976 17.7758C66.048 19.7438 67.28 21.5278 68.672 23.1278C70.08 24.7118 71.664 26.1838 73.424 27.5438C73.456 27.5758 73.464 27.5998 73.448 27.6158L71.768 29.8238C71.736 29.8558 71.712 29.8638 71.696 29.8478C70.032 28.5678 68.488 27.1598 67.064 25.6238C65.656 24.0718 64.4 22.3998 63.296 20.6078H60.704C59.6 22.3998 58.336 24.0718 56.912 25.6238C55.504 27.1598 53.968 28.5678 52.304 29.8478C52.288 29.8638 52.264 29.8558 52.232 29.8238L50.552 27.6158C50.536 27.5998 50.544 27.5758 50.576 27.5438C52.352 26.1838 53.936 24.7038 55.328 23.1038C56.72 21.5038 57.952 19.7278 59.024 17.7758C59.04 17.7598 59.048 17.7518 59.048 17.7518C59.064 17.7518 59.08 17.7438 59.096 17.7278H64.904ZM88.352 23.9678C88.384 23.9998 88.392 24.0238 88.376 24.0398L88.16 24.3278C87.36 25.4158 86.664 26.3198 86.072 27.0398C85.496 27.7438 84.856 28.4478 84.152 29.1518C84.12 29.1838 84.096 29.1918 84.08 29.1758L82.16 27.2558C82.144 27.2398 82.152 27.2158 82.184 27.1838C82.808 26.5598 83.368 25.9518 83.864 25.3598C84.36 24.7518 84.976 23.9518 85.712 22.9598L86.12 22.4078C86.152 22.3758 86.176 22.3678 86.192 22.3838L88.352 23.9678ZM82.664 19.8158C82.664 19.7838 82.68 19.7678 82.712 19.7678H96.848C96.88 19.7678 96.896 19.7838 96.896 19.8158V22.5038C96.896 22.5358 96.88 22.5518 96.848 22.5518H82.712C82.68 22.5518 82.664 22.5358 82.664 22.5038V19.8158ZM88.352 17.6078C88.352 17.5758 88.368 17.5598 88.4 17.5598H91.184C91.216 17.5598 91.232 17.5758 91.232 17.6078V21.1118C91.232 21.1438 91.216 21.1598 91.184 21.1598H88.4C88.368 21.1598 88.352 21.1438 88.352 21.1118V17.6078ZM87.32 27.3998C87.336 27.3838 87.36 27.3918 87.392 27.4238C88.352 29.8238 89.672 31.8318 91.352 33.4478C93.048 35.0478 94.992 36.3118 97.184 37.2398C97.216 37.2718 97.224 37.2958 97.208 37.3118L96.152 39.8558C96.12 39.8878 96.096 39.8958 96.08 39.8798C93.616 38.8558 91.376 37.3918 89.36 35.4878C87.344 33.5678 85.792 31.2318 84.704 28.4798C84.688 28.4638 84.696 28.4398 84.728 28.4078L87.32 27.3998ZM94.856 28.4078C94.888 28.4398 94.896 28.4638 94.88 28.4798C93.776 31.2478 92.216 33.5838 90.2 35.4878C88.184 37.3918 85.944 38.8558 83.48 39.8798C83.464 39.8958 83.44 39.8878 83.408 39.8558L82.352 37.3118C82.336 37.2958 82.344 37.2718 82.376 37.2398C84.568 36.3118 86.512 35.0478 88.208 33.4478C89.904 31.8318 91.232 29.8238 92.192 27.4238C92.224 27.3918 92.248 27.3838 92.264 27.3998L94.856 28.4078ZM75.776 25.1198C75.776 25.0878 75.792 25.0718 75.824 25.0718H78.656C78.688 25.0718 78.704 25.0878 78.704 25.1198V36.3038H81.08C81.112 36.3038 81.128 36.3198 81.128 36.3518V39.3278C81.128 39.3598 81.112 39.3758 81.08 39.3758H75.824C75.808 39.3758 75.792 39.3678 75.776 39.3518C75.776 39.3518 75.776 39.3438 75.776 39.3278V25.1198ZM75.2 17.5598C75.2 17.5278 75.216 17.5118 75.248 17.5118H77.96C77.992 17.5118 78.008 17.5278 78.008 17.5598V19.5758H82.016C82.032 19.5758 82.04 19.5838 82.04 19.5998C82.056 19.5998 82.064 19.6078 82.064 19.6238V24.2078C82.064 24.2398 82.048 24.2558 82.016 24.2558H79.304C79.272 24.2558 79.256 24.2398 79.256 24.2078V22.3838H75.248C75.232 22.3838 75.216 22.3838 75.2 22.3838C75.2 22.3678 75.2 22.3518 75.2 22.3358V17.5598ZM93.44 22.3838C93.456 22.3678 93.48 22.3758 93.512 22.4078L93.68 22.6238C94.4 23.5998 95.04 24.4398 95.6 25.1438C96.16 25.8478 96.768 26.5278 97.424 27.1838C97.456 27.2158 97.464 27.2398 97.448 27.2558L95.528 29.1758C95.512 29.1918 95.488 29.1838 95.456 29.1518C94.688 28.3838 93.984 27.6078 93.344 26.8238C92.72 26.0238 92.024 25.0958 91.256 24.0398C91.24 24.0238 91.248 23.9998 91.28 23.9678L93.44 22.3838ZM121.52 18.2558C121.536 18.2558 121.544 18.2638 121.544 18.2798L111.872 27.0398V39.4238C111.872 39.4398 111.864 39.4478 111.848 39.4478C111.848 39.4638 111.84 39.4718 111.824 39.4718H105.992C105.96 39.4718 105.944 39.4558 105.944 39.4238V36.6398C105.944 36.6078 105.96 36.5918 105.992 36.5918H108.896V25.8398C108.896 25.8078 108.904 25.7838 108.92 25.7678L114.032 21.1358H101.792C101.76 21.1358 101.744 21.1198 101.744 21.0878V18.3038C101.744 18.2718 101.76 18.2558 101.792 18.2558H121.52ZM120.968 27.1118C121 27.1118 121.016 27.1278 121.016 27.1598V29.9438C121.016 29.9758 121 29.9918 120.968 29.9918H99.032C99 29.9918 98.984 29.9758 98.984 29.9438V27.1598C98.984 27.1278 99 27.1118 99.032 27.1118H120.968ZM9.9874 57.2398C5.78741 57.2398 2.2594 54.2398 1.4914 50.2798H5.0914C5.78741 52.2958 7.70741 53.7598 9.9874 53.7598C12.8434 53.7598 15.1474 51.4558 15.1474 48.5998V43.6798H9.9874V40.1998H18.6274V48.5998C18.6274 53.3758 14.7634 57.2398 9.9874 57.2398ZM20.3042 56.9998V40.1998H23.7842V56.9998H20.3042ZM24.1423 56.9998L30.8143 40.1998H34.5103L41.1823 56.9998H37.4623L36.1903 53.7838H29.1343L27.8623 56.9998H24.1423ZM30.5263 50.3038H34.7983L32.6623 44.9038L30.5263 50.3038ZM48.8798 57.2158C44.1278 57.2158 40.2158 53.3038 40.2158 48.5518C40.2158 43.7758 44.1278 39.8638 48.8798 39.8638C53.7278 39.8638 57.5678 43.7758 57.5678 48.5518C57.5678 53.3038 53.7278 57.2158 48.8798 57.2158ZM48.8798 53.7358C51.8078 53.7358 54.0878 51.4558 54.0878 48.5518C54.0878 45.6958 51.8078 43.3438 48.8798 43.3438C46.0478 43.3438 43.6958 45.6958 43.6958 48.5518C43.6958 51.4558 46.0478 53.7358 48.8798 53.7358ZM58.6536 56.9998V53.5198L70.1016 43.6798H58.6536V40.1998H75.4536V43.6798L64.0296 53.5198H75.4536V56.9998H58.6536ZM77.1242 56.9998V40.1998H80.6042V56.9998H77.1242ZM95.7392 56.9998V40.1998H99.2432V53.5198H112.539V56.9998H95.7392ZM112.304 56.9998L118.976 40.1998H122.672L129.344 56.9998H125.624L124.352 53.7838H117.296L116.024 56.9998H112.304ZM118.688 50.3038H122.96L120.824 44.9038L118.688 50.3038ZM129.704 56.9998V40.1998H137.456C140.264 40.1998 142.208 42.1438 142.208 44.9278V46.4398C142.208 47.3038 142.208 47.5198 141.776 47.5198H142.208C144.56 47.5198 146.504 49.8958 146.504 52.2718C146.504 55.0558 144.56 56.9998 141.776 56.9998H129.704ZM133.16 53.5438H141.776C142.616 53.5438 143.048 53.1118 143.048 52.2718C143.048 51.8398 142.616 51.1918 141.776 51.1918H133.16V53.5438ZM133.16 47.5198H137.456C138.32 47.5198 138.752 47.3038 138.752 46.4398V44.9278C138.752 44.0878 138.32 43.6558 137.456 43.6558H133.16V47.5198Z\" fill=\"black\"/>\n</svg>\n";
    const nav = document.createElement('nav'); nav.setAttribute('aria-label', '主导航');
    for (const [label, path, hidden] of pages) {if(hidden)continue;const a = document.createElement('a'); a.href = new URL(path, root).href; a.textContent = label; nav.append(a);}
    header.append(logo,nav); shell.append(frame,header); document.body.append(shell);
    function show(path, push) {
      const page = pages.find(([, candidate]) => candidate === path) || pages[0];
      if (frame.src && new URL(frame.src).pathname !== new URL(page[1], root).pathname) window.jiaoziBackground.restore();
      header.classList.toggle('talk-header',page[1]==='talk.html');
      const target = new URL(page[1], root);
      if (push && location.pathname !== target.pathname) history.pushState({}, '', target.href);
      const embedded = new URL(target); embedded.searchParams.set('embedded','1');
      if (frame.src !== embedded.href) frame.src = embedded.href;
      nav.querySelectorAll('a').forEach(a => {if (new URL(a.href).pathname === target.pathname || (page[2] && new URL(a.href).pathname === new URL('family.html',root).pathname)) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');});
      document.title = `包个饺子 — ${page[0]}`;
    }
    header.addEventListener('click', event => {const a = event.target.closest('a[href]'); if (!a || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; const page = pages.find(([,path]) => new URL(path,root).pathname === new URL(a.href).pathname); if (page) {event.preventDefault(); show(page[1], true);}});
    window.addEventListener('message', event => {if (event.origin === location.origin && event.source === frame.contentWindow && event.data?.type === 'jiaozitime:navigate') show(event.data.path, true);});
    window.addEventListener('popstate', () => show(pathToPage()[1], false));
    show(pathToPage()[1], false);
  });
})();

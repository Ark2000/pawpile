# play.test.py <part> [url]: plays in a real browser through taps on the screen.
# Parts: first (new player, assist switch, whole first level), long (two of the
# biggest levels at random), travel (from one place to the next, and the end),
# tools (undo, hint, shuffle, resume, levels, language), sizes (many windows, PLACE=5 to 11 for only one place).
# Needs `python ../pawkit/serve.py` running, or the address of a live copy.
import sys,json,random,os
from playwright.sync_api import sync_playwright
part=sys.argv[1];url=sys.argv[2] if len(sys.argv)>2 else 'http://127.0.0.1:8123/pawpile/';shots=os.environ.get('SHOTS');engine=os.environ.get('ENGINE','chrome')
state='''()=>[...document.querySelectorAll('.tile')].map((e,i)=>({i,k:e.firstChild.style.getPropertyValue('--k'),shut:e.classList.contains('shut'),gone:e.classList.contains('gone')||e.classList.contains('off')}))'''
def settle(g):
    'Wait until every tile has landed, however slow the browser is.'
    g.wait_for_selector('.tile',state='attached');g.wait_for_timeout(300);g.wait_for_function("!document.getAnimations().some(a=>a.effect.target?.closest?.('.tile'))");g.wait_for_timeout(150)
def start(w,save,vw=390,vh=844):
    b=(w.chromium.launch(channel='chrome',args=['--autoplay-policy=no-user-gesture-required']) if engine=='chrome' else getattr(w,engine).launch(executable_path=os.environ.get('BROWSER')))
    c=b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=2,locale='zh-CN',**({} if engine=='firefox' else {'has_touch':True}));g=c.new_page();g.errors=[]
    g.on('pageerror',lambda e:g.errors.append(str(e)));g.on('console',lambda m:m.type=='error' and g.errors.append(m.text));g.on('response',lambda r:r.status>=400 and g.errors.append(f'{r.status} {r.url}'))
    if save is not None:g.add_init_script("if(!localStorage['pawpile.v1'])localStorage['pawpile.v1']="+json.dumps(json.dumps(save)))
    g.add_init_script("window.hits=[];addEventListener('pointerdown',e=>{hits.push(e.target.className+'#'+[...document.querySelectorAll('.tile')].indexOf(e.target))},true)")
    g.goto(url);settle(g);return g
def tap(g,i):
    x,y=g.evaluate("i=>{const r=document.querySelectorAll('.tile')[i].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height*.45]}",i)
    g.mouse.click(x,y) if engine=='firefox' else g.touchscreen.tap(x,y)
def pairs(g):
    open_=[t for t in g.evaluate(state) if not t['shut'] and not t['gone']];return [(a['i'],b['i']) for n,a in enumerate(open_) for b in open_[n+1:] if a['k']==b['k']]
def left(g):return sum(not t['gone'] for t in g.evaluate(state))
def shot(g,name):
    if shots:g.screenshot(path=f'{shots}/{name}.png')
def finish(g,watch=None,pause=60):
    'Take pairs until the pile is gone. Returns how often a cat rolled over.'
    rolled=0;woke=0
    for _ in range(400):
        n=left(g)
        if not n:break
        p=pairs(g)
        if not p:rolled+=1;g.wait_for_timeout(1500);continue
        a,b=random.choice(p);tap(g,a);tap(g,b)
        g.wait_for_timeout(pause);now=left(g);assert now==n-2,(n,now,a,b,g.evaluate('hits.slice(-4)'))
        awake=g.locator('#pile .awake').count()
        if watch and awake>woke:watch(awake)
        woke=max(woke,awake)
    assert not left(g);g.wait_for_selector('body.over',timeout=9000);return rolled
saved=lambda g:json.loads(g.evaluate("localStorage['pawpile.v1']"))
with sync_playwright() as w:
    if part=='first':
        g=start(w,None);assert g.locator('#hand').count()==1 and '一样' in g.inner_text('#note');a,b=pairs(g)[0];tap(g,a);assert g.locator('.tile.on').count()==1;shot(g,'first-held');tap(g,b)
        for k,ms in enumerate((170,130,120,140,200)):g.wait_for_timeout(ms);shot(g,f'first-match{k}')
        assert '空着' in g.inner_text('#note')
        dim=lambda:g.evaluate("[...document.querySelectorAll('.tile.shut:not(.off):not(.gone)')].map(e=>+getComputedStyle(e,':after').opacity)")
        assert dim() and not any(dim()),'blocked tiles give themselves away';shot(g,'first-plain')
        g.click('#mixer');g.click('#assist');g.wait_for_timeout(600);assert all(o==1 for o in dim()) and saved(g)['assist'];shot(g,'first-assist')
        g.click('#assist');g.wait_for_timeout(600);assert not any(dim());g.keyboard.press('Escape')
        shut=[t['i'] for t in g.evaluate(state) if t['shut'] and not t['gone']];n=left(g)
        def cat(k):
            if k==1:
                for f,ms in enumerate((560,130,130,150,400)):g.wait_for_timeout(ms);shot(g,f'first-cat{f}')
        finish(g,cat,250);g.wait_for_timeout(700);shot(g,'first-over');s=saved(g);assert s['taught'] and s['done']['0'] and s['game'] is None
        g.locator('#pile .cat').first.click(position={'x':60,'y':70});g.wait_for_timeout(250);shot(g,'first-pet');g.click('.go >> visible=true');g.wait_for_timeout(1200);assert '2' in g.inner_text('#level') and not g.locator('body.over').count();shot(g,'second')
    if part=='long':
        for n in (69,59):g=start(w,dict(level=n,taught=True));r=finish(g,None,40);g.wait_for_timeout(500);shot(g,f'long-over{n}');print('rolled over',r);assert not g.errors,g.errors
    if part=='travel':
        land=lambda:g.evaluate("getComputedStyle([...document.querySelectorAll('.land')].at(-1)).getPropertyValue('--tall')+document.documentElement.dataset.size")
        g=start(w,dict(level=9,taught=True));assert '/5-' in land();finish(g,None,40);g.wait_for_timeout(600);assert '樱花小径' in g.inner_text('#card .go');shot(g,'travel-card');g.click('#card .go');g.wait_for_timeout(700)
        assert '第 11 关'==g.inner_text('#level') and '/6-' in land() and '樱花小径' in g.inner_text('#note');settle(g);shot(g,'travel-there')
        shown=set(g.evaluate("[...document.querySelectorAll('.tile i')].map(e=>+e.style.getPropertyValue('--k'))"));assert {1,19,41,36}<=shown,shown
        a,b=pairs(g)[0];tap(g,a);tap(g,b);g.wait_for_timeout(900);assert '6.webp' in g.evaluate("document.querySelector('#garden i').style.backgroundImage");n=left(g);g.reload();settle(g);assert left(g)==n and '/6-' in land(),'resume in another place'
        g=start(w,dict(level=60,taught=True,done={str(k):True for k in range(70) if k!=60}));finish(g,None,40);g.wait_for_timeout(600);shot(g,'travel-end')
    if part=='tools':
        g=start(w,dict(level=4,taught=True));n=left(g);assert g.is_disabled('#undo')
        a,b=pairs(g)[0];tap(g,a);tap(g,b);g.click('#undo');g.wait_for_timeout(500);assert left(g)==n;tap(g,a);tap(g,b);g.wait_for_timeout(700)
        g.click('#undo');g.wait_for_timeout(1300);assert left(g)==n and g.locator('#garden i').count()==0
        g.click('#hint');g.wait_for_timeout(200);tips=g.evaluate("[...document.querySelectorAll('.tip')].map(e=>e.firstChild.style.getPropertyValue('--k'))");assert len(tips)==2 and tips[0]==tips[1];shot(g,'hint')
        before=g.evaluate(state);g.click('#mix');g.wait_for_timeout(900);after=g.evaluate(state);assert sorted(t['k'] for t in before)==sorted(t['k'] for t in after)!=[t['k'] for t in after] and [t['k'] for t in before]!=[t['k'] for t in after]
        for _ in range(4):a,b=pairs(g)[0];tap(g,a);tap(g,b);g.wait_for_timeout(650)
        before=[(t['k'],t['gone']) for t in g.evaluate(state)];plants=g.locator('#garden i').count();g.reload();settle(g);assert before==[(t['k'],t['gone']) for t in g.evaluate(state)] and plants==g.locator('#garden i').count()==4,'resume'
        g.click('#undo');g.wait_for_timeout(400);assert left(g)==n-6
        g.click('#mixer');g.wait_for_timeout(500);shot(g,'panel');g.click('#lang');assert g.inner_text('#hint')=='Hint';shot(g,'english');g.click('#motion');g.click('#help');g.wait_for_timeout(300);shot(g,'help');g.click('article .go')
        g.click('#levels');g.wait_for_timeout(500);shot(g,'levels');g.locator('.list button').nth(7).click();g.wait_for_timeout(500);assert 'Level 8'==g.inner_text('#level')
        g.click('#levels');g.locator('.spots button').nth(2).click();assert 'Blue Lagoon' in g.inner_text('dialog h2') and g.locator('.list button').count()==10;shot(g,'levels-lagoon');g.locator('.list button').first.click();g.wait_for_timeout(500);assert 'Level 21'==g.inner_text('#level');settle(g)
        g.locator('.tile:not(.shut)').first.focus();g.keyboard.press('Enter');assert g.locator('.tile.on').count()==1
    if part=='speed':
        # Frames per second and share of one core, on a processor slowed down four times.
        g=start(w,dict(level=69,taught=True));d=g.context.new_cdp_session(g);d.send('Performance.enable');d.send('Emulation.setCPUThrottlingRate',dict(rate=4))
        busy=lambda:{m['name']:m['value'] for m in d.send('Performance.getMetrics')['metrics']}['TaskDuration']
        count="ms=>new Promise(r=>{let n=0,at=performance.now(),last=at,worst=0;const f=t=>{n++;worst=Math.max(worst,t-last);last=t;t-at<ms?requestAnimationFrame(f):r([Math.round(n*1000/(t-at)),Math.round(worst)])};requestAnimationFrame(f)})"
        a=busy();f=g.evaluate(count,4000);print('idle fps, longest frame ms',f,'busy',round((busy()-a)/4,2));fps=[]
        for _ in range(6):p=pairs(g)[0];tap(g,p[0]);tap(g,p[1]);fps.append(g.evaluate(count,900))
        print('matching',fps)
    if part=='sizes':
        spots=[int(os.environ['PLACE'])] if 'PLACE' in os.environ else range(5,12);g=start(w,dict(level=9,taught=True,zh=False))
        for n in (p*10-50+k for p in spots for k in range(10)):
            g.click('#levels');g.locator('.spots button').nth(n//10).click();g.locator('.list button').nth(n%10).click();g.wait_for_timeout(1300)
            for vw,vh in((320,568),(360,640),(390,664),(430,932),(768,1024),(1024,600),(1920,1080),(667,375),(932,430)):
                g.set_viewport_size(dict(width=vw,height=vh));g.wait_for_timeout(90)
                bad=g.evaluate('''()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1,bad=[],bars=['#levels','#cats','#mixer','nav'];for(const e of document.querySelectorAll('.tile')){const r=e.getBoundingClientRect();if(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight)bad.push('off');for(const s of bars)if(hit(r,q(s)))bad.push(s)}bars.forEach((a,i)=>bars.slice(i+1).forEach(b=>hit(q(a),q(b))&&bad.push(a+b)));if(document.documentElement.scrollWidth>innerWidth)bad.push('wide');return [[...new Set(bad)],q('.tile').width]}''')
                if bad[0] or n%10==9:print(n+1,vw,vh,'tile',round(bad[1]),bad[0])
                assert not bad[0]
    assert not g.errors,g.errors
    print(part,'ok')

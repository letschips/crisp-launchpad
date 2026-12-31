// E2E failure modes: IME submits early; refresh destroys focused drafts; capped total;
// hidden findings/projects; unconfirmed review writes; hidden tabs built eagerly; narrow overflow.
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const {chromium}=require(process.env.LAUNCHPAD_PLAYWRIGHT||'playwright-core');
const install=require('./browser-fixture.cjs');
const repo=path.resolve(__dirname,'..');const out=path.resolve(process.env.LAUNCHPAD_E2E_OUTPUT||'/tmp/crisp-launchpad-e2e');fs.mkdirSync(out,{recursive:true});
const results=[];let browser;
(async()=>{
 browser=await chromium.launch({headless:true,...(process.env.LAUNCHPAD_CHROME?{executablePath:process.env.LAUNCHPAD_CHROME}:{channel:'chrome'})});
 const page=await browser.newPage({viewport:{width:1200,height:900}});
 page.setDefaultTimeout(5000);
 await page.route('http://launchpad.test/**',route=>route.fulfill({body:'<!doctype html><html><body class="theme-light"></body></html>',contentType:'text/html'}));
 await page.goto('http://launchpad.test/');
 await page.addStyleTag({content:':root{--background-primary:#fafafa;--background-secondary:#eee;--text-normal:#232324;--text-muted:#666;--text-faint:#888;--interactive-accent:#477ed0;--text-on-accent:white;--background-modifier-border:#ddd;--font-interface:Arial;--font-text:Arial;--font-monospace:monospace;--radius-l:12px;--text-warning:#a60;}body{margin:0}.theme-dark{--background-primary:#181818;--background-secondary:#252525;--text-normal:#eee;--text-muted:#bbb;--background-modifier-border:#444}.crisp-launchpad-view{height:850px;overflow:auto;contain:strict}.modal-container{position:fixed;inset:5%;overflow:auto;background:var(--background-primary);padding:24px;z-index:99}button,input{font:inherit}'});
 await page.addStyleTag({content:fs.readFileSync(path.join(repo,'styles.css'),'utf8')});
 if(process.env.LAUNCHPAD_TEMPO_SOURCE){const tempo=process.env.LAUNCHPAD_TEMPO_SOURCE;const esbuild=require(path.join(tempo,'node_modules/esbuild'));const bundle=await esbuild.build({entryPoints:[path.join(tempo,'src/core/selectors.ts')],bundle:true,write:false,format:'iife',globalName:'tempoSelectors',platform:'browser'});await page.addScriptTag({content:bundle.outputFiles[0].text});}
 await page.evaluate(install);
 await page.addScriptTag({content:fs.readFileSync(path.join(repo,'main.js'),'utf8')});
 await page.evaluate(async()=>{const p=new module.exports();p.app=fixture.app;p.manifest={dir:'.obsidian/plugins/crisp-launchpad'};await p.onload();fixture.plugin=p;fixture.main=p.views.get('crisp-launchpad-view')({});fixture.panel=p.views.get('crisp-launchpad-panel-view')({});await fixture.main.onOpen();await fixture.panel.onOpen();fixture.panel.contentEl.style.width='320px';});
 async function check(name,fn){if(process.env.LAUNCHPAD_E2E_FILTER&&!new RegExp(process.env.LAUNCHPAD_E2E_FILTER).test(name))return;try{await fn();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:String(e),stack:String(e?.stack||'').split('\n').slice(0,4).join(' | ')});}}
 await check('inactive tabs are built on first visit',async()=>{assert.equal(await page.locator('.crisp-launchpad-view .launchpad-pulse-rhythm').count(),0);assert.equal(await page.locator('.crisp-launchpad-view .launchpad-finding-group').count(),0);});
 await check('topic scenes isolate projects and retain filters and scroll',async()=>{
  await page.evaluate(async()=>{
   const File=fixture.files.values().next().value.constructor;
   window.scenePaths=[];
   const add=(path,data,meta={})=>{scenePaths.push(path);fixture.files.set(path,new File(path,JSON.stringify(data),meta));};
   add('Topics/demo/system/manifest.yaml',{topic:{id:'demo',name:'写作'}});
   add('Topics/lab/system/manifest.yaml',{topic:{id:'lab',name:'实验室'}});
   add('Topics/lab/projects/A/project.md',{}, {title:'等待反馈',status:'waiting',stage:'第二轮'});
   add('Topics/lab/projects/B/project.yaml',{title:'只读项目',status:'done'});
   add('Topics/stray/projects/C/project.md',{}, {title:'未配置',status:'active'});
   fixture.main.contentEl.style.height='440px';
   await fixture.main.render({force:true});
  });
  const scenes=page.locator('.launchpad-scenes'),card=page.locator('.launchpad-lifecycle:visible');
  assert.doesNotMatch(await scenes.innerText(),/stray/);
  await page.evaluate(()=>{fixture.main.contentEl.scrollTop=110;});
  await scenes.getByText('实验室').evaluate(button=>button.click());
  assert.match(await card.innerText(),/等待反馈/);
  assert.doesNotMatch(await card.innerText(),/内容 0|未配置/);
  await card.locator('select').selectOption('done');
  assert.match(await card.innerText(),/只读项目/);
  await page.getByRole('button',{name:'自定义首页'}).click();
  const editor=page.locator('.launchpad-layout-modal');
  await editor.getByLabel('紧凑模式').check();
  await editor.getByLabel('双栏布局').check();
  await editor.getByRole('button',{name:'保存布局'}).click();
  assert.equal(await page.locator('.launchpad-home.is-compact.is-double:visible').count(),1);
  await scenes.getByText('全部',{exact:true}).click();
  assert.equal(await page.locator('.launchpad-home.is-compact:visible').count(),0);
  assert.equal(await page.evaluate(()=>fixture.main.contentEl.scrollTop),110);
  await scenes.getByText('实验室').click();
  assert.equal(await card.locator('select').inputValue(),'done');
  await scenes.getByText('写作').click();
  for(const width of [1000,390]){
   await page.evaluate(width=>{document.body.className=width===390?'theme-dark':'theme-light';fixture.main.contentEl.style.width=width+'px';fixture.main.contentEl.style.height='850px';},width);
   assert.ok(await page.evaluate(()=>fixture.main.contentEl.scrollWidth<=fixture.main.contentEl.clientWidth+1));
   await page.screenshot({path:path.join(out,`scenes-${width}.png`),animations:'disabled'});
  }
  await page.evaluate(async()=>{for(const path of scenePaths)fixture.files.delete(path);document.body.className='theme-light';fixture.main.contentEl.removeAttribute('style');await fixture.main.render({force:true});});
 });
 await check('flow evidence opens exact file; layout persists and failed save resets',async()=>{
  const home=page.locator('.launchpad-home:visible'),editor=page.locator('.launchpad-layout-modal');
  await home.locator('.launchpad-flow').getByRole('button',{name:/知识沉淀/}).click();
  assert.equal(await home.locator('.launchpad-flow').getByRole('button',{name:'显示更多'}).count(),0);
  await home.locator('.launchpad-flow').getByText('Topics/demo/knowledge/k.md',{exact:true}).click();
  assert.equal(await page.evaluate(()=>window.lastOpened),'Topics/demo/knowledge/k.md');
  const customize=page.getByRole('button',{name:'自定义首页'});
  await customize.click();
  await editor.getByRole('button',{name:'上移 知识流转'}).press('Enter');
  assert.equal(await editor.getByLabel('知识流转',{exact:true}).evaluate(input=>input===document.activeElement),true);
  const rows=editor.locator('[draggable=true]');
  await rows.filter({hasText:'知识流转'}).dragTo(rows.first());
  assert.match(await rows.first().innerText(),/知识流转/);
  await editor.getByLabel('双栏布局').check();
  await editor.getByLabel('紧凑模式').check();
  await page.screenshot({path:path.join(out,'layout-edit.png')});
  await editor.getByRole('button',{name:'保存布局'}).click();
  for(const width of [1100,390]){
   await page.evaluate(width=>{document.body.className=width===390?'theme-dark':'theme-light';fixture.main.contentEl.style.cssText=`width:${width}px;box-sizing:border-box;`;fixture.main.contentEl.scrollTop=0;},width);
   assert.equal(await home.evaluate(grid=>getComputedStyle(grid).gridTemplateColumns.split(' ').length),width===390?1:2);
   assert.ok(await home.evaluate(grid=>grid.scrollWidth<=grid.clientWidth+1));
   await page.screenshot({path:path.join(out,`flow-${width}.png`),animations:'disabled'});
  }
  await page.evaluate(()=>{document.body.className='theme-light';fixture.main.contentEl.removeAttribute('style');});
  await customize.click();
  await editor.getByRole('button',{name:'极简',exact:true}).click();
  await editor.getByLabel('搜索固定入口').fill('knowledge/k.md');
  await editor.getByRole('button',{name:/固定：Topics\/demo\/knowledge\/k.md/}).click();
  await editor.getByRole('button',{name:'保存布局'}).click();
  await page.evaluate(()=>fixture.main.render({force:true}));
  assert.equal(await home.locator('.launchpad-pending').count(),0);
  assert.equal(await home.getByRole('button',{name:'k',exact:true}).count(),1);
  await customize.click();
  await page.evaluate(()=>{window.saveItem=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('full')};});
  await editor.getByRole('button',{name:'管理',exact:true}).click();
  await editor.getByRole('button',{name:'保存布局'}).click();
  await page.evaluate(()=>{Storage.prototype.setItem=saveItem;});
  assert.equal(await home.locator('.launchpad-pending').count(),1);
  assert.match(await page.evaluate(()=>fixture.notices.at(-1)),/默认布局/);
  await customize.click();
  await editor.getByRole('button',{name:'恢复默认布局'}).click();
 });
 await check('IME confirmation does not save; refresh preserves the same focused textarea',async()=>{
  const state=await page.evaluate(async()=>{const v=fixture.panel;await v.setPanelTab('capture');const input=v.contentEl.querySelector('textarea');input.value='中文草稿';input.dispatchEvent(new Event('input'));input.focus();input.setSelectionRange(2,2);const size=fixture.files.size;const e=new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true,cancelable:true});input.dispatchEvent(e);await new Promise(r=>setTimeout(r,30));await v.render();return{same:input===v.contentEl.querySelector('textarea'),focused:document.activeElement===input,value:input.value,selection:input.selectionStart,saved:fixture.files.size-size};});
  assert.deepEqual(state,{same:true,focused:true,value:'中文草稿',selection:2,saved:0});
 });
 await check('explicit capture saves once and clears the retained editor',async()=>{await page.locator('.crisp-launchpad-panel-view button').filter({hasText:'记下'}).click();await page.waitForFunction(()=>fixture.files.size===35);assert.equal(await page.locator('.crisp-panel-capture-input').inputValue(),'');});
 await check('sidebar reports full total and exposes remaining inbox items',async()=>{await page.evaluate(()=>fixture.panel.setPanelTab('triage'));const text=await page.locator('.crisp-panel-header').innerText();assert.match(text,/28/);await page.getByRole('button',{name:/查看全部.*28/}).click();assert.equal(await page.locator('.crisp-panel-body .crisp-panel-task').count(),28);});
 await check('system findings can be opened from the complete queue',async()=>{await page.locator('.launchpad-tab').filter({hasText:'系统'}).click();assert.equal(await page.locator('.launchpad-finding-group').count(),1);const g=page.locator('.launchpad-finding-group').first();assert.match(await g.locator('.launchpad-finding-group-head').innerText(),/超过 3 天未整理[\s\S]*27/);await g.locator('.launchpad-finding-group-name').click();await g.getByRole('button',{name:/查看全部 27 项/}).click();assert.equal(await page.locator('.launchpad-finding-row').count(),27);await g.screenshot({path:path.join(out,'findings-wide.png')});await page.locator('.launchpad-finding-row').first().click();assert.match(await page.evaluate(()=>window.lastOpened),/item-0\.md$/);});
 await check('stage expansion stays in the selected stage and reveals all projects',async()=>{await page.locator('.launchpad-tab').filter({hasText:'创作'}).click();assert.equal(await page.getByText('内容 5',{exact:true}).count(),0);await page.getByRole('button',{name:/查看该阶段全部 6 篇/}).click();assert.equal(await page.getByText('内容 5',{exact:true}).count(),1);});
 await check('review preview excludes completed work and only confirmed selections create tasks',async()=>{
  await page.evaluate(()=>{const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);const key=module.exports.dateKeyFromTimestamp(yesterday.getTime());fixture.tempo.getCompletedOn=async date=>({date,tasks:date===key?[{id:'done',title:'整理积压收件箱：item-0',completedAt:yesterday.getTime()}]:[]});});
  await page.locator('.launchpad-tab').filter({hasText:'复盘'}).click();await page.getByRole('button',{name:'预览下一批行动'}).click();await page.locator('.launchpad-review-preview-modal input[type=checkbox]').first().waitFor();assert.equal(await page.evaluate(()=>fixture.tasks.size),0);assert.equal(await page.locator('.launchpad-review-preview-modal').getByText('整理积压收件箱：item-0',{exact:true}).count(),0);
  const boxes=page.locator('.launchpad-review-preview-modal input[type=checkbox]');for(let i=1;i<await boxes.count();i++)await boxes.nth(i).uncheck();await page.getByRole('button',{name:'生成选中行动'}).click();await page.waitForFunction(()=>fixture.tasks.size===1);assert.ok(await page.evaluate(()=>[...fixture.tasks.values()][0].notePath));
 });
 await check('review stops when the current task overview fails',async()=>{
  const stopped=await page.evaluate(async()=>{const original=fixture.tempo.getActionOverview;fixture.tempo.getActionOverview=async()=>{throw Error('unreadable current tasks');};try{await fixture.plugin.readReviewTasks();return false;}catch(_){return true;}finally{fixture.tempo.getActionOverview=original;}});assert.equal(stopped,true);
 });
 await check('review distinguishes same-title sources and cools down only the completed source',async()=>{
  const result=await page.evaluate(async()=>{
   const P=module.exports;const first='Topics/a/raw/inbox/材料.md',second='Topics/b/raw/inbox/材料.md';
   const context={health:{findings:[{code:'STALE_INBOX',path:first},{code:'STALE_INBOX',path:second}]}};
   const initial=P.suggestReviewActions(context).filter(s=>s.project==='收件箱');
   const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);const day=P.dateKeyFromTimestamp(yesterday.getTime());
   const sourceId=P.launchpadActionSourceId('收件箱:'+first,day);
   const task={id:'same-title-history',sourceId,title:'整理积压收件箱：材料',status:'done',completedAt:yesterday.getTime()};
   fixture.tasks.set(task.id,task);const original=fixture.tempo.getCompletedOn;
   fixture.tempo.getCompletedOn=async date=>({date,tasks:date===day?[{id:task.id,title:task.title,completedAt:task.completedAt}]:[]});
   try{const tasks=await fixture.plugin.readReviewTasks(new Date(),context);return{initial:initial.map(s=>s.link),remaining:P.suggestReviewActions({...context,tasks}).filter(s=>s.project==='收件箱').map(s=>s.link)};}finally{fixture.tasks.delete(task.id);fixture.tempo.getCompletedOn=original;}
  });assert.deepEqual(result,{initial:['Topics/a/raw/inbox/材料.md','Topics/b/raw/inbox/材料.md'],remaining:['Topics/b/raw/inbox/材料.md']});
 });
 if(process.env.LAUNCHPAD_TEMPO_SOURCE)await check('real Tempo preserves source identity for an old task completed yesterday',async()=>{
  const result=await page.evaluate(async()=>{
   const P=module.exports,first='Topics/a/raw/inbox/材料.md',second='Topics/b/raw/inbox/材料.md';
   const today=new Date(),yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);const old=new Date();old.setDate(old.getDate()-40);
   const todayKey=P.dateKeyFromTimestamp(today.getTime());
   const task={id:'old-source',sourceId:P.launchpadActionSourceId('收件箱:'+first,P.dateKeyFromTimestamp(old.getTime())),title:'整理积压收件箱：材料',status:'done',completedAt:yesterday.getTime(),triage:'processed',availability:'anytime',priority:'none',createdAt:old.getTime(),updatedAt:yesterday.getTime(),order:'a'};
   const db={tasks:{[task.id]:task},projects:{}};const context={health:{findings:[{code:'STALE_INBOX',path:first},{code:'STALE_INBOX',path:second}]}};
   const oldOverview=fixture.tempo.getActionOverview,oldHistory=fixture.tempo.getCompletedOn;
   fixture.tasks.set(task.id,task);
   fixture.tempo.getActionOverview=async()=>({apiVersion:1,licensed:true,...tempoSelectors.getActionOverview(db,todayKey)});
   fixture.tempo.getCompletedOn=async date=>({date,tasks:tempoSelectors.getCompletedOn(db,date)});
   try{const tasks=await fixture.plugin.readReviewTasks(today,context);return P.suggestReviewActions({...context,tasks}).filter(s=>s.project==='收件箱').map(s=>s.link);}finally{fixture.tempo.getActionOverview=oldOverview;fixture.tempo.getCompletedOn=oldHistory;fixture.tasks.delete(task.id);}
  });assert.deepEqual(result,['Topics/b/raw/inbox/材料.md']);
 });
 await check('new action opens Tempo dialog in place without switching views',async()=>{const r=await page.evaluate(async()=>{let modal=0;const cmds=[];fixture.tempo.openQuickAddModal=async()=>{modal++;return true;};const orig=fixture.app.commands.executeCommandById;fixture.app.commands.executeCommandById=id=>{cmds.push(id);return true;};try{await fixture.plugin.openNewAction();}finally{fixture.app.commands.executeCommandById=orig;delete fixture.tempo.openQuickAddModal;}return{modal,cmds};});assert.deepEqual(r,{modal:1,cmds:[]});});
 await check('review rhythm reads Pulse days and switches range',async()=>{await page.locator('.launchpad-tab').filter({hasText:'复盘'}).click();const card=page.locator('.launchpad-pulse-rhythm');assert.equal(await card.locator('.launchpad-pulse-bar').count(),30);assert.equal(await card.locator('.launchpad-pulse-bar.is-missing').count(),6);await card.getByRole('tab',{name:'7 天'}).click();assert.equal(await card.locator('.launchpad-pulse-bar').count(),7);await card.getByRole('tab',{name:'30 天'}).click();await card.screenshot({path:path.join(out,'rhythm.png')});});
 await check('rhythm card redraws when only Pulse day details change',async()=>{await page.locator('.launchpad-tab').filter({hasText:'复盘'}).click();const focusText=()=>page.evaluate(()=>[...fixture.main.contentEl.querySelectorAll('.launchpad-pulse-rhythm .launchpad-pulse-stat')].map(c=>c.textContent).join('|'));const before=await focusText();const changed=await page.evaluate(async()=>{const pulse=fixture.app.plugins.plugins['crisp-pulse'],orig=pulse.getRecentDays,mc=fixture.app.metadataCache,origCache=mc.getFileCache,memo=new WeakMap();mc.getFileCache=(f)=>{if(!memo.has(f))memo.set(f,origCache(f));return memo.get(f);};await fixture.main.render();await fixture.main.render();pulse.getRecentDays=async(n)=>{const r=await orig.call(pulse,n);r.days=r.days.map(d=>d.recorded?{...d,focusMinutes:50,tasksCompleted:2}:d);return r;};try{await fixture.main.render();return [...fixture.main.contentEl.querySelectorAll('.launchpad-pulse-rhythm .launchpad-pulse-stat')].map(c=>c.textContent).join('|');}finally{pulse.getRecentDays=orig;mc.getFileCache=origCache;await fixture.main.render({force:true});}});assert.notEqual(changed,before,'focus minutes and tasks changed while the score did not; the rhythm card must redraw');});
 await check('wide tabs render the two-layer cards in both themes',async()=>{for(const dark of [false,true]){await page.evaluate(d=>{document.body.classList.toggle('theme-dark',d);document.body.classList.toggle('theme-light',!d);fixture.main.contentEl.style.width='1100px';},dark);for(const name of ['今天','创作','知识','复盘','系统']){await page.locator('.launchpad-tab').filter({hasText:name}).click();const stray=await page.evaluate(()=>[...fixture.main.contentEl.querySelectorAll('.launchpad-card')].filter(c=>[...c.children].some(k=>!k.classList.contains('launchpad-card-header')&&!k.classList.contains('launchpad-inset'))).length);assert.equal(stray,0,`${name} stray card content`);await page.evaluate(()=>{fixture.main.contentEl.scrollTop=0;});await page.screenshot({path:path.join(out,`wide-${dark?'dark':'light'}-${name}.png`)});}}await page.locator('.launchpad-tab').filter({hasText:'今天'}).click();assert.match(await page.locator('.launchpad-today-strip').innerText(),/37\.5[\s\S]*贡献分[\s\S]*速记待处理/);});
 await check('all tabs fit a narrow pane in both themes',async()=>{for(const dark of [false,true]){await page.evaluate(d=>{document.body.classList.toggle('theme-dark',d);document.body.classList.toggle('theme-light',!d);fixture.main.contentEl.style.width='390px';fixture.main.contentEl.style.boxSizing='border-box';},dark);for(const name of ['今天','创作','知识','复盘','系统']){await page.locator('.launchpad-tab').filter({hasText:name}).click();if(name==='系统'){const h=await page.evaluate(()=>{const e=fixture.main.contentEl.querySelector('.launchpad-finding-group.is-open .launchpad-finding-path, .launchpad-finding-path');const g=e?.closest('.launchpad-finding-group');if(g&&!g.classList.contains('is-open'))g.querySelector('.launchpad-finding-group-name').click();return fixture.main.contentEl.querySelector('.launchpad-finding-path')?.getBoundingClientRect().height||0;});assert.ok(h>8,`narrow finding path height ${h}`);}const overflow=await page.evaluate(()=>fixture.main.contentEl.scrollWidth-fixture.main.contentEl.clientWidth);assert.ok(overflow<=1,`${name} overflow ${overflow}`);}await page.screenshot({path:path.join(out,dark?'narrow-dark.png':'narrow-light.png')});}});
 await check('Today opens the exact action, memo and active project destinations',async()=>{
  await page.evaluate(async()=>{
   fixture.main.contentEl.style.width='1000px';document.body.className='theme-light';
   const d=module.exports.dateKeyFromTimestamp(Date.now());
   const task=(id,title,bucket,status='todo')=>({id,title,bucket,status});
   fixture.tempo.getActionOverview=async()=>({apiVersion:1,licensed:true,tasks:[task('today','写今天的稿','today'),task('late','逾期核对','overdue'),task('waiting','等反馈','waiting'),task('done','完成归档','done','done'),...Array.from({length:20},(_,i)=>task(`more-${i}`,`行动 ${i}`,'today'))]});
   fixture.tempo.revealTask=async id=>{window.revealedTask=id;};
   const pulse=fixture.app.plugins.plugins['crisp-pulse'];
   pulse.getMemoBacklog=async()=>({from:'2026-01-02',to:'2026-01-08',days:7,pending:3});
   pulse.openMemoQuery=async args=>{window.memoQuery=args;};
   const File=fixture.files.values().next().value.constructor;
   function project(id,title,stage,status,publication,planned,age){
    const dir=`Topics/demo/content-projects/${id}`;
    const article=new File(`${dir}/article.md`,'',{content_role:'article',type:'output',title,stage:'drafting',status:'draft'});
    const control=new File(`${dir}/project.md`,'',{content_role:'project-control',type:'output',stage,status,publication_status:publication,planned_publish_at:planned});
    article.stat.mtime=control.stat.mtime=Date.now()-age*86400000;
    for(const f of [article,control]) fixture.files.set(f.path,f);
   }
   project('DUE','有计划发布日期','visual','draft','not-published',d,10);
   project('RECENT','最近编辑的稿','drafting','draft','not-published','',1);
   project('OLDER','较早的稿','research','draft','not-published','',5);
   project('PARKED','搁置项目','drafting','parked','not-published',d,0);
   project('LIVE','已上线项目','publish-ready','draft','live',d,0);
   project('REVIEW','复盘项目','reviewing','published','live',d,0);
   project('SCHEDULED','已排定发布','publish-ready','draft','scheduled',d,0);
   // The shared fixture's article-only drafts (内容 0–5) are active too; age them so ordering is decided by the cases below.
   for(const f of fixture.files.values()) if(/content-projects\/P-\d+\/article\.md$/.test(f.path)) f.stat.mtime=Date.now()-30*86400000;
   // XHS projects carry their state on article.md only; no project.md control card.
   // Their title lives only in the first H1, not in frontmatter.
   fixture.app.metadataCache.getFileCache=f=>({frontmatter:f.fm,headings:f.headings});
   function articleOnly(id,title,stage,status,age){const f=new File(`Topics/demo/content-projects/${id}/article.md`,'',{content_role:'article',type:'output',stage,status,publication_status:'not-published'});f.headings=[{level:1,heading:title}];f.stat.mtime=Date.now()-age*86400000;fixture.files.set(f.path,f);}
   articleOnly('XHS-DRAFT','只有稿件的项目','style-check','draft',3);
   articleOnly('XHS-PARKED','只有稿件的搁置项目','drafting','parked',0);
   const extra=new File('Topics/demo/content-projects/DUE/titles.md','',{content_role:'article',type:'output',title:'不应选中的支持文件',stage:'drafting',status:'draft'});
   fixture.files.set(extra.path, extra);
   await fixture.main.render();
  });
  await page.locator('.launchpad-tab').filter({hasText:'今天'}).click();
  const today=page.locator('.launchpad-page.is-active');
  const brief=today.locator('.launchpad-brief');
  assert.equal(await brief.locator('.launchpad-row-title').count(),3);
  await brief.getByRole('button',{name:/^逾期核对 · Tempo/}).press('Enter');
  assert.equal(await page.evaluate(()=>window.revealedTask),'late');
  await brief.getByRole('button',{name:'今天不再推荐：逾期核对'}).click();
  await page.waitForFunction(()=>!document.querySelector('.launchpad-brief').textContent.includes('逾期核对'));
  await today.getByRole('button',{name:/^行动 22：/}).click();
  const card=today.locator('.launchpad-action-card');
  assert.equal(await card.getByRole('tab',{name:/今日待办/}).getAttribute('aria-selected'),'true');
  assert.equal(await card.locator('.launchpad-action-item').count(),22);
  assert.equal(await card.getByRole('button',{name:/打开行动：等反馈|打开行动：完成归档/}).count(),0);
  await card.getByRole('button',{name:'打开行动：逾期核对'}).click();
  assert.equal(await page.evaluate(()=>window.revealedTask),'late');
  await today.getByRole('button',{name:/^速记待处理 3：/}).click();
  assert.deepEqual(await page.evaluate(()=>window.memoQuery),{from:'2026-01-02',to:'2026-01-08',converted:false});
  const projects=today.locator('.launchpad-today-projects');
  assert.deepEqual(await projects.locator('.launchpad-row-title').allTextContents(),['有计划发布日期','最近编辑的稿','只有稿件的项目']);
  assert.match(await projects.innerText(),/配图\/视觉/);
  await projects.getByRole('button',{name:'打开内容项目：有计划发布日期'}).click();
  assert.equal(await page.evaluate(()=>window.lastOpened),'Topics/demo/content-projects/DUE/article.md');
  await projects.getByRole('button',{name:'固定：最近编辑的稿'}).click();
  await page.waitForFunction(()=>document.querySelector('.launchpad-today-projects .launchpad-row-title').textContent==='最近编辑的稿');
  await page.evaluate(async()=>{fixture.app.workspace.getLastOpenFiles=()=>['Topics/demo/content-projects/OLDER/project.md'];await fixture.main.render();});
  assert.deepEqual(await projects.locator('.launchpad-row-title').allTextContents(),['最近编辑的稿','较早的稿','有计划发布日期']);
  await projects.getByRole('button',{name:'隐藏：较早的稿',exact:true}).click();
  await page.waitForFunction(()=>!document.querySelector('.launchpad-today-projects').textContent.includes('较早的稿'));
  await projects.getByRole('button',{name:/恢复隐藏/}).click();
  await page.waitForFunction(()=>document.querySelector('.launchpad-today-projects').textContent.includes('较早的稿'));
  for(const width of [1000,390]){
   await page.evaluate(w=>{fixture.main.contentEl.style.width=w+'px';fixture.main.contentEl.scrollTop=0;},width);
   assert.ok(await page.evaluate(()=>fixture.main.contentEl.scrollWidth-fixture.main.contentEl.clientWidth)<=1);
   await page.screenshot({path:path.join(out,`today-destinations-${width}.png`)});
  }
  await projects.getByRole('button',{name:'今天隐藏：较早的稿',exact:true}).click();
  await page.waitForFunction(()=>!document.querySelector('.launchpad-today-projects').textContent.includes('较早的稿'));
  assert.equal(await projects.getByRole('button',{name:/恢复隐藏/}).count(),0);
  await page.evaluate(async()=>{
   const key=module.exports.workKey(fixture.app);
   const prefs=JSON.parse(localStorage.getItem(key));
   localStorage.setItem(key,JSON.stringify({...prefs,today:'2000-01-01'}));
   await fixture.main.render();
  });
  assert.match(await projects.innerText(),/较早的稿/);
  assert.match(await brief.innerText(),/逾期核对/);
 });
 await check('pending center: filter, open source, postpone, mute, restore, refresh after processing',async()=>{
  const center=page.locator('.launchpad-pending');
  await center.getByRole('button',{name:'展开处理'}).click();
  const source=center.getByLabel('筛选来源'),rows=center.locator('.launchpad-pending-entry');
  await source.selectOption('tempo');
  await center.getByLabel('筛选紧急程度').selectOption('urgent');
  assert.equal(await rows.count(),1);
  await page.evaluate(()=>{window.revealedTask=null;});
  await rows.first().getByRole('button',{name:/^处理：/}).press('Enter');
  assert.equal(await page.evaluate(()=>window.revealedTask),'late');
  await center.getByLabel('筛选紧急程度').selectOption('all');
  await source.selectOption('inbox');
  await center.getByLabel('筛选积压时间').selectOption('14');
  assert.equal(await rows.count(),0);
  await center.getByLabel('筛选积压时间').selectOption('all');
  assert.equal(await rows.count(),8);
  await center.getByRole('button',{name:/显示更多/}).click();
  assert.equal(await rows.count(),16);
  const label=await rows.first().locator('.launchpad-row-title').innerText();
  await rows.first().getByRole('button',{name:/^明天提醒/}).click();
  await page.evaluate(()=>fixture.main.render({force:true}));
  assert.equal(await source.inputValue(),'inbox');
  assert.ok(!(await rows.locator('.launchpad-row-title').allTextContents()).includes(label));
  await rows.first().getByRole('button',{name:/^不再提示/}).click();
  await center.getByRole('button',{name:/已暂缓/}).click();
  assert.equal(await rows.count(),2);
  await rows.first().getByRole('button',{name:/^恢复提示/}).click();
  assert.equal(await rows.count(),1);
  await rows.first().getByRole('button',{name:/^恢复提示/}).click();
  await center.getByRole('button',{name:/待处理列表/}).click();
  await rows.first().getByRole('button',{name:/^处理：/}).click();
  assert.match(await page.evaluate(()=>window.lastOpened),/raw\/inbox\/.+\.md$/);
  await page.evaluate(async()=>{const file=fixture.files.get(window.lastOpened);file.fm.routing_status='processed';file.stat.mtime++;await fixture.main.render();});
  assert.ok(!(await rows.locator('.launchpad-row-title').allTextContents()).includes(label));
  for(const width of [1000,390]){
   await page.evaluate(dark=>{document.body.className=dark?'theme-dark':'theme-light';},width===390);
   await page.evaluate(w=>{fixture.main.contentEl.style.width=w+'px';},width);
   await center.evaluate(el=>el.scrollIntoView({block:'start'}));
   assert.ok(await center.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await page.screenshot({path:path.join(out,`pending-${width}.png`)});
  }
  await rows.first().getByRole('button',{name:/^明天提醒/}).click();
  await rows.first().getByRole('button',{name:/^不再提示/}).click();
  await page.evaluate(async()=>{
   document.body.className='theme-light';
   const key=Object.keys(localStorage).find(name=>name.endsWith(':pending'));
   const prefs=JSON.parse(localStorage.getItem(key));
   for(const id of Object.keys(prefs)) if(prefs[id]!=='mute')prefs[id]='2000-01-01';
   localStorage.setItem(key,JSON.stringify(prefs));
   fixture.app.plugins.enabledPlugins.delete('crisp-tempo');
   fixture.app.plugins.enabledPlugins.delete('crisp-pulse');
   await fixture.main.render({force:true});
  });
  assert.match(await center.innerText(),/Tempo 行动不可用.*Pulse 速记不可用/);
  await center.getByRole('button',{name:/已暂缓/}).click();
  assert.equal(await rows.count(),1);
  assert.match(await rows.innerText(),/不再提示/);
  await page.evaluate(async()=>{
   for(const id of ['crisp-tempo','crisp-pulse'])fixture.app.plugins.enabledPlugins.add(id);
   await fixture.main.render({force:true});
  });
 });
 await check('agent center: handoff copies edited text and changes nothing',async()=>{
  await page.evaluate(async()=>{
   document.body.className='theme-light';fixture.main.contentEl.style.width='1000px';
   fixture.files.set('AGENTS.md',new (fixture.files.values().next().value.constructor)('AGENTS.md'));
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copied=text;}}});
   await fixture.main.render();
  });
  await page.locator('.launchpad-tab').filter({hasText:'今天'}).click();
  const state=()=>page.evaluate(()=>JSON.stringify([[...fixture.files].map(([p,f])=>[p,f.content,f.fm]),[...fixture.raw],[...fixture.tasks]]));
  const before=await state();
  const center=page.locator('.launchpad-agent');
  await center.getByRole('button',{name:'生成交接'}).click();
  const modal=page.locator('.launchpad-agent-modal'),draft=modal.locator('textarea');
  await page.waitForFunction(()=>document.querySelector('.launchpad-agent-modal textarea')?.value.includes('## 下一步'));
  assert.match(await draft.inputValue(),/AGENTS\.md/);
  const scope=modal.locator('select'),values=await scope.locator('option').evaluateAll(list=>list.map(o=>o.value));
  assert.ok(values.length>1);
  await draft.fill('我改过的交接');
  await scope.selectOption(values[1]);
  await page.waitForFunction(()=>document.querySelector('.launchpad-agent-modal textarea').value.includes('## 下一步'));
  await scope.selectOption(values[0]);
  await page.waitForFunction(()=>document.querySelector('.launchpad-agent-modal textarea').value==='我改过的交接');
  await modal.getByRole('button',{name:'复制'}).click();
  await page.waitForFunction(()=>window.copied==='我改过的交接');
  await scope.selectOption(values[1]);
  await page.waitForFunction(()=>document.querySelector('.launchpad-agent-modal textarea').value.includes('## 下一步'));
  await page.screenshot({path:path.join(out,'agent-handoff.png')});
  await page.evaluate(()=>document.querySelector('.modal-container').remove());
  await page.evaluate(()=>{fixture.tempo.getCompletedOn=async date=>({date,tasks:[{id:date,title:'做完 '+date,completedAt:Date.now()-86400000}]});});
  await center.getByRole('button',{name:'生成：周复盘素材'}).click();
  await page.waitForFunction(()=>document.querySelector('.launchpad-agent-modal textarea')?.value.includes('## 下周打算'));
  assert.match(await draft.inputValue(),/## 本周完成\n- \d{4}-\d{2}-\d{2} 做完/);
  await page.evaluate(()=>document.querySelector('.modal-container').remove());
  assert.equal(await state(),before);
 });
 await check('agent center: previews run fixed read-only commands, show failures and retry',async()=>{
  const center=page.locator('.launchpad-agent');
  assert.equal(await center.getByRole('button',{name:'预览：整理收件箱'}).isDisabled(),true);
  await page.evaluate(async()=>{
   window.calls=[];window.originalRun=[fixture.plugin.canRunAnks,fixture.plugin.runAnks];
   let fail=true;
   fixture.plugin.canRunAnks=()=>true;
   fixture.plugin.runAnks=async args=>{window.calls.push(args.join(' '));if(fail){fail=false;throw Error('python missing');}return '[WOULD-MOVE] Topics/demo/raw/inbox/item-1.md -> Topics/demo/knowledge/item-1.md\n';};
   await fixture.main.render();
  });
  await center.getByRole('button',{name:'预览：整理收件箱'}).click();
  const modal=page.locator('.launchpad-agent-modal');
  await modal.getByText(/python missing/).waitFor();
  await modal.getByRole('button',{name:'重试'}).click();
  await modal.getByText(/1 项待移动/).waitFor();
  assert.deepEqual(await page.evaluate(()=>window.calls),['route fix --dry-run','route fix --dry-run']);
  for(const width of [1000,390]){
   await page.setViewportSize({width:width===390?430:1200,height:900});
   await page.evaluate(dark=>{document.body.className=dark?'theme-dark':'theme-light';},width===390);
   await page.screenshot({path:path.join(out,'agent-modal-'+width+'.png')});
   assert.ok(await modal.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  }
  await modal.getByRole('button',{name:'带入交接'}).click();
  await page.waitForFunction(()=>document.querySelector('.launchpad-agent-modal textarea')?.value.includes('item-1.md'));
  await page.evaluate(()=>document.querySelector('.modal-container').remove());
  await page.setViewportSize({width:1200,height:900});
  for(const width of [1000,390]){
   await page.evaluate(([w,dark])=>{document.body.className=dark?'theme-dark':'theme-light';fixture.main.contentEl.style.width=w+'px';},[width,width===390]);
   await center.evaluate(el=>el.scrollIntoView({block:'start'}));
   assert.ok(await center.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await page.screenshot({path:path.join(out,'agent-'+width+'.png')});
  }
  await page.evaluate(async()=>{document.body.className='theme-light';fixture.main.contentEl.style.width='1000px';[fixture.plugin.canRunAnks,fixture.plugin.runAnks]=window.originalRun;await fixture.main.render();});
 });
 await check('home pairs today’s brief with resume work on wide panes and honours a custom order',async()=>{
  const home=page.locator('.launchpad-home:visible'),boxes=()=>home.locator('[data-card="brief"],[data-card="resume"]').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return [n.dataset.card,Math.round(r.top),Math.round(r.left),Math.round(r.width)];}));
  await page.evaluate(async()=>{document.body.className='theme-light';fixture.main.contentEl.style.cssText='width:1100px;box-sizing:border-box;';await fixture.main.render({force:true});});
  await page.locator('.launchpad-tab').filter({hasText:'今天'}).click();
  await page.getByRole('button',{name:'自定义首页'}).click();
  await page.locator('.launchpad-layout-modal').getByRole('button',{name:'恢复默认布局'}).click();
  assert.equal(await home.evaluate(grid=>{const b=grid.querySelector('[data-card="brief"]'),r=grid.querySelector('[data-card="resume"]');return b&&r&&b.parentElement===r.parentElement&&b.parentElement!==grid;}),true);
  const wide=await boxes(),brief=wide.find(box=>box[0]==='brief'),resume=wide.find(box=>box[0]==='resume');
  assert.equal(brief[1],resume[1]);
  assert.ok(resume[2]>brief[2],`resume should start right of brief: ${JSON.stringify(wide)}`);
  await page.screenshot({path:path.join(out,'home-pair-1100.png'),animations:'disabled'});
  await page.evaluate(()=>{fixture.main.contentEl.style.cssText='width:390px;box-sizing:border-box;';});
  const narrow=await boxes();
  assert.ok(narrow.find(box=>box[0]==='resume')[1]>narrow.find(box=>box[0]==='brief')[1]);
  assert.ok(await home.evaluate(grid=>grid.scrollWidth<=grid.clientWidth+1));
  await page.evaluate(()=>{fixture.main.contentEl.style.cssText='width:1100px;box-sizing:border-box;';});
  await page.getByRole('button',{name:'自定义首页'}).click();
  const editor=page.locator('.launchpad-layout-modal');
  await editor.getByRole('button',{name:'上移 继续上次的工作'}).click();
  await editor.getByRole('button',{name:'保存布局'}).click();
  assert.equal(await home.evaluate(grid=>{const b=grid.querySelector('[data-card="brief"]'),r=grid.querySelector('[data-card="resume"]');return b&&r&&b.parentElement===grid&&r.parentElement===grid;}),true);
  await page.getByRole('button',{name:'自定义首页'}).click();
  await page.locator('.launchpad-layout-modal').getByRole('button',{name:'恢复默认布局'}).click();
  await page.evaluate(async()=>{fixture.main.contentEl.style.width='1000px';await fixture.main.render({force:true});});
 });
 await check('continue reading lists half-read notes, resumes through Reading Rail and hides until read again',async()=>{
  await page.evaluate(async()=>{const p='Topics/demo/raw/articles/long.md',f=new (fixture.files.get('Topics/demo/knowledge/k.md').constructor)(p,'',{type:'raw',title:'一篇读到一半的长文'});f.stat.size=9000;fixture.files.set(p,f);
   window.railAt=Date.now();window.resumed=[];
   fixture.app.plugins.enabledPlugins.add('crisp-reading-rail');fixture.app.plugins.plugins['crisp-reading-rail']={readingApiVersion:1,getReadingPositions:()=>[{path:p,progress:.42,headingText:'第二节',updatedAt:window.railAt}],continueReading:async path=>{resumed.push(path);return true;}};
   fixture.main.contentEl.style.width='1100px';await fixture.main.render();});
  const card=page.locator('.launchpad-reading:visible');
  assert.match(await card.innerText(),/继续读[\s\S]*一篇读到一半的长文[\s\S]*读到 42% · 第二节/);
  await page.screenshot({path:path.join(out,'reading-1100.png'),animations:'disabled',fullPage:true});
  await page.evaluate(()=>{fixture.main.contentEl.style.width='390px';});
  assert.ok(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.evaluate(()=>{fixture.main.contentEl.style.width='1100px';});
  await card.getByRole('button',{name:'继续读：一篇读到一半的长文'}).click();
  assert.deepEqual(await page.evaluate(()=>window.resumed),['Topics/demo/raw/articles/long.md']);
  await card.getByRole('button',{name:/^不再显示/}).click();
  await card.waitFor({state:'detached'});
  await page.evaluate(async()=>{window.railAt+=1000;await fixture.main.render();});
  assert.equal(await card.count(),1);
  await page.evaluate(async()=>{fixture.app.plugins.enabledPlugins.delete('crisp-reading-rail');delete fixture.app.plugins.plugins['crisp-reading-rail'];fixture.files.delete('Topics/demo/raw/articles/long.md');await fixture.main.render();});
  assert.equal(await card.count(),0);
 });
 await check('new content project: live ID, IME and failed create keep the form, Enter creates once',async()=>{
  await page.evaluate(()=>{const p=fixture.plugin;window.made=[];window.failMake=true;p.lastCapabilities={perTopic:{demo:{profiles:{wechat:['deep-essay','custom-kind']}}}};p.canRunAnks=()=>true;p.tempoApi=()=>({});
   p.createContentProject=async o=>{made.push(o);if(failMake)throw Error('disk full');return{contentId:'X',validation:{status:'passed'},publishAction:{status:'none'}};};
   new ContentProjectCreateModal(fixture.app,p,{render:async()=>{window.rendered=1;}},{topic:'demo',platform:'wechat'}).open();});
  const m=page.locator('.launchpad-slip');const title=m.getByLabel('项目标题');await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='项目标题');
  await title.fill('新的标题');assert.match(await m.locator('.launchpad-slip-note').first().innerText(),/WECHAT-\d{8}-CONTENT/);
  await m.getByLabel('英文简称').fill('agent os');assert.match(await m.locator('.launchpad-slip-note').first().innerText(),/WECHAT-\d{8}-AGENT-OS/);
  await m.getByLabel('计划发布日',{exact:true}).fill('2027-01-08');assert.match(await m.innerText(),/Tempo 里会建一条/);
  assert.equal(await m.getByRole('radiogroup',{name:'创作轨道'}).getAttribute('aria-label'),null);await m.getByRole('radio',{name:'custom kind'}).check();await m.getByRole('radio',{name:'AI Frontiers'}).check();
  await title.evaluate(x=>x.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true})));assert.equal(await page.evaluate(()=>made.length),0);
  await title.press('Enter');await page.waitForFunction(()=>made.length===1&&!document.querySelector('.launchpad-slip-ok').disabled);assert.equal(await title.inputValue(),'新的标题');
  await page.evaluate(()=>{failMake=false;});await title.press('Enter');await m.waitFor({state:'detached'});
  assert.deepEqual(await page.evaluate(()=>[made.length,made[1],rendered]),[2,{title:'新的标题',slug:'agent os',profile:'custom-kind',track:'ai-frontiers',topic:'demo',platform:'wechat',plannedPublishAt:'2027-01-08'},1]);
 });
 await check('advance content project: reads the file, failed save keeps edits, Enter saves once',async()=>{
  await page.evaluate(()=>{const p=fixture.plugin;window.saved=[];window.failSave=true;window.rendered=0;p.tempoApi=()=>({});
   p.updateContentProject=async(dir,o)=>{saved.push([dir,o]);if(failSave)throw Error('disk full');return{publishAction:{status:'none'}};};
   const app={...fixture.app,vault:{adapter:{exists:async x=>!x.includes('gone'),read:async()=>'stage: "visual"\nstatus: draft\nnext_action: "等封面"\nplanned_publish_at: "2027-01-08"\n'}}};
   window.advance=dir=>new ContentProjectStageModal(app,p,{render:async()=>{window.rendered++;}},dir,'试推进').open();advance('Topics/demo/content-projects/P-1');});
  const m=page.locator('.launchpad-slip'),next=m.getByLabel('下一步');await page.waitForFunction(()=>document.activeElement?.id==='launchpad-slip-next');
  assert.equal(await next.inputValue(),'等封面');assert.equal(await m.getByLabel('计划发布日',{exact:true}).inputValue(),'2027-01-08');assert.match(await m.innerText(),/P-1/);
  assert.equal(await m.getByRole('radio',{name:'配图/视觉'}).isChecked(),true);assert.equal(await m.getByRole('radio',{name:'草稿',exact:true}).isChecked(),true);assert.equal(await m.getByRole('radio').count(),17);
  await next.fill('发出去');await m.getByRole('radio',{name:'待复盘'}).check();await m.getByRole('radio',{name:'已发布'}).check();assert.match(await m.innerText(),/保存后记为已发布/);
  await next.press('Enter');await page.waitForFunction(()=>saved.length===1&&!document.querySelector('.launchpad-slip-ok').disabled);assert.equal(await next.inputValue(),'发出去');
  await page.evaluate(()=>{failSave=false;});await m.getByRole('button',{name:'保存状态'}).click();await m.waitFor({state:'detached'});
  assert.deepEqual(await page.evaluate(()=>[saved.length,saved[1],rendered]),[2,['Topics/demo/content-projects/P-1',{stage:'reviewing',status:'published',nextAction:'发出去',plannedPublishAt:'2027-01-08',title:'试推进'}],1]);
  await page.evaluate(()=>advance('Topics/demo/content-projects/gone'));await m.waitFor();assert.match(await m.innerText(),/无法读取项目配置/);assert.equal(await m.locator('.launchpad-slip-ok').count(),0);assert.equal(await m.locator('.launchpad-slip-rule').count(),1);
 });
 await check('new note: fields follow the type, failed create keeps the form, Enter creates once and opens it',async()=>{
  await page.evaluate(()=>{const p=fixture.plugin;window.notes=[];window.opened=[];window.failNote=true;p.listTopics=()=>['demo','work'];
   p.createNote=async o=>{notes.push({...o});if(failNote)throw Error('disk full');return{path:'x.md'};};p.openNewNote=async f=>{opened.push(f.path);};
   document.querySelectorAll('.modal').forEach(x=>x.remove());window.newNote=()=>new NewNoteModal(fixture.app,p).open();newNote();});
  const m=page.locator('.launchpad-slip'),title=m.getByLabel('标题',{exact:true}),radio=name=>m.getByRole('radio',{name,exact:true});
  await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='标题');assert.equal(await radio('收集箱').isChecked(),true);assert.equal(await m.getByRole('radio').count(),10);
  await title.fill('读书');await title.evaluate(x=>x.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true})));assert.equal(await page.evaluate(()=>notes.length),0);
  await radio('来源').check();await radio('待读').check();await m.getByLabel('链接，可不填').fill('https://a.b');await page.screenshot({path:path.join(out,'new-note-source.png')});
  await radio('内容草稿').check();assert.equal(await radio('通用').isChecked(),true);await radio('已发布').check();
  assert.equal(await radio('通用').count(),0);assert.equal(await radio('公众号').isChecked(),true);assert.equal(await radio('已发布').evaluate(x=>x===document.activeElement),true);
  await m.getByLabel('发布日期',{exact:true}).fill('2026-12-01');await radio('work').check();await page.screenshot({path:path.join(out,'new-note-content.png')});
  await title.press('Enter');await page.waitForFunction(()=>notes.length===1&&!document.querySelector('.launchpad-slip-ok').disabled);assert.equal(await title.inputValue(),'读书');
  await page.evaluate(()=>{failNote=false;});await title.press('Enter');await m.waitFor({state:'detached'});
  const r=await page.evaluate(()=>[notes.length,notes[1],opened]);assert.equal(r[0],2);assert.deepEqual(r[2],['x.md']);
  for(const [k,v] of Object.entries({kind:'content',title:'读书',topic:'work',status:'published',platform:'wechat',publishedAt:'2026-12-01'}))assert.equal(r[1][k],v,k);
  await page.evaluate(()=>newNote());await radio('问题').check();assert.equal(await radio('待处理').isChecked(),true);await radio('研究').check();await m.getByLabel('研究项目，用作目录名').waitFor();
  await page.evaluate(()=>{fixture.plugin.listTopics=()=>[];document.querySelector('.modal')?.remove();newNote();});assert.match(await m.innerText(),/还没有 Topic/);assert.equal(await m.locator('.launchpad-slip-ok').count(),0);
 });
 await browser.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({time:new Date().toISOString(),results},null,2));console.log(JSON.stringify(results,null,2));if(results.some(r=>!r.pass))process.exitCode=1;
})().catch(async e=>{console.error(e);await browser?.close();process.exitCode=1;});

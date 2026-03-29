// 测试引擎 v5 — 完整重写，无历史垃圾代码
(function(){
  'use strict';
  var cfg={}, currentQ=0, answers=[], totalScore=0;

  function _boot(){
    if(typeof window.QUIZ_CONFIG==='undefined'){ console.warn('QUIZ_CONFIG未定义'); return; }
    cfg=window.QUIZ_CONFIG;
    // _beautyMode：颜值测试自己管交互，引擎只负责粒子和樱花
    if(cfg._beautyMode){
      _createSakura();
      _createParticles();
      return;
    }
    if(cfg.photoMode){ _initPhotoMode(); return; }
    if(!cfg.questions||cfg.questions.length===0){ console.warn('questions未定义'); return; }
    answers=new Array(cfg.questions.length).fill(null);
    _createSakura();
    _createParticles();
    _showScreen('start-screen');
    var b=document.getElementById('start-btn');
    if(b) b.onclick=startQuiz;
  }

  function _createParticles(){
    var c=document.getElementById('particles-bg');
    if(!c) return;
    var em=cfg.particles||['✨','💫','🌸','⭐'];
    for(var i=0;i<8;i++){
      var el=document.createElement('div');
      el.className='particle';
      el.textContent=em[i%em.length];
      el.style.cssText='left:'+Math.random()*100+'%;font-size:'+(0.65+Math.random()*0.85)+'rem;animation-duration:'+(10+Math.random()*16)+'s;animation-delay:'+(Math.random()*20)+'s';
      c.appendChild(el);
    }
  }

  function _createSakura(){
    if(document.getElementById('sakura-layer')) return;
    var layer=document.createElement('div');
    layer.id='sakura-layer'; layer.className='sakura-container';
    document.body.appendChild(layer);
    var cols=['#ffb7c5','#ffc0cb','#ff85a1','#ffadc5','#ffd1dc'];
    for(var i=0;i<12;i++){
      var s=document.createElement('div');
      s.className='sakura';
      var sz=8+Math.random()*10;
      var drift=-60+Math.random()*120;
      s.style.left=Math.random()*105+'%';
      s.style.width=sz+'px'; s.style.height=sz+'px';
      s.style.background='radial-gradient(circle at 30% 30%,'+cols[i%cols.length]+','+cols[(i+2)%cols.length]+')';
      s.style.animationDuration=(6+Math.random()*10)+'s';
      s.style.animationDelay=(Math.random()*12)+'s';
      s.style.setProperty('--drift',drift+'px');
      s.style.opacity='0';
      s.style.borderRadius=Math.random()>0.5?'50% 0 50% 0':'0 50% 0 50%';
      layer.appendChild(s);
    }
  }

  function _showScreen(id){
    var screens=['start-screen','quiz-screen','result-screen'];
    for(var i=0;i<screens.length;i++){
      var el=document.getElementById(screens[i]);
      if(el) el.style.display=(screens[i]===id?'block':'none');
    }
  }

  function startQuiz(){
    currentQ=0;
    _showScreen('quiz-screen');
    _buildQuestions();
    _updateNav();
  }

  function _buildQuestions(){
    var c=document.getElementById('questions-container');
    if(!c) return;
    c.innerHTML='';
    var labels=['A','B','C','D'];
    for(var idx=0;idx<cfg.questions.length;idx++){
      (function(i){
        var q=cfg.questions[i];
        var card=document.createElement('div');
        card.className='qcard'+(i===0?' active':'');
        card.id='qcard-'+i;
        var optsHtml='';
        for(var oi=0;oi<q.opts.length;oi++){
          optsHtml+='<button class="qopt" data-qi="'+i+'" data-oi="'+oi+'">'
            +'<span class="qlabel">'+labels[oi]+'</span>'
            +'<span class="qopt-text">'+q.opts[oi].replace(/^[A-D]\.\s*/,'')+'</span>'
            +'</button>';
        }
        card.innerHTML=
          '<div class="qcard-head">'
          +'<div class="qnum">'+(i+1)+'<span class="qnum-total">/'+cfg.questions.length+'</span></div>'
          +'<span class="qemotion">'+(q.emotion||'')+'</span>'
          +'</div>'
          +'<div class="qtext">'+q.text+'</div>'
          +'<div class="qopts">'+optsHtml+'</div>';
        var btns=card.querySelectorAll('.qopt');
        for(var b=0;b<btns.length;b++){
          (function(btn){
            btn.addEventListener('click',function(){
              var qi=parseInt(this.getAttribute('data-qi'));
              var oi=parseInt(this.getAttribute('data-oi'));
              answers[qi]=oi;
              var siblings=this.closest('.qopts').querySelectorAll('.qopt');
              for(var s=0;s<siblings.length;s++) siblings[s].classList.remove('sel');
              this.classList.add('sel');
              var nxt=document.getElementById('btn-next');
              if(nxt) nxt.disabled=false;
              if(qi<cfg.questions.length-1){
                var cqi=qi, coi=oi;
                setTimeout(function(){ if(answers[cqi]===coi) nextQ(); },500);
              }
            });
          })(btns[b]);
        }
        c.appendChild(card);
      })(idx);
    }
  }

  function _updateNav(){
    var pct=((currentQ+1)/cfg.questions.length)*100;
    var bar=document.getElementById('progress-bar'); if(bar) bar.style.width=pct+'%';
    var cnt=document.getElementById('q-count'); if(cnt) cnt.textContent=(currentQ+1)+' / '+cfg.questions.length;
    var prev=document.getElementById('btn-prev');
    var next=document.getElementById('btn-next');
    if(prev){ prev.disabled=(currentQ===0); prev.style.opacity=(currentQ===0)?'0.28':'1'; }
    if(next){
      next.textContent=(currentQ===cfg.questions.length-1)?'看结果 💗':'下一题 →';
      next.disabled=(answers[currentQ]===null);
    }
  }

  function nextQ(){
    if(answers[currentQ]===null) return;
    if(currentQ===cfg.questions.length-1){ _showResult(); return; }
    document.getElementById('qcard-'+currentQ).classList.remove('active');
    currentQ++;
    document.getElementById('qcard-'+currentQ).classList.add('active');
    _updateNav();
  }
  function prevQ(){
    if(currentQ===0) return;
    document.getElementById('qcard-'+currentQ).classList.remove('active');
    currentQ--;
    document.getElementById('qcard-'+currentQ).classList.add('active');
    _updateNav();
  }

  function _showResult(){
    _showScreen('result-screen');
    if(cfg.cityMode){ _showCityResult(); return; }

    totalScore=0;
    for(var i=0;i<answers.length;i++){
      var a=answers[i];
      var q=cfg.questions[i];
      // 支持自定义 scores 数组，否则默认 A=4 B=3 C=2 D=1
      var scoreMap=(q&&q.scores&&q.scores.length)?q.scores:[4,3,2,1];
      totalScore+=(a===null)?1:(scoreMap[a]!==undefined?scoreMap[a]:1);
    }
    var maxScore=cfg.questions.length*4;
    var minScore=cfg.questions.length;
    var pct=(totalScore-minScore)/(maxScore-minScore);

    setTimeout(function(){
      var circle=document.getElementById('score-circle');
      if(circle) circle.style.strokeDashoffset=''+(314-(pct*314));
      var snum=document.getElementById('score-num');
      if(snum){
        var n=0, target=totalScore;
        var t=setInterval(function(){ n+=Math.ceil(target/25); if(n>=target){n=target;clearInterval(t);} snum.textContent=n; },40);
      }
      var smax=document.getElementById('score-max'); if(smax) smax.textContent='/ '+maxScore;
    },300);

    var result=null;
    for(var r=0;r<cfg.results.length;r++){
      if(pct>=cfg.results[r].minPct&&pct<=cfg.results[r].maxPct){result=cfg.results[r];break;}
    }
    if(!result) result=cfg.results[cfg.results.length-1];

    var re=document.getElementById('result-emoji'); if(re) re.textContent=result.emoji||'✨';
    var rt=document.getElementById('result-type'); if(rt) rt.textContent=result.type;
    var rl=document.getElementById('result-tagline'); if(rl) rl.textContent=result.tagline;
    var rd=document.getElementById('result-desc'); if(rd) rd.textContent=result.desc;

    if(result.bars){
      var barsEl=document.getElementById('result-bars');
      if(barsEl){
        var html='';
        for(var b=0;b<result.bars.length;b++){
          var bar=result.bars[b];
          html+='<div class="bar-row"><span class="bar-lbl">'+bar.label+'</span>'
            +'<div class="bar-track"><div class="bar-fill" style="width:0%;background:'+bar.color+'" data-p="'+bar.pct+'"></div></div>'
            +'<span class="bar-pct">'+bar.pct+'%</span></div>';
        }
        barsEl.innerHTML=html;
        setTimeout(function(){
          var fills=document.querySelectorAll('.bar-fill');
          for(var f=0;f<fills.length;f++) fills[f].style.width=fills[f].getAttribute('data-p')+'%';
        },700);
      }
    }
    // P2: 缓存结果到 localStorage
    try{
      localStorage.setItem('quiz_last_'+cfg.name, JSON.stringify({
        type:result.type, score:totalScore, maxScore:maxScore,
        tagline:result.tagline, ts:Date.now()
      }));
    }catch(e){}
    _callKimi(result,totalScore,maxScore,null);
  }

  function _showCityResult(){
    var cityScores={};
    for(var i=0;i<answers.length;i++){
      if(answers[i]===null) continue;
      var tag=cfg.questions[i].cityTags[answers[i]];
      cityScores[tag]=(cityScores[tag]||0)+1;
    }
    var topCity='chengdu', topScore=0;
    var keys=Object.keys(cityScores);
    for(var k=0;k<keys.length;k++){
      if(cityScores[keys[k]]>topScore){topScore=cityScores[keys[k]];topCity=keys[k];}
    }
    var result=cfg.cityResults[topCity];

    var scoreRing=document.getElementById('score-ring-wrap'); if(scoreRing) scoreRing.style.display='none';
    var cityPhoto=document.getElementById('city-photo-wrap'); if(cityPhoto) cityPhoto.style.display='none';

    var re=document.getElementById('result-emoji'); if(re) re.textContent=result.emoji||'🌆';
    var rt=document.getElementById('result-type'); if(rt) rt.textContent=result.cityName||result.type;
    var rl=document.getElementById('result-tagline'); if(rl) rl.textContent=result.tagline;
    var rd=document.getElementById('result-desc'); if(rd) rd.textContent=result.desc;

    var barsEl=document.getElementById('result-bars');
    if(barsEl&&result.tags){
      var colors=result.tagColors||[];
      var tagsHtml='';
      for(var t=0;t<result.tags.length;t++){
        var c=colors[t]||'#6366f1';
        tagsHtml+='<span class="persona-tag" style="background:linear-gradient(135deg,'+c+','+c+'cc)">'+result.tags[t]+'</span>';
      }
      barsEl.innerHTML=tagsHtml;
    }
    if(typeof window._onCityResult==='function') window._onCityResult(topCity,result);
    try{
      localStorage.setItem('quiz_last_'+cfg.name, JSON.stringify({
        type:result.cityName||result.type, cityKey:topCity, ts:Date.now()
      }));
    }catch(e){}
    _callKimi(result,null,null,topCity);
  }

  function _callKimi(result,score,maxScore,cityKey){
    var el=document.getElementById('kimi-analysis');
    if(!el) return;
    el.innerHTML='<div class="kimi-loading"><div class="dots"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div><span>分析中，稍等一下～</span></div>';
    if(typeof cfg.kimiPrompt!=='function'){ el.textContent=result.fallbackInsight||'感谢你认真完成测试 💕'; return; }
    var labels=['A','B','C','D'];
    var answerDetail='';
    if(cfg.questions){
      for(var i=0;i<cfg.questions.length;i++){
        var a=answers[i];
        var q=cfg.questions[i];
        var chosenOpt=(a!==null&&q.opts&&q.opts[a])?q.opts[a]:'未作答';
        answerDetail+='第'+(i+1)+'题：「'+q.text+'」\n  选择了：'+chosenOpt+'\n';
      }
    }
    var prompt=cfg.kimiPrompt(result,score,maxScore,answerDetail,cityKey);
    var fallback=result.fallbackInsight||'感谢你认真完成测试 💕';
    // 超时控制
    var controller=window.AbortController?new AbortController():null;
    var timer=controller?setTimeout(function(){controller.abort();},20000):null;
    fetch('/kimi',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({model:'moonshot-v1-8k',messages:[{role:'user',content:prompt}],temperature:0.88,max_tokens:500}),
      signal:controller?controller.signal:undefined
    })
    .then(function(r){
      if(timer) clearTimeout(timer);
      if(!r.ok) throw new Error('HTTP '+r.status);
      return r.json();
    })
    .then(function(data){
      if(data.error){ el.innerHTML='<span style="color:#b07090;font-size:.84rem">'+fallback+'</span>'; return; }
      var text=data.choices&&data.choices[0]&&data.choices[0].message&&data.choices[0].message.content;
      if(text) _typeWriter(el,text);
      else{
        el.innerHTML='<span style="color:#b07090;font-size:.84rem">服务繁忙，请稍后重试</span>'
          +'<button onclick="window._kimiRetry&&window._kimiRetry()" style="'
          +'margin-top:12px;padding:9px 20px;background:var(--accent);color:#fff;border:none;'
          +'border-radius:12px;font-size:.82rem;cursor:pointer;font-weight:600;display:block;width:100%'
          +'">↺ 重新获取 AI 分析</button>';
      }
    })
    .catch(function(e){
      if(timer) clearTimeout(timer);
      console.warn('Kimi fetch error:',e.message);
      var errMsg=e.name==='AbortError'?'分析超时':'网络异常，AI 分析暂时不可用';
      el.innerHTML='<div style="color:#b07090;font-size:.84rem;line-height:1.8">'+fallback+'</div>'
        +'<button onclick="window._kimiRetry&&window._kimiRetry()" style="'
        +'margin-top:12px;padding:9px 20px;background:var(--accent);color:#fff;border:none;'
        +'border-radius:12px;font-size:.82rem;cursor:pointer;font-weight:600;display:block;width:100%'
        +'">↺ 重新获取 AI 分析</button>';
    });
    // 挂载重试函数
    window._kimiRetry=function(){ _callKimi(result,score,maxScore,cityKey); };
  }

  function _typeWriter(el,text,speed){
    speed=speed||20; el.innerHTML=''; el.classList.add('typing-cursor');
    var i=0;
    var t=setInterval(function(){
      el.textContent+=text[i++];
      if(i>=text.length){clearInterval(t);el.classList.remove('typing-cursor');}
    },speed);
  }

  function _initPhotoMode(){
    _createSakura(); _createParticles();
    _showScreen('start-screen');
    var btn=document.getElementById('start-btn');
    if(btn) btn.onclick=function(){
      document.getElementById('start-screen').style.display='none';
      document.getElementById('photo-screen').style.display='block';
    };
    var inp=document.getElementById('photo-input');
    var area=document.getElementById('photo-drop-area');
    if(area){
      area.addEventListener('click',function(){if(inp)inp.click();});
      area.addEventListener('dragover',function(e){e.preventDefault();area.classList.add('drag-over');});
      area.addEventListener('dragleave',function(){area.classList.remove('drag-over');});
      area.addEventListener('drop',function(e){
        e.preventDefault();area.classList.remove('drag-over');
        var f=e.dataTransfer.files[0];
        if(f&&f.type.startsWith('image/'))_previewPhoto(f);
      });
    }
    if(inp) inp.addEventListener('change',function(){if(inp.files[0])_previewPhoto(inp.files[0]);});
  }

  function _previewPhoto(file){
    var reader=new FileReader();
    reader.onload=function(e){
      var prev=document.getElementById('photo-preview');
      if(prev){prev.src=e.target.result;prev.style.display='block';}
      var area=document.getElementById('photo-drop-area');if(area)area.style.display='none';
      var ab=document.getElementById('analyze-btn');if(ab)ab.style.display='block';
    };
    reader.readAsDataURL(file);
  }

  function analyzePhoto(){
    document.getElementById('photo-screen').style.display='none';
    document.getElementById('result-screen').style.display='block';
    var sc=Math.floor(Math.random()*18)+78;
    setTimeout(function(){
      var circle=document.getElementById('score-circle');
      if(circle) circle.style.strokeDashoffset=''+(314-(sc/100*314));
      var snum=document.getElementById('score-num');if(snum)snum.textContent=sc;
      var smax=document.getElementById('score-max');if(smax)smax.textContent='/ 100';
    },300);
    var type,tagline,desc,bars,fallback;
    if(sc>=90){type='清纯灵气型 🌸';tagline='你的美有种让人想靠近的温柔感';desc='五官清秀通透，气质偏清纯甜美，有种邻家女孩的亲和感。';bars=[{label:'五官精致',pct:sc,color:'#a855f7'},{label:'气质感',pct:sc-4,color:'#ec4899'},{label:'亲和力',pct:Math.min(sc+3,99),color:'#d8b4fe'}];fallback='你有一种天然的亲和力，真实而温暖 💕';}
    else if(sc>=84){type='知性优雅型 💫';tagline='越看越耐看，越相处越有味道';desc='颜值属于耐看型，五官立体有层次，气质偏知性优雅。';bars=[{label:'五官精致',pct:sc-2,color:'#a855f7'},{label:'气质感',pct:sc+1,color:'#ec4899'},{label:'亲和力',pct:sc-5,color:'#d8b4fe'}];fallback='你的美需要时间来欣赏 💕';}
    else{type='元气活力型 ⚡';tagline='你的美自带阳光，笑起来最好看';desc='颜值自带活力感，五官精致中透着灵动，笑起来有感染力。';bars=[{label:'五官精致',pct:sc-3,color:'#a855f7'},{label:'气质感',pct:sc-1,color:'#ec4899'},{label:'亲和力',pct:Math.min(sc+4,99),color:'#d8b4fe'}];fallback='你笑起来最好看 💕';}
    var re=document.getElementById('result-emoji');if(re)re.textContent='✨';
    var rt=document.getElementById('result-type');if(rt)rt.textContent=type;
    var rl=document.getElementById('result-tagline');if(rl)rl.textContent=tagline;
    var rd=document.getElementById('result-desc');if(rd)rd.textContent=desc;
    if(bars){
      var barsEl=document.getElementById('result-bars');
      if(barsEl){
        var html='';
        for(var b=0;b<bars.length;b++){html+='<div class="bar-row"><span class="bar-lbl">'+bars[b].label+'</span><div class="bar-track"><div class="bar-fill" style="width:0%;background:'+bars[b].color+'" data-p="'+bars[b].pct+'"></div></div><span class="bar-pct">'+bars[b].pct+'%</span></div>';}
        barsEl.innerHTML=html;
        setTimeout(function(){var fills=document.querySelectorAll('.bar-fill');for(var f=0;f<fills.length;f++)fills[f].style.width=fills[f].getAttribute('data-p')+'%';},700);
      }
    }
    var ki=document.getElementById('kimi-analysis');
    if(ki) ki.textContent=fallback;
  }

  function retry(){
    currentQ=0;
    if(cfg.questions)answers=new Array(cfg.questions.length).fill(null);
    totalScore=0;
    var qc=document.getElementById('questions-container');if(qc)qc.innerHTML='';
    var cp=document.getElementById('city-photo-wrap');if(cp)cp.style.display='none';
    var sr=document.getElementById('score-ring-wrap');if(sr)sr.style.display='block';
    if(cfg.photoMode){
      document.getElementById('result-screen').style.display='none';
      document.getElementById('photo-screen').style.display='none';
      document.getElementById('start-screen').style.display='block';
      var prev=document.getElementById('photo-preview');if(prev){prev.src='';prev.style.display='none';}
      var area=document.getElementById('photo-drop-area');if(area)area.style.display='flex';
      var ab=document.getElementById('analyze-btn');if(ab)ab.style.display='none';
    }else _showScreen('start-screen');
  }

  window.QuizEngine={nextQ:nextQ,prevQ:prevQ,analyzePhoto:analyzePhoto,retry:retry};
  _boot();
})();

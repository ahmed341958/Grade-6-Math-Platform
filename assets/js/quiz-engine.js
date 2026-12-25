/* Practice (instant feedback) and Quiz (graded at the end), 20 questions each */
(function(){
  function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
  function el(tag,attrs,kids){var e=document.createElement(tag);attrs=attrs||{};for(var k in attrs){if(k==='text')e.textContent=attrs[k];else if(k==='class')e.className=attrs[k];else e.setAttribute(k,attrs[k])}(kids||[]).forEach(function(c){if(c)e.appendChild(c)});return e}
  function pick(pool,n){
    var by={};pool.forEach(function(q){(by[q.lesson]=by[q.lesson]||[]).push(q)});
    var keys=Object.keys(by);keys.forEach(function(k){by[k]=shuffle(by[k])});
    var out=[];while(out.length<n&&keys.some(function(k){return by[k].length})){
      shuffle(keys).forEach(function(k){if(out.length<n&&by[k].length)out.push(by[k].pop())})}
    return shuffle(out);
  }
  function prepare(q){ // reshuffle choices each attempt
    var idx=shuffle([0,1,2,3]);
    return {q:q.q,choices:idx.map(function(i){return q.choices[i]}),answer:idx.indexOf(q.answer),hint:q.hint,sol:q.sol,lesson:q.lesson};
  }
  window.QuizEngine={
    start:function(opts){
      var mode=opts.mode,ch=opts.chapter,box=opts.container,name=opts.name;
      var pool=mode==='quiz'?ch.quiz:ch.practice;
      var qs=pick(pool,20).map(prepare),i=0,score=0,wrong=[];
      box.classList.remove('hidden');box.replaceChildren();
      function head(){
        var b=el('span',{class:'badge '+mode,text:mode==='quiz'?'Quiz':'Practice'});
        return el('div',{style:'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap'},[
          el('div',{},[b,el('span',{class:'muted',text:'  Chapter '+ch.number+': '+ch.title,style:'margin-left:8px'})]),
          el('button',{type:'button',text:'Quit'})]);
      }
      function render(){
        box.replaceChildren();
        var h=head();h.querySelector('button').addEventListener('click',function(){if(confirm('Leave this '+(mode==='quiz'?'quiz':'practice')+'? Your answers will not be saved.')){box.classList.add('hidden');box.replaceChildren();window.scrollTo(0,0)}});
        box.appendChild(h);
        var q=qs[i];
        box.appendChild(el('div',{class:'progress'},[el('i',{style:'width:'+(i/qs.length*100)+'%'})]));
        box.appendChild(el('div',{class:'muted',text:'Question '+(i+1)+' of '+qs.length}));
        box.appendChild(el('div',{class:'qtext',text:q.q,role:'heading','aria-level':'3'}));
        var holder=el('div',{});var fb=el('div',{});var hintBox=null,answered=false,chosen=-1;
        var next=el('button',{type:'button',class:'primary',text:i===qs.length-1?'Finish':'Next'});
        next.disabled=true;next.style.marginTop='12px';
        var btns=q.choices.map(function(c,k){
          var b=el('button',{type:'button',class:'choice',text:String.fromCharCode(65+k)+'.  '+c});
          b.addEventListener('click',function(){
            if(answered&&mode==='practice')return;
            chosen=k;
            if(mode==='quiz'){btns.forEach(function(x,j){x.style.borderColor=j===k?'#1d4ed8':'';x.style.background=j===k?'#dbeafe':''});next.disabled=false;return}
            answered=true;btns.forEach(function(x){x.disabled=true});
            var ok=k===q.answer;b.classList.add(ok?'correct':'wrong');if(!ok)btns[q.answer].classList.add('correct');
            if(ok)score++;else wrong.push({q:q,chosen:k});
            fb.replaceChildren(el('div',{class:'solution-box'},[el('strong',{text:ok?'Correct! ':'Not quite. '}),el('span',{text:q.sol})]));
            if(hintBox)hintBox.remove();next.disabled=false;next.focus();
          });
          holder.appendChild(b);return b;});
        box.appendChild(holder);
        if(mode==='practice'){
          var hb=el('button',{type:'button',text:'Show hint'});hb.style.marginTop='8px';
          hb.addEventListener('click',function(){if(answered||hintBox)return;hintBox=el('div',{class:'hint-box',text:'Hint: '+q.hint});fb.appendChild(hintBox)});
          box.appendChild(hb);
        }
        box.appendChild(fb);box.appendChild(next);
        next.addEventListener('click',function(){
          if(mode==='quiz'){if(chosen===q.answer)score++;else wrong.push({q:q,chosen:chosen})}
          i++;if(i<qs.length)render();else finish();
          window.scrollTo(0,0);
        });
      }
      function finish(){
        var pct=Math.round(score/qs.length*100);
        var weak={};wrong.forEach(function(w){weak[w.q.lesson]=1});
        var rec={studentName:name,mode:mode,grade:6,chapterId:ch.id,chapterTitle:'Ch '+ch.number+': '+ch.title,score:score,total:qs.length,pct:pct,weak:Object.keys(weak),timestamp:new Date().toISOString()};
        window.MathStore.add(rec);
        box.replaceChildren();
        box.appendChild(el('h2',{text:(mode==='quiz'?'Quiz':'Practice')+' complete',style:'margin:0 0 4px'}));
        box.appendChild(el('div',{class:'score-big',text:score+' / '+qs.length+'  ('+pct+'%)'}));
        box.appendChild(el('p',{class:'muted',text:name+' · Grade 6 · Chapter '+ch.number+': '+ch.title+' · '+new Date().toLocaleString()}));
        box.appendChild(el('p',{class:'hint-box',text:'Take a screenshot of this screen and send it to your teacher.'}));
        var row=el('div',{class:'row',style:'margin:12px 0'});
        var again=el('button',{type:'button',class:'primary',text:'Try again (new questions)'});
        again.addEventListener('click',function(){window.QuizEngine.start(opts);window.scrollTo(0,0)});
        var done=el('button',{type:'button',text:'Back to chapters'});
        done.addEventListener('click',function(){box.classList.add('hidden');box.replaceChildren();window.scrollTo(0,0)});
        row.appendChild(again);row.appendChild(done);box.appendChild(row);
        if(wrong.length){
          box.appendChild(el('h3',{text:'Review the ones you missed ('+wrong.length+')'}));
          wrong.forEach(function(w){
            box.appendChild(el('div',{class:'review-item'},[
              el('div',{class:'q',text:w.q.q}),
              el('div',{text:'Your answer: '+(w.chosen>=0?w.q.choices[w.chosen]:'(none)'),style:'color:#b91c1c'}),
              el('div',{text:'Correct answer: '+w.q.choices[w.q.answer],style:'color:#15803d'}),
              el('div',{class:'muted',text:w.q.sol})]));
          });
        }else box.appendChild(el('p',{text:'Perfect score. Great work!',style:'font-weight:700'}));
      }
      render();
    }
  };
})();

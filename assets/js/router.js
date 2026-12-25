(function(){
  var D=window.MATH_PLATFORM_DATA;
  var $=function(id){return document.getElementById(id)};
  var gradeSel=$('grade-select'),courseSel=$('course-select'),chSel=$('chapter-select'),nameIn=$('student-name-input'),err=$('form-error');
  function fill(sel,items,val,label){sel.replaceChildren();items.forEach(function(x){var o=document.createElement('option');o.value=x[val];o.textContent=x[label];sel.appendChild(o)})}
  function grade(){return D.grades.filter(function(g){return String(g.id)===gradeSel.value})[0]}
  function course(){return grade().courses.filter(function(c){return c.id===courseSel.value})[0]}
  function chapter(){return course().chapters.filter(function(c){return c.id===chSel.value})[0]}
  function onGrade(){fill(courseSel,grade().courses,'id','name');onCourse()}
  function onCourse(){
    fill(chSel,course().chapters.map(function(c){return{id:c.id,label:'Chapter '+c.number+': '+c.title}}),'id','label');onChapter();
  }
  function onChapter(){
    var ch=chapter(),box=$('lesson-list');box.replaceChildren();
    var h=document.createElement('strong');h.textContent='Lessons in this chapter';box.appendChild(h);
    var ul=document.createElement('ul');ul.className='ch-list';
    ch.lessons.forEach(function(l){var li=document.createElement('li');li.textContent=l.code+'  '+l.name+'  (p. '+l.page+')';ul.appendChild(li)});
    box.appendChild(ul);
  }
  function needName(){
    var n=nameIn.value.trim();
    if(!n){err.textContent='Please write your full name first.';nameIn.focus();return null}
    err.textContent='';window.MathStore.setName(n);return n;
  }
  fill(gradeSel,D.grades,'id','name');
  gradeSel.addEventListener('change',onGrade);courseSel.addEventListener('change',onCourse);chSel.addEventListener('change',onChapter);
  nameIn.value=window.MathStore.getName();
  onGrade();
  function go(mode){var n=needName();if(!n)return;window.QuizEngine.start({mode:mode,chapter:chapter(),container:$('quiz-container'),name:n});$('quiz-container').scrollIntoView({behavior:'smooth'})}
  $('start-practice-btn').addEventListener('click',function(){go('practice')});
  $('start-quiz-btn').addEventListener('click',function(){go('quiz')});
  $('launch-game-btn').addEventListener('click',function(){
    var n=nameIn.value.trim();if(n)window.MathStore.setName(n);
    location.href='game.html?chapter='+encodeURIComponent(chapter().id);
  });
})();

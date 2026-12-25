/* Shared helpers for storage. Scores live in this browser's localStorage only. */
(function(){
  var KEY='mathPlatformScores', NAME='mathPlatformStudentName';
  function read(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}}
  window.MathStore={
    scores:read,
    add:function(rec){try{var a=read();a.push(rec);localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}},
    clear:function(){try{localStorage.removeItem(KEY)}catch(e){}},
    getName:function(){try{return localStorage.getItem(NAME)||''}catch(e){return ''}},
    setName:function(n){try{localStorage.setItem(NAME,n)}catch(e){}}
  };
})();

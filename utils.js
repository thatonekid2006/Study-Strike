
window.StudyArcade = (function(){
  async function loadQA(){
    const res = await fetch('qa.json');
    return res.json();
  }
  function shuffle(arr){
    for(let i=arr.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [arr[i],arr[j]]=[arr[j],arr[i]];
    }
    return arr;
  }
  function pickMC(qa, correctIndex, n=4){
    const answers = qa.map(x=>x.a);
    const correct = answers[correctIndex];
    const pool = answers.filter((_,i)=>i!==correctIndex);
    shuffle(pool);
    const opts = pool.slice(0, n-1);
    opts.push(correct);
    shuffle(opts);
    return {options:opts, correct};
  }
  function save(key, val){ localStorage.setItem(key, JSON.stringify(val)); }
  function load(key, fallback){ try{ return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
  return {loadQA, shuffle, pickMC, save, load};
})();

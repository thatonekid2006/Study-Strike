
(async function(){
  const {loadQA, shuffle, save, load} = window.StudyArcade;
  const data = await loadQA();
  let order = load('fc-order', [...Array(data.length).keys()]);
  let i = load('fc-index', 0);
  const qEl = document.getElementById('fc-question');
  const aEl = document.getElementById('fc-answer');
  const count = document.getElementById('fc-count');
  function render(){
    const item = data[order[i]];
    qEl.textContent = 'Q: ' + item.q;
    aEl.textContent = 'A: ' + item.a;
    count.textContent = (i+1) + ' / ' + data.length;
    aEl.classList.add('hidden');
  }
  document.getElementById('flip').onclick = ()=> aEl.classList.toggle('hidden');
  document.getElementById('next').onclick = ()=>{ i=(i+1)%order.length; save('fc-index',i); render(); };
  document.getElementById('prev').onclick = ()=>{ i=(i-1+order.length)%order.length; save('fc-index',i); render(); };
  document.getElementById('star').onclick = ()=>{
    const starred = load('fc-star', []);
    const id = order[i];
    if(!starred.includes(id)) starred.push(id);
    save('fc-star', starred);
    alert('Starred! You can prioritize these in future sessions.');
  };
  document.getElementById('shuffle').onclick = ()=>{
    order = shuffle(order);
    i=0; save('fc-order', order); save('fc-index',0); render();
  };
  document.getElementById('fc-body').onclick = ()=> aEl.classList.toggle('hidden');
  document.getElementById('fc-body').onkeydown = (e)=>{ if(e.key===' ') { e.preventDefault(); aEl.classList.toggle('hidden'); } };
  render();
})();

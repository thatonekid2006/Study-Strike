
(async function(){
  const root = document.getElementById('quiz-panel');
  const {loadQA, shuffle, pickMC} = window.StudyArcade;
  const data = await loadQA();
  const indices = shuffle([...Array(data.length).keys()]).slice(0, 20);
  let score = 0, current = 0, answers = [];
  function render(){
    if(current>=indices.length){
      root.innerHTML = `<h2>Results</h2>
        <p>Score: ${score} / ${indices.length}</p>
        <ol>${answers.map(a=>`<li><strong>Q:</strong> ${a.q}<br/><strong>Your answer:</strong> ${a.your} ${a.correct ? '✅' : '❌'}<br/><strong>Correct:</strong> ${a.correctAns}</li>`).join('')}</ol>
        <a class="button" href="quiz.html">Retry Quiz</a> <a class="button" href="index.html">Home</a>`;
      return;
    }
    const idx = indices[current];
    const item = data[idx];
    const mc = pickMC(data, idx, 4);
    root.innerHTML = `<div class='q'><h3>Question ${current+1} of ${indices.length}</h3><p>${item.q}</p></div>
      <div class='options'>${mc.options.map((o,i)=>`<button data-a='${o.replace(/'/g,"&apos;")}' class='option'>${o}</button>`).join('')}</div>
      <div class='meta'><p>Score: ${score}</p></div>`;
    for(const btn of root.querySelectorAll('.option')){
      btn.onclick = ()=>{
        const chosen = btn.getAttribute('data-a');
        const correct = chosen === mc.correct;
        if(correct) score++;
        answers.push({q:item.q, your:chosen, correct, correctAns:mc.correct});
        current++; render();
      };
    }
  }
  render();
})();

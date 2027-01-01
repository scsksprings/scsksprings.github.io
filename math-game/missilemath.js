(function () {
  'use strict';

  const minus = (a,b,blank='total') => ({
    a, b, total:a-b, blank, answer:blank==='b'?b:a-b
  });
  const small=[], tens=[], bridge=[], last=[];
  for(let a=4;a<=20;a++){
    for(let b=1;b<=Math.min(a,9);b++){
      if(a<10)small.push(minus(a,b));
      if(a===10)tens.push(minus(a,b));
      if(a>10 && b>=2)last.push(minus(a,b));
      // 例如 14 − 7，先拿走 4 剩 10，再拿走 3。原减数至少为 3，保证有三种可选数量。
      if(a>10 && b>=3 && a-b<10)bridge.push({...minus(a,a-10,'b'),from:a,extra:b});
    }
  }

  function pool(step, deck){
    if(step===3){
      const {from,extra,b}=deck[2];
      return [{...minus(10,extra-b),from,extra}];
    }
    // 第三题同时确定第四题，提前避开两道热身题的答案。
    const used=deck.slice(0,step).map(q=>q.answer);
    return [small,tens,bridge,null,last][step].filter(q=>
      !used.includes(q.answer) &&
      (step!==2 || !used.includes(q.from-q.extra)) &&
      (step!==4 || q.a!==deck[2].from)
    );
  }

  function distractors(q){
    const low=q.blank==='b'?1:0, high=q.blank==='b'?q.extra:q.a-1;
    return [-1,1,-2,2,-3,3].map(d=>q.answer+d).filter(n=>n>=low && n<=high);
  }

  function make(random=Math.random){
    const index=size=>Math.min(size-1,Math.max(0,Math.floor(random()*size)||0));
    const deck=[];
    for(let step=0;step<5;step++){
      const bank=pool(step,deck);
      const q=bank[index(bank.length)], wrong=distractors(q);
      const choices=wrong.splice(index(wrong.length),1);
      choices.push(wrong[index(wrong.length)]);
      choices.splice(index(3),0,q.answer);
      deck.push({...q,choices});
    }
    return deck;
  }

  function valid(deck){
    if(!Array.isArray(deck) || deck.length!==5)return false;
    for(let step=0;step<5;step++){
      const q=deck[step];
      if(!q || typeof q!=='object' || Array.isArray(q) || !Object.hasOwn(q,'choices'))return false;
      const keys=Object.keys(q);
      if(!pool(step,deck).some(p=>keys.length===Object.keys(p).length+1 &&
        Object.keys(p).every(k=>Object.hasOwn(q,k) && p[k]===q[k])))return false;
      const c=q.choices;
      if(!Array.isArray(c) || c.length!==3 || new Set(c).size!==3 || !c.includes(q.answer))return false;
      const wrong=distractors(q);
      for(const n of c)if(n!==q.answer && !wrong.includes(n))return false;
    }
    return true;
  }

  const api=Object.freeze({make,valid});
  if(typeof window!=='undefined')window.MissileMath=api;
  if(typeof module!=='undefined' && module.exports)module.exports=api;
})();

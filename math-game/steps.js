// 主线、自由练习与混合战场共用两步算法和点数板。
(() => {
  'use strict';
  function part(q,second){
    if(!q.op2)return q;
    return second
      ? {a:q.mid,op:q.op2,b:q.c,answer:q.answer,choices:q.choices}
      : {a:q.a,op:q.op,b:q.b,answer:q.mid,choices:q.midChoices};
  }
  const full=q=>[q.a,q.op,q.b,q.op2,q.c].join(' ');
  const formula=(q,second)=>second
    ? q.a+' '+q.op+' '+q.b+' <mark>'+q.op2+' '+q.c+'</mark>'
    : '<mark>'+q.a+' '+q.op+' '+q.b+'</mark> '+q.op2+' '+q.c;
  function beads(board,tip,{a,op,answer},locked){
    const plus=op==='+', total=plus?answer:a;
    board.replaceChildren();
    let counted=0;
    const hint=plus?(a?'两种颜色一起数':'从 0 开始数'):answer?'划掉的不用数':'全划掉了，还剩几颗？';
    tip.textContent=hint;
    for(let k=0;k<(total>10?20:10);k++){
      const present=k<total, gone=!plus&&k>=answer&&present;
      const bead=document.createElement(present&&!gone?'button':'span');
      bead.className=present?(gone?'gone':plus&&k>=a?'added':'kept'):'space';
      if(present&&!gone){
        bead.setAttribute('aria-label',(bead.className==='added'?'橙豆':'绿豆')+'，点我数一数');
        bead.onclick=()=>{
          if(locked())return;
          if(counted===answer){
            for(const node of board.querySelectorAll('button'))node.textContent='';
            counted=0;
            tip.textContent=hint;
          }else if(!bead.textContent){
            bead.textContent=++counted;
            window.GameFX.play('count');
            tip.textContent='数到 '+counted+' 颗'+(counted===answer?'，再点一次重数':'');
          }
        };
      }else bead.setAttribute('aria-hidden','true');
      board.append(bead);
    }
  }
  window.Steps=Object.freeze({part,full,formula,beads});
})();

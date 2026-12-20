const roundLimit=document.querySelector('#round-limit');
const roundValue=document.querySelector('#round-value');
const startButton=document.querySelector('#start-button');
const pauseButton=document.querySelector('#pause-button');
const stopButton=document.querySelector('#stop-button');
const sessionState=document.querySelector('#session-state');
const transcript=document.querySelector('#transcript');
const messageCount=document.querySelector('#message-count');

roundLimit.addEventListener('input',()=>{roundValue.textContent=roundLimit.value+' turns';});

let session='idle';
function setSession(next){
  session=next;
  sessionState.textContent=next==='idle'?'NOT STARTED':next.toUpperCase();
  pauseButton.disabled=next!=='running'&&next!=='paused';
  pauseButton.textContent=next==='paused'?'▶ Resume':'Ⅱ Pause';
  stopButton.disabled=next==='idle';
  startButton.disabled=true;
}
startButton.addEventListener('click',()=>{
  const topic=document.querySelector('#topic').value.trim();
  if(!topic){document.querySelector('#topic').focus();return;}
  // Deliberately do not simulate model responses. The secure backend is not connected yet.
});
pauseButton.addEventListener('click',()=>{
  if(session==='running')setSession('paused');
  else if(session==='paused')setSession('running');
});
stopButton.addEventListener('click',()=>setSession('idle'));

function addMessage(model,text){
  const empty=transcript.querySelector('.empty-state');
  if(empty)empty.remove();
  const article=document.createElement('article');
  article.className='message';
  const head=document.createElement('div');head.className='message-head';head.textContent=model;
  const body=document.createElement('p');body.textContent=text;
  article.append(head,body);transcript.append(article);
  const count=transcript.querySelectorAll('.message').length;
  messageCount.textContent=count+' message'+(count===1?'':'s');
}
// The backend integration will call addMessage after receiving real model replies.
window.playgroundUI={addMessage,setSession};

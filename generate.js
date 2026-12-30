// Optional local synthesis. Only the selected fictional paragraph goes to loopback.
const {search}=require('./engine');
async function main(){
  const question=process.argv.slice(2).join(' ').slice(0,300);
  const {answer}=search(question);
  if(!answer) return console.log('No supported passage.');
  const response=await fetch('http://127.0.0.1:11434/api/generate',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(90000),
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({model:'qwen2.5:0.5b',stream:false,options:{temperature:0},
      system:'Answer only from the passage in one sentence. If unsupported say Unknown.',
      prompt:JSON.stringify({passage:answer.text,question})})
  });
  if(!response.ok)throw Error('Local model returned '+response.status);
  console.log((await response.json()).response,'['+answer.id+']', '\nEvidence:',answer.text);
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});

// Original fictional field guide. No file discovery, downloads or persistent state.
const GUIDE = [
  ['D01','Prediction window','How far ahead does the buoy forecast wave height?',
   'The buoy predicts wave height six hours ahead. It uses the latest 24 hourly readings as input.'],
  ['D02','Missing readings','How are missing temperature readings handled?',
   'For a single missing temperature reading, carry the previous value forward. For two consecutive gaps, flag the window and skip prediction.'],
  ['D03','Validation gap','Why is there a gap before validation?',
   'The six-hour gap keeps training labels out of the validation period. A label depends on the future wave height, so adjacent windows could otherwise share information.'],
  ['D04','Alert policy','When does the buoy issue an alert?',
   'The buoy issues a warning after two consecutive forecasts above 2.4 meters. A single spike does not trigger a warning.'],
  ['D05','Error measure','How is forecast error measured?',
   'The primary metric is mean absolute error in meters. The team also counts missed warnings because an average can hide large errors.'],
  ['D06','Reference model','What is the baseline model?',
   'The persistence baseline predicts that wave height will stay at its latest observed value for the next six hours.'],
  ['D07','Battery checks','How often is the battery checked?',
   'The buoy checks battery voltage every fifteen minutes. It sends a maintenance message below 11 volts.'],
  ['D08','Sensor drift','How is sensor drift detected?',
   'Compare the sensor with a reference gauge every Monday. A difference above eight centimeters on three checks triggers recalibration.'],
  ['D09','Retraining cadence','How often is the model retrained?',
   'The team retrains the forecast model every four weeks. A candidate replaces the current model only after a validation review.'],
  ['D10','Storm subset','How is the storm subset defined?',
   'The storm subset contains hours when the offshore wind exceeds 18 knots. The team reports forecast errors separately for these hours.'],
  ['D11','Duplicate samples','How are duplicate samples resolved?',
   'For duplicate timestamps, keep the sample with the highest quality flag. Break ties by keeping the earliest arrival.'],
  ['D12','Feature scaling','Which data are used for scaling?',
   'Estimate the mean and standard deviation from the training partition alone. Reuse those parameters for validation and testing.']
].map(([id,title,prompt,text])=>({id,title,prompt,text}));

const stop=new Set('a an are as at before by can did do does for from how i in is it of on or our than that the there this to was what when where which why will with about please tell me much often many used'.split(' '));
const groups=[
 'alert warning warnings alarms alarm','gaps gap buffer purge','missing absent lost unavailable',
 'forecast predicts prediction forecasts predict','height heights','baseline benchmark persistence',
 'measure metric measured','reading readings observations','battery power voltage','retrained retrains retrain retraining',
 'scaling normalization scale standardization standardized normalize','drift recalibration calibrate calibration',
 'duplicates duplicate repeated repeats','errors error','storm storms','ahead horizon advance','validation validate',
 'resolved resolve handled handle','cadence frequency schedule','trigger triggers issue issues','samples sample'
];
const concepts=new Map(groups.flatMap(line=>line.split(' ').map(w=>[w,line.split(' ')[0]])));
function words(s){
  return (s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>!stop.has(w));
}
const concept=w=>concepts.get(w)||w;
const unique=a=>[...new Set(a)];
const docs=GUIDE.map(d=>{
  const tokens=words(d.title+' '+d.prompt+' '+d.text);
  return {...d,tokens,vector:new Set(tokens.map(concept)),
          focus:new Set(words(d.title+' '+d.prompt).map(concept))};
});
const avg=docs.reduce((s,d)=>s+d.tokens.length,0)/docs.length;
function bm25(q,d){
  return q.reduce((total,w)=>{
    const tf=d.tokens.filter(x=>x===w).length;
    const df=docs.filter(x=>x.tokens.includes(w)).length;
    const idf=Math.log(1+(docs.length-df+.5)/(df+.5));
    return total+idf*tf*2.2/(tf+1.2*(.25+.75*d.tokens.length/avg));
  },0);
}
function search(question,mode='hybrid'){
  const q=unique(words(question.slice(0,300)));
  const v=unique(q.map(concept));
  if(!v.length)return {hits:[],answer:null};
  const ranked=docs.map(d=>{
    const raw=bm25(q,d);
    const overlap=v.filter(w=>d.vector.has(w)).length;
    const cosine=overlap/Math.sqrt(v.length*d.vector.size);
    const focus=v.filter(w=>d.focus.has(w)).length/v.length;
    const score=mode==='bm25'?raw:raw/(raw+3)*.4+cosine*.35+focus*.25;
    return {id:d.id,title:d.title,text:d.text,score,raw,cosine,focus,coverage:overlap/v.length};
  }).filter(h=>h.score>0).sort((a,b)=>b.score-a.score);
  const best=ranked[0];
  // Reject weak topic matches. This gate is a heuristic, not an entailment model.
  const answer=best && best.coverage>=.6 && best.focus>=.34 ? best : null;
  return {hits:ranked.slice(0,3),answer};
}
if(typeof module!=='undefined')module.exports={GUIDE,search};

const {GUIDE,search}=require('./engine');
const assert=require('node:assert/strict');
const cases=[
 ['What is the prediction horizon?','D01'],['Lost temperature observations','D02'],
 ['Why buffer validation?','D03'],['What triggers alarms?','D04'],
 ['Forecast error metric','D05'],['What is the benchmark?','D06'],
 ['Power checks','D07'],['Sensor calibration','D08'],['Retraining schedule','D09'],
 ['Storm subset','D10'],['Repeated timestamps','D11'],['Data normalization','D12']
];
for(const mode of ['bm25','hybrid']){
  let hits=0,accepted=0;
  for(const [question,id] of cases){
    const {hits:list,answer}=search(question,mode);
    if(list[0]?.id===id) hits++;
    if(answer?.id===id) accepted++;
    if(answer) assert.equal(answer.text,GUIDE.find(x=>x.id===answer.id).text);
  }
  console.log(mode,'top 1:',hits,'correct answers:',accepted,'of',cases.length);
}
for(const d of GUIDE)assert.equal(search(d.prompt).answer?.id,d.id);
for(const x of ['','Who won the chess tournament?','When is the buoy lunch break?','What is the price of a flight?','<script>alert(1)</script>'])assert.equal(search(x).answer,null);
assert.equal(search('What triggers alarms?').answer.id,'D04');

const assert=require('node:assert/strict');
const courses=require('../js/courses.js');
const library=require('../js/incidents.js');
const scenario=require('../js/security.js');
const engine=require('../js/engine.js');
const certificate=require('../js/certificate.js');
const tz=process.env.TZ;
process.env.TZ='America/New_York';
assert.equal(courses.localDay(new Date('2026-12-25T02:30:00Z')),'2026-12-24');
process.env.TZ='Pacific/Auckland';
assert.equal(courses.localDay(new Date('2026-12-25T22:30:00Z')),'2026-12-26');
if(tz===undefined)delete process.env.TZ;else process.env.TZ=tz;
assert.equal(certificate.dateLabel('2026-12-24'),'December 24, 2026');
assert.equal(certificate.fromHash('#course=unknown&day=2026-01-01'),null);
assert.equal(certificate.fromHash('#course=ddos&day=2026-02-30'),null);
assert.equal(certificate.fromHash('#course=constructor'),null);
const ids=Object.values(library.groups).flat();
assert.deepEqual(Object.keys(courses.topics).sort(),ids.slice().sort());
let student=courses.student(null,[0,1,1,28]);
assert.equal(student.score().xp,200);
for(const id of ids){
  const course=courses.lesson(library,id);
  assert(course.source.startsWith('https://'));
  assert.equal(course.questions.length,2);
  const answers=course.questions.map(q=>q.answer);
  assert(!student.grade(library,id,answers));
  for(const [i,phase] of ['normal','incident','defense'].entries()){
    assert(course.captions[i]&&course.text[i].length>100);
    assert(scenario(engine,id,phase).trace.length>0);
    student.data.read[id]|=1<<i;
  }
  assert(!student.grade(library,id,[1,answers[1]]));
  assert(!student.grade(library,id,[0,1-answers[1]]));
  const before=student.score().xp;
  assert(student.grade(library,id,answers));
  assert.equal(student.data.awards[id],courses.localDay());
  student.data.awards[id]='2024-02-29';
  student=courses.student(JSON.parse(JSON.stringify(student.data)));
  assert(student.grade(library,id,answers));
  assert.equal(student.data.awards[id],'2024-02-29');
  const name='Zoë & Lee #1',email='learner+test@example.test';
  const record=certificate.details(id,student.data.awards[id],name);
  const link=new URL(certificate.link(record));
  assert.equal(link.pathname,'/PacketVerse/certificate.html');
  assert(library.groups[record.track].includes(id)&&record.skill.length>25);
  assert.equal(link.search,'');
  assert.deepEqual(certificate.fromHash(link.hash),record);
  const draft=new URL(certificate.draft(record,email));
  assert.equal(draft.protocol,'mailto:');
  assert.equal(decodeURIComponent(draft.pathname),email);
  assert(draft.searchParams.get('subject').includes(course.title));
  const body=draft.searchParams.get('body');
  assert(body.includes(link.href)&&body.includes(name)&&body.includes('February 29, 2024'));
  assert(!body.includes(email));
  assert.equal(student.score().xp,before+150);
}
student.credit([0,1,2,3,4]);
assert.deepEqual(student.score(),{level:5,xp:2750,count:15,rank:'Analyst'});
console.log('Passed 15 courses, 45 animation traces, assessment gating, saved levels and unique XP.');

const trainee=courses.student();
assert.equal(trainee.promotion().title,'IT trainee');
trainee.credit([1,1]);
assert.equal(trainee.promotion().title,'IT trainee');
assert(trainee.coffee());
assert.equal(trainee.score().xp,125);
assert(!courses.student(trainee.data).coffee());
student.credit(Array.from({length:20},(_,i)=>i));
assert.equal(student.score().xp,4250);
assert.equal(student.score().level,8);
student.file();
student=courses.student(JSON.parse(JSON.stringify(student.data)));
student.file();
assert.equal(student.promotion().points,4250+15*75);
assert.equal(student.promotion().available.length,0);
assert.equal(student.promotion().title,'IT trainee','points alone cannot promote');
for(const id of ['printer','setup','meeting','inventory'])student.awardActivity('field-'+id);
for(const id of ['coverage','router','console','cable','defense'])student.awardActivity('lab-'+id);
for(const id of ['expansion','maintenance','outage'])student.awardActivity('job-'+id);
student.awardActivity('awareness');
for(let i=0;i<3;i++){
  student.awardActivity('hardware-'+i);
  student.awardActivity('fixed-'+i);
}
for(let i=1;i<=6;i++){
  assert.equal(student.promotion().grade,i-1);
  assert(student.promotion().tasks.every(([,ok])=>ok));
  assert(student.awardActivity('review-'+i));
  student=courses.student(JSON.parse(JSON.stringify(student.data)));
  assert.equal(student.promotion().grade,i);
}
assert.equal(student.promotion().title,'Campus director');
console.log('Passed coffee, certificate filing, promotion and expanded XP checks.');

const reader=courses.student({books:[0,0,1,2,3,4,5,9,-1,'0']});
assert.deepEqual(reader.data.books,[0,1,2,3,4]);
assert.equal(reader.score().xp,200);
assert.equal(reader.promotion().points,200);
console.log('Passed unique reading rewards and notebook exclusion.');

const tech=courses.student({activities:['wrong','fixed-0','hardware-7',null]});
assert.equal(tech.score().xp,0);
for(let i=0;i<6;i++){
  assert.equal(tech.awardActivity('fixed-'+i),false);
  assert(tech.awardActivity('hardware-'+i));
  assert.equal(tech.score().xp,i*80+30);
  assert(tech.awardActivity('fixed-'+i));
  assert(!tech.awardActivity('fixed-'+i));
}
tech.credit([1,3]);
assert(tech.promotion().points>=600);
assert(tech.awardActivity('awareness'));
const resume=courses.student(JSON.parse(JSON.stringify(tech.data)));
assert.deepEqual(resume.activityStats(),{diagnosed:6,fixed:6,diagnosisXP:180,repairXP:300,awarenessXP:100,fieldXP:0});
assert.equal(resume.score().xp,780);
assert(!resume.awardActivity('awareness'));
assert(!resume.awardActivity('hardware-2'));
assert.equal(resume.promotion().points,780);
for(const task of ['printer','setup','meeting','inventory'])assert(resume.awardActivity('field-'+task));
const trained=courses.student(JSON.parse(JSON.stringify(resume.data)));
assert.equal(trained.activityStats().fieldXP,300);
assert.equal(trained.score().xp,1080);
assert(!trained.awardActivity('field-inventory'));
for(const job of ['expansion','maintenance','outage'])assert(trained.awardActivity('job-'+job));
const experienced=courses.student(JSON.parse(JSON.stringify(trained.data)));
assert.equal(experienced.score().xp,1380);
assert(!experienced.awardActivity('job-outage'));
for(const id of ['lab-fiber','lab-server','lab-build'])assert(experienced.awardActivity(id));
const labs=courses.student(JSON.parse(JSON.stringify(experienced.data)));
assert.equal(labs.score().xp,1530);
for(const id of ['lab-fiber','lab-server','lab-build'])assert(!labs.awardActivity(id));
console.log('Passed six diagnoses, six fixes, the awareness bonus and reload deduplication.');

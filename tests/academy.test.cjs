const assert=require('node:assert/strict');
const courses=require('../js/courses.js');
const library=require('../js/incidents.js');
const scenario=require('../js/security.js');
const engine=require('../js/engine.js');
const ids=Object.values(library.groups).flat();
assert.deepEqual(Object.keys(courses.topics).sort(),ids.slice().sort());
let student=courses.student(null,[0,1,1,8]);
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
  student=courses.student(JSON.parse(JSON.stringify(student.data)));
  assert(student.grade(library,id,answers));
  assert.equal(student.score().xp,before+150);
}
student.credit([0,1,2,3,4]);
assert.deepEqual(student.score(),{level:12,xp:2750,count:15,rank:'Campus mentor'});
console.log('Passed 15 courses, 45 animation traces, assessment gating, saved levels and unique XP.');

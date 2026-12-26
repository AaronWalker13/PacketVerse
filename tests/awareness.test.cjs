const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/../js/awareness.js','utf8');
const {student}=require('../js/courses.js');

// Exercise the actual button handlers without browser dependencies.
class Element{
  constructor(tag){this.tag=tag;this.children=[];this.dataset={}}
  append(child){this.children.push(child)}
  replaceChildren(...children){this.children=children}
  all(){return [this,...this.children.flatMap(c=>c.all())]}
  querySelector(tag){return this.all().find(c=>c.tag===tag)}
  setAttribute(name,value){this[name]=value}
  focus(){}
}
const storage=new Map();
function start(player,blocked=false){
  const localStorage=blocked?{
    getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}
  }:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)};
  const body=new Element('section'),document={createElement:tag=>new Element(tag)};
  const open=vm.runInNewContext(source+'\nopenAwareness',{Academy:player,localStorage,document});
  const reopen=()=>open(body,()=>{});
  reopen();
  const buttons=id=>body.all().filter(node=>node.dataset.awareness===id);
  const click=(id,n=0)=>{
    const button=buttons(id)[n];
    assert(button&&!button.disabled,'Missing action '+id);
    button.onclick();
  };
  return {buttons,click,reopen,checks:()=>body.all().filter(node=>node.tag==='input'),
    text:()=>body.all().map(node=>node.textContent).join(' ')};
}
const locked=start(student({bonus:599}));
assert.match(locked.text(),/600 promotion points/);
assert.equal(locked.buttons('send').length,0);
assert.equal(storage.size,0);

const player=student({tickets:[0,1,2,3,4,5]});
let ui=start(player);
assert.equal(ui.checks().length,4);
for(const c of ui.checks()){c.checked=false;c.onchange()}
assert.equal(ui.buttons('send')[0].disabled,true);
ui.checks()[2].checked=true;
ui.checks()[2].onchange();
ui.click('send');
assert.match(ui.text(),/Lena Brooks Missed/);
assert.equal(ui.buttons('check').length,0);
ui=start(player);
assert.equal(ui.checks().length,3);
ui.click('send');
assert.equal(ui.buttons('assign').length,4);
assert.equal((ui.text().match(/Missed/g)||[]).length,4);
assert.equal((ui.text().match(/Reported/g)||[]).length,4);
ui.click('assign',2);
ui=start(player);
assert.equal(ui.buttons('assign').length,3);
assert.equal(ui.buttons('check').length,0);
for(let i=0;i<3;i++)ui.click('assign');
assert.equal(ui.buttons('followup').length,0);
ui.click('check');
ui=start(player);
assert.equal((ui.text().match(/Lesson complete/g)||[]).length,4);
assert.equal(player.score().xp,600);
ui.click('followup');
assert.equal(player.score().xp,700);
assert.equal((ui.text().match(/→ Reported/g)||[]).length,8);
assert(player.hasActivity('awareness'));
storage.clear();
ui=start(student(player.data));
assert.match(ui.text(),/100 XP earned/);
assert.equal(ui.buttons('followup').length,0);
assert.equal(ui.buttons('send').length,0);

const next=student({bonus:600});
for(const invalid of ['{','[]','["assigned","ready","complete","sent"]','[0,1,2,3]']){
  storage.set('pv-awareness-v1',invalid);
  assert.equal(start(next).checks().length,4);
}
ui=start(next,true);
ui.click('send');
ui.click('assign');
ui.reopen();
assert.equal(ui.buttons('assign').length,3);
assert.match(ui.text(),/Storage unavailable/);
console.log('Awareness exercise, lesson assignment, recovery and XP passed.');

// Upper suites. All dimensions use campus plan units. Both counters stay
// behind the north edge of the shared walking aisle, including their trim.
function decorateDepartments({group,u,level,panel}){
  const ink=0x102036,coal=0x071523,steel=0x6e899a,cream=0xf1e8d3,oak=0xb06a45;
  const rose=0xff829f,sky=0x79cdff,mint=0x6bf2cb,amber=0xffbc57;
  const detail=level>=1;

  // Paint at the visible aspect ratio after the walkthrough's horizontal scale.
  function print(x,y,z,w,h,paint){
    panel(group,x,y,z,w,h,(c,width,height)=>{
      const W=1200,H=W*h/(w*Campus.scale('Campus'));
      c.scale(width/W,height/H);
      function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
      function disc(color,x,y,r){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
      function text(color,size,x,y,str,max=W-x,weight=700){
        c.fillStyle=color;c.font=weight+' '+size+'px system-ui';c.fillText(str,x,y,max);
      }
      paint({c,W,H,rect,disc,text});
    });
  }
  function mural(marketing){
    return ({c,W,H,rect,disc,text})=>{
      const paper='#fff5dc',accent=marketing?'#ff829f':'#85deff';
      const shade=c.createLinearGradient(0,0,W,H);
      shade.addColorStop(0,marketing?'#2c1731':'#102944');
      shade.addColorStop(1,marketing?'#80384f':'#176982');
      rect(shade,0,0,W,H);
      if(marketing){
        // A silkscreen of overlapping inks, printer's registration marks and swatches.
        disc('#ff805b',1070,167,222);disc('#ffb851',1070,167,170);
        disc('#ff637f',902,270,179);
        c.save();c.translate(1010,162);c.rotate(-.32);
        for(let i=0;i<17;i++){
          c.rotate(Math.PI*2/17);
          rect('#411b40',-5,-151,10,95);
        }
        c.restore();
        disc('#411b40',1010,162,41);disc(paper,1010,162,19);
        for(let i=0;i<8;i++){
          c.strokeStyle=paper;c.lineWidth=4;
          c.beginPath();c.arc(737,H+10,80+13*i,Math.PI,Math.PI*2);c.stroke();
        }
        for(let i=0;i<12;i++)for(let j=0;j<5;j++)disc('#ffb39c',692+i*13,32+j*13,2);
        for(const [i,col] of ['#ad84ee',accent,'#ff805b','#ffb851',paper].entries())rect(col,184+46*i,230,41,14);
      }else{
        // Illustrated campus skyline, a portico and west quad footbridge.
        disc('#ffd58b',1024,126,91);
        for(const [x,y] of [[785,86],[971,60],[1132,117]]){
          disc('#bcf0f8',x,y,12);disc('#bcf0f8',x+19,y-7,19);
          rect('#bcf0f8',x-6,y,62,12);
        }
        for(let i=0;i<13;i++){
          const x=555+54*i,y=153+i*19%64;
          rect('#4b9cc3',x,y,51,H);
          for(let k=0;k<5;k++)rect('#81d2ef',x+7,y+k*16+6,35,6);
        }
        rect('#153854',826,164,269,H);rect('#dbefff',815,148,289,21);
        for(let j=0;j<6;j++)rect('#a9e6f3',836+j*46,170,17,123);
        c.fillStyle=paper;c.beginPath();c.moveTo(805,145);c.lineTo(959,86);c.lineTo(1114,145);c.fill();
        disc('#153854',959,121,14);disc('#6bd5ee',959,121,7);
        for(let i=0;i<4;i++)rect('#8bd6ee',814-i*11,285+i*11,291+i*22,7);
        for(const x of [731,764,804,1112,1150,1195]){
          rect('#122f49',x-3,235,6,110);disc('#13826f',x,245,37);disc('#65d3a8',x,223,29);
        }
        rect('#102943',0,H-24,W,24);
      }
      rect(accent,45,44,103,103);
      text('#152035',65,54,120,marketing?'03':'04',88,850);
      text(accent,20,182,64,'P A C K E T V E R S E     /     C A M P U S');
      text(paper,marketing?86:69,178,146,marketing?'Marketing':'Student Services',marketing?472:554,800);
      text('#ffe9df',25,183,195,marketing?'Creative studio':'Registration',187,500);
      if(!marketing)for(let i=0;i<8;i++)rect(accent,185+i*24,225,15,4);
    };
  }
  function display(marketing){
    return ({c,W,H,rect,disc,text})=>{
      const color=marketing?'#ff92ab':'#85dfff';
      rect('#122338',0,0,W,H);rect('#223b55',0,0,W,74);
      for(let i=0;i<3;i++)disc(['#ff829f','#ffd78e','#82ebcb'][i],43+i*34,36,10);
      text('#bccee4',31,171,49,marketing?'Creative studio':'Check-in PC');
      // The same Wi-Fi motif appears on the event invitation and the check-in screen.
      c.lineWidth=6;c.lineCap='round';c.strokeStyle=color;
      for(const r of [15,28,41]){
        c.beginPath();c.arc(1126,59,r,-2.36,-.78);c.stroke();
      }
      disc(color,1126,59,5);
      if(marketing){
        rect('#ffd59a',33,103,690,H-136);
        disc('#ed6556',581,287,171);disc('#932d63',482,386,116);
        for(let i=0;i<9;i++)rect('#ffd59a',431,225+i*29,244,6);
        text('#43233b',32,71,166,'P A C K E T V E R S E');
        text('#42213b',98,65,305,'Packet',346,850);
        text('#42213b',98,65,412,'Picnic',345,850);
        text('#ffd59a',47,765,172,'West Quad');
        text('#fcf8fe',42,765,238,'Friday');
        for(let i=0;i<4;i++)rect(['#ff92ab','#ed6556','#ffd59a','#edefec'][i],765+i*94,288,80,58);
        rect(color,765,389,335,13);rect('#7994a5',765,431,251,13);
      }else{
        text('#eff8ff',62,51,166,'Course registration');
        rect('#234160',50,209,300,284);
        disc('#7ed5ff',200,300,48);disc('#7ed5ff',200,437,83);
        rect('#234160',50,425,300,68);rect('#b5d9ff',125,456,150,10);
        for(const [i,label] of ['Check-in PC','Campus Wi-Fi','Registration'].entries()){
          const y=250+100*i;
          text('#c5efff',34,401,y,label);
          rect('#355775',403,y+22,659,14);rect(i<2?'#73f6cc':color,403,y+22,i<2?594:290,14);
        }
      }
    };
  }

  for(const marketing of [true,false]){
    const base=Campus.height*(marketing?2:3);
    const accent=marketing?rose:sky,body=marketing?0x64364a:0x184561;
    const top=marketing?oak:cream,staff=marketing?-5.03:-9.88;
    const b=(color,x,y,z,w,h,d,lit=false,yaw=0,roll=0)=>u(color,x,base+y,z,w,h,d,lit,yaw,roll);
    // Printed surfaces share the same texture disposal path as the lobby.
    b(ink,-7.7,2.88,-4.16,7.61,3.72,.135);
    print(-7.7,base+2.88,-4.08,7.48,3.62,mural(marketing));
    b(accent,-7.7,4.77,-4.06,7.63,.052,.085,true);
    for(const x of [-11.54,-3.86]){
      b(steel,x,2.48,-4.13,.093,4.93,.23);
      b(accent,x,2.76,-3.998,.032,3.83,.041,true);
    }

    // Marketing has a freestanding oak workbench. Student Services has a long
    // registration counter with a lower, accessible section at the east end.
    const mid=marketing?-7.64:-8.43,width=marketing?3.96:5.29;
    b(body,-7.7,.026,-.92,3.81,.008,1.91);
    for(const side of [-1,1]){
      b(accent,-7.7+side*1.846,.035,-.92,.026,.008,1.8,true);
      b(accent,-7.7,.035,-.92+side*.89,3.68,.008,.021,true);
    }
    b(ink,mid,.14,-2.6,width-.24,.25,.94);
    b(body,mid,.568,-2.59,width-.12,.797,1.035);
    b(ink,mid,.937,-2.59,width,.09,1.14);
    b(top,mid,1.012,-2.59,width+.07,.113,1.186);
    b(accent,mid,.91,-2.016,width-.11,.034,.034,true);
    if(marketing){
      for(let j=0;j<(detail?27:9);j++){
        b(j%3?0xbc8059:0x9c5e41,mid-1.77+j*(detail?.136:.442),.544,-2.047,.062,.636,.052);
      }
    }else{
      for(let j=0;j<4;j++)b(0x21597a,mid-1.94+j*1.29,.526,-2.046,1.222,.62,.051);
      b(ink,-5.18,.406,-2.59,1.12,.77,1.034);
      b(cream,-5.18,.828,-2.59,1.19,.1,1.14);
      b(sky,-5.18,.75,-2.063,1.11,.034,.036,true);
    }
    // Staff seat, out of the aisle and separate from the playable workstation.
    b(ink,staff,.54,-3.36,.572,.122,.473);
    b(body,staff,.633,-3.36,.553,.087,.429);
    b(body,staff,1.015,-3.59,.566,.88,.08);
    b(steel,staff,.3,-3.36,.091,.46,.084);
    for(const side of [-1,1])b(ink,staff,.079,-3.36,.603,.079,.064,false,.78*side);
    if(marketing){
      b(ink,staff,.494,-2.53,1.09,.91,.802);
      b(oak,staff,.936,-2.53,1.178,.099,.859);
      for(let i=0;i<3;i++){
        b(body,staff,.26+i*.239,-2.115,1.028,.213,.035);
        b(steel,staff,.29+i*.239,-2.089,.254,.028,.025);
      }
    }
    const work=marketing?1:1.079;
    b(ink,staff,work,-2.846,.55,.034,.24);
    b(steel,staff+.43,work,-2.796,.106,.082,.145);
    b(ink,staff+.16,work+.24,-2.54,.54,.48,.051);
    b(accent,staff+.16,work+.25,-2.508,.106,.068,.013,true);

    // Height-adjustable main display with a matching desk mat and keyboard.
    const x=-7.7;
    b(ink,x,1.08,-2.328,1.686,.016,.538);
    b(steel,x,1.093,-2.853,.67,.062,.347);
    b(steel,x,1.43,-2.916,.154,.686,.108);
    b(coal,x,1.99,-2.807,1.884,1.509,.094);
    print(x,base+2.01,-2.751,1.802,1.399,display(marketing));
    b(mint,x+.853,1.286,-2.748,.054,.015,.017,true);
    b(steel,x-.064,1.123,-2.33,1.061,.065,.342);
    if(detail)for(let j=0;j<3;j++)for(let i=0;i<11;i++){
      b(i===10&&j===2?accent:ink,x-.528+i*.093,1.17,-2.428+j*.104,.083,.028,.085);
    }
    b(cream,x+.651,1.135,-2.336,.193,.086,.268);
    b(ink,x+.651,1.184,-2.389,.018,.021,.071);
    for(let j=0;j<4;j++){
      const color=[0xf6bd62,0x9cd9e8,0xe68489,cream][j];
      b(color,x-1.183,1.098+.041*j,-2.352,.452,.04,.397,false,j*.067);
    }
    if(marketing){
      // A studio camera, a large lens and a row of print proofs.
      b(ink,x+1.456,1.302,-2.4,.582,.45,.333);
      b(steel,x+1.456,1.527,-2.4,.566,.05,.319);
      b(ink,x+1.413,1.6,-2.4,.174,.12,.196);
      b(rose,x+1.625,1.576,-2.43,.075,.042,.079,true);
      for(let i=0;i<6;i++){
        b(coal,x+1.412,1.297,-2.215,.273,.125,.317,false,0,i*Math.PI/6);
        b(0x31577b,x+1.412,1.297,-2.045,.179,.081,.016,false,0,i*Math.PI/6);
      }
      b(sky,x+1.44,1.36,-2.029,.036,.036,.017,true);
      b(ink,-10.578,.566,-2.66,1.49,1.068,1.023);
      b(cream,-10.578,1.113,-2.66,1.55,.074,1.077);
      for(let i=0;i<6;i++){
        const col=[rose,0xef5b46,amber,0x8dd7be,sky,0x9674be][i];
        b(col,-11.119+i*.209,1.531,-2.548,.184,.74-.062*(i%3),.525);
        b(cream,-11.119+i*.209,1.385,-2.274,.114,.057,.025);
      }
    }else{
      // A card printer and a ticket dispenser with a projected queue number.
      b(0xc2d3dd,-6.287,1.329,-2.585,.753,.499,.607);
      b(ink,-6.287,1.582,-2.585,.744,.055,.603);
      b(ink,-6.287,1.322,-2.264,.566,.114,.051);
      b(cream,-6.287,1.288,-2.183,.343,.029,.16);
      b(sky,-6.287,1.307,-2.16,.216,.009,.029,true);
      b(mint,-6.027,1.477,-2.27,.08,.029,.024,true);
      b(steel,-5.18,1.386,-2.56,.145,1.01,.138);
      b(ink,-5.18,1.939,-2.548,.947,.677,.13);
      print(-5.18,base+1.939,-2.475,.89,.609,({W,H,rect,text})=>{
        rect('#0a1b2b',0,0,W,H);text('#8bdaff',106,53,174,'DESK');text('#f9f7df',335,534,355,'04');
        rect('#68ffc3',54,247,326,32);
      });
      b(sky,-5.18,1.066,-2.445,.369,.36,.319);
      b(ink,-5.18,1.071,-2.28,.239,.056,.03);
      b(cream,-5.18,1.071,-2.186,.157,.017,.185);
    }
    // A tall plant and a matching accent on the far wall by the lift.
    for(const px of [-11.502,-4.135]){
      b(body,px,.374,-3.53,.474,.723,.498);
      b(ink,px,.748,-3.53,.436,.042,.463);
      for(let i=0;i<(detail?11:5);i++){
        const a=i*2.4;
        b([0x2c764f,0x49a980,0x196853][i%3],px+.157*Math.sin(a),1.19+.105*(i%4),-3.53+.137*Math.cos(a),
          .134,.93+.136*(i%4),.134,false,a,(i%3-1)*.364);
      }
    }
  }
}

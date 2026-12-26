// Small, local exercises. StaffDesk owns navigation, the journal and rewards.
function openDepartmentTask(key,body,complete,message){
  const root=document.createElement('section');
  root.className='departmentTask';
  body.replaceChildren(root);
  const find=selector=>root.querySelector(selector);
  let finished=false;
  function finish(note){
    if(finished)return;
    finished=true;
    root.classList.add('taskSolved');
    for(const button of root.querySelectorAll('button'))button.disabled=true;
    complete(key,note);
  }

  if(key==='marketing'){
    root.innerHTML=`
      <h3>Get the word out</h3>
      <p>Everyone on campus is invited to the Packet Picnic. Put the event on the campus board and keep the volunteer contact list in the office.</p>
      <div class="picnicLayout">
        <section class="picnicPoster" aria-label="Announcement preview">
          <div class="picnicStrip"><b>PV / Campus events</b><span>Office draft</span></div>
          <strong>Packet<br>Picnic</strong>
          <svg viewBox="0 0 280 86" width="280" height="86" aria-hidden="true">
            <circle cx="228" cy="39" r="34" fill="#ffae49"/>
            <path d="M0 65Q58 2 127 60T280 50V86H0Z" fill="#25a58a"/>
            <path d="M0 76Q86 98 153 56T280 71V86H0Z" fill="#153948"/>
            <g fill="none" stroke="#153948" stroke-width="5" stroke-linecap="round">
              <path d="M91 18Q139-9 187 18M106 32Q139 13 172 32M122 45Q139 35 156 45"/>
            </g>
            <g stroke="#153948" stroke-width="3">
              <path d="M18 58L58 41L110 67L139 56L192 70L231 47L265 61" fill="none" stroke-dasharray="5 4"/>
              <g fill="#fff3cb"><circle cx="58" cy="41" r="6"/><circle cx="231" cy="47" r="6"/></g>
              <rect x="130" y="51" width="18" height="13" rx="3" fill="#ffae49"/>
            </g>
          </svg>
          <div class="picnicWhen">Friday · Noon · West Quad</div>
          <div class="picnicAttachment">Attached · Volunteer contacts</div>
        </section>
        <div class="departmentTools">
          <b>1. Review attachments</b>
          <button type="button" class="contactToggle" aria-label="Volunteer contacts" aria-pressed="true">Volunteer contacts</button>
          <small class="attachmentStatus">Included in this post. Select to remove.</small>
          <b>2. Choose an audience</b>
          <div class="departmentOptions" role="group" aria-label="Announcement audience">
            <button type="button" aria-pressed="true">Office draft</button>
            <button type="button" aria-pressed="false">Campus board</button>
          </div>
          <button type="button" class="primary postPicnic">Publish announcement</button>
        </div>
      </div>`;
    const contacts=find('.contactToggle'),post=find('.postPicnic');
    const audiences=[...root.querySelectorAll('.departmentOptions button')];
    contacts.onclick=()=>{
      const include=contacts.getAttribute('aria-pressed')!=='true';
      contacts.setAttribute('aria-pressed',String(include));
      find('.picnicAttachment').hidden=!include;
      find('.attachmentStatus').textContent=include?'Included in this post. Select to remove.':'Removed from the post. The office still has its copy.';
      message('');
    };
    for(const button of audiences)button.onclick=()=>{
      for(const item of audiences)item.setAttribute('aria-pressed',String(item===button));
      find('.picnicStrip span').textContent=button.textContent;
      message('');
    };
    post.onclick=()=>{
      if(contacts.getAttribute('aria-pressed')==='true'){
        message('The contact list contains private details. Select Volunteer contacts to remove it from the post.');
        contacts.focus();return;
      }
      if(audiences[0].getAttribute('aria-pressed')==='true'){
        message('Only the office can see this draft. Choose Campus board to reach the students.');
        audiences[1].focus();return;
      }
      post.textContent='Published on campus';
      find('.picnicStrip span').textContent='On the board';
      finish('Marketing · Posted the Packet Picnic invitation and kept the volunteer list private.');
    };
    return;
  }

  if(key==='services'){
    root.innerHTML=`
      <h3>Reopen the check-in desk</h3>
      <p>The check-in laptop came back from a guest demo. It can load the campus homepage, but the staff registration app won’t open. The next desk still works.</p>
      <div class="checkinPath" aria-label="Registration connection">
        <div>
          <svg viewBox="0 0 48 42" aria-hidden="true">
            <rect x="7" y="5" width="34" height="25" rx="3"/>
            <path d="M4 35H44M18 35H30M15 13H33M15 19H24"/>
          </svg>
          <span>Check-in PC</span>
        </div>
        <div>
          <svg viewBox="0 0 48 42" aria-hidden="true">
            <path d="M4 14Q24-2 44 14M10 21Q24 10 38 21M16 28Q24 21 32 28"/>
            <circle cx="24" cy="34" r="2"/>
          </svg>
          <span>Wi-Fi</span>
        </div>
        <div>
          <svg viewBox="0 0 48 42" aria-hidden="true">
            <rect x="5" y="5" width="38" height="32" rx="4"/>
            <path d="M5 13H43M16 24L22 30L33 19"/>
          </svg>
          <span>Registration</span>
        </div>
      </div>
      <p class="checkinResult" role="status">Start by checking which network the laptop joined.</p>
      <div class="departmentOptions">
        <button type="button" class="primary inspectDesk">Check connection</button>
        <div class="checkinNetworks" role="group" aria-label="Approved campus networks" hidden>
          <button type="button" aria-pressed="true">Guest Wi-Fi</button>
          <button type="button" aria-pressed="false">Staff Wi-Fi</button>
        </div>
        <button type="button" class="primary retryDesk" hidden>Retry check-in</button>
      </div>`;
    const path=find('.checkinPath'),result=find('.checkinResult');
    const inspect=find('.inspectDesk'),networks=find('.checkinNetworks'),retry=find('.retryDesk');
    const [guest,staff]=networks.children;
    function join(button){
      const authorized=button===staff;
      guest.setAttribute('aria-pressed',String(!authorized));
      staff.setAttribute('aria-pressed',String(authorized));
      find('.checkinPath div:nth-child(2) span').textContent=button.textContent;
      path.dataset.state=authorized?'pending':'blocked';
      result.textContent=authorized?'The laptop joined Staff Wi-Fi with its saved campus credentials. Retry check-in to verify the repair.':
        'Guest Wi-Fi has internet access. The registration app is limited to the staff network. Choose the approved network for this desk.';
      message('');
    }
    inspect.onclick=()=>{
      join(guest);
      inspect.hidden=true;networks.hidden=retry.hidden=false;
      guest.focus();
    };
    guest.onclick=()=>join(guest);
    staff.onclick=()=>join(staff);
    retry.onclick=()=>{
      if(staff.getAttribute('aria-pressed')!=='true'){
        message('Still on the guest network. Switch to Staff Wi-Fi and test again.');
        staff.focus();return;
      }
      path.dataset.state='ready';
      result.textContent='Test check-in accepted. A Wi-Fi signal confirms a connection to a network. Which services you can reach depends on the network you joined.';
      retry.textContent='Check-in restored';
      finish('Student Services · Reconnected the laptop to Staff Wi-Fi and verified registration.');
    };
  }
}

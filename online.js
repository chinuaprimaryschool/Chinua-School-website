/* Online applications, pupil results accounts, and staff tools. Needs the school server (config.js). */
var ON={f:{apps:'new',pup:'pending',res:'pending'},open:null,tok:null,pupil:null,mode:'in'};
var CLASSES=['ECE','Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Grade 7','Form 1','Form 2','Form 3','Form 4'];
function onApi(){return String(window.CHINUA_API||'').replace(/\/+$/,'')}
function onOpts(a,sel){return a.map(function(x){return'<option'+(x===sel?' selected':'')+'>'+esc(x)+'</option>'}).join('')}
function onSay(id,t,good){var e=$(id);if(!e)return;e.className='msg '+(good?'ok':'bad');e.textContent=t||''}
function onWhen(ms){try{return new Date(ms).toLocaleDateString()}catch(e){return''}}
function onBadge(s){var c={new:'o',pending:'o',reviewing:'o',approved:'',accepted:'',rejected:'r',declined:'r',waitlist:'o'}[s]||'';return'<span class="tag '+c+'">'+esc(s)+'</span>'}
function onBox(id){setTimeout(function(){onLoad(id)},0);return'<div id="on-'+id+'"><div class="card"><p class="mu">Loading…</p></div></div>'}
function onFill(id,h){var e=$('on-'+id);if(e)e.innerHTML=h}
function onNeed(){return'<div class="card"><p class="mu">The school server is not connected yet, so this feature is switched off.</p></div>'}

/* ---------- public: apply online ---------- */
function applyInit(){var f=$('apply-form');if(!f)return;if(!onApi()){f.style.display='none';$('apply-off').style.display='block'}
 var s=$('ap-class');if(s&&!s.options.length)s.innerHTML='<option value="">Choose…</option>'+onOpts(CLASSES)}
async function submitApply(){var f=$('apply-form'),fd=new FormData(f),files=f.documents.files;
 if(!onApi()){onSay('ap-msg','Online applications are not available yet. Please download a form or visit the school office.');return}
 if(files.length>8){onSay('ap-msg','Please attach no more than 8 files.');return}
 for(var i=0;i<files.length;i++){if(files[i].size>5*1024*1024){onSay('ap-msg','"'+files[i].name+'" is larger than 5 MB. Please send a smaller file or a compressed photo.');return}}
 var b=$('ap-btn');b.disabled=true;b.textContent='Sending… please wait';onSay('ap-msg','Uploading your application. On a slow connection this can take a minute. Do not close this page.',true);
 try{var r=await fetch(onApi()+'/api/apply',{method:'POST',body:fd}),j=await r.json().catch(function(){return{}});
  if(j.ok){f.style.display='none';$('apply-done').style.display='block';$('ap-ref').textContent=j.ref;onSay('ap-msg','',true)}
  else onSay('ap-msg',j.message||'Something went wrong. Please try again.')}
 catch(e){onSay('ap-msg','Cannot reach the school server. Check your internet and try again.')}
 b.disabled=false;b.textContent='Submit application'}

/* ---------- public: pupil results ---------- */
function pupilInit(){try{ON.tok=sessionStorage.getItem('tok-pupil')}catch(e){}renderPupil()}
function renderPupil(){var el=$('pupil-body');if(!el)return;if(!onApi()){el.innerHTML=onNeed();return}
 if(ON.tok){el.innerHTML='<div class="row"><h3 style="flex:1">My results</h3><button class="btn x s" onclick="pupilOut()">Sign out</button></div><div id="pp-res"><p class="mu">Loading…</p></div>';pupilResults();return}
 if(ON.mode==='up'){el.innerHTML='<div class="card login"><h2>Open an account</h2><p class="mu">Fill in your details. The school checks them and approves your account. After that you can sign in and see the results your teachers have released.</p><label>Pupil number (ask your class teacher)</label><input id="pr-num" autocomplete="off"><label>Full name</label><input id="pr-name" autocomplete="name"><div class="row"><div><label>Class</label><select id="pr-cls">'+onOpts(CLASSES)+'</select></div><div><label>Date of birth</label><input id="pr-dob" type="date"></div></div><label>Parent or guardian phone (optional)</label><input id="pr-ph" inputmode="tel"><label>Choose a password (8+ characters)</label><input id="pr-pw" type="password" autocomplete="new-password"><button class="btn g" onclick="pupilReg()">Request account</button> <button class="link" onclick="ON.mode=\'in\';renderPupil()">Back to sign in</button><div class="msg" id="pp-msg"></div></div>';return}
 el.innerHTML='<div class="card login"><h2>Pupil sign in</h2><p class="mu">See your results once the school has approved them.</p><label>Pupil number</label><input id="pl-num" autocomplete="username"><label>Password</label><input id="pl-pw" type="password" autocomplete="current-password" onkeydown="if(event.key===\'Enter\')pupilIn()"><button class="btn g" onclick="pupilIn()">Sign in</button> <button class="link" onclick="ON.mode=\'up\';renderPupil()">Open an account</button><div class="msg" id="pp-msg"></div></div>'}
async function pupilReg(){var j=await api('/api/pupil/register',{pupilNumber:$('pr-num').value,fullName:$('pr-name').value,grade:$('pr-cls').value,dob:$('pr-dob').value,parentPhone:$('pr-ph').value,password:$('pr-pw').value});
 if(j.ok){ON.mode='in';renderPupil();onSay('pp-msg',j.message,true)}else onSay('pp-msg',j.message)}
async function pupilIn(){var j=await api('/api/pupil/login',{pupilNumber:$('pl-num').value,password:$('pl-pw').value});
 if(j.ok){ON.tok=j.token;try{sessionStorage.setItem('tok-pupil',j.token)}catch(e){}renderPupil()}else onSay('pp-msg',j.message)}
function pupilOut(){ON.tok=null;try{sessionStorage.removeItem('tok-pupil')}catch(e){}renderPupil()}
async function pupilResults(){var j;try{var r=await fetch(onApi()+'/api/pupil/results',{headers:{Authorization:'Bearer '+ON.tok}});j=await r.json()}catch(e){j={ok:false,message:'Cannot reach the school server.'}}
 var el=$('pp-res');if(!el)return;if(!j.ok){if(/sign in/i.test(j.message||'')){pupilOut();return}el.innerHTML='<div class="note">'+esc(j.message)+'</div>';return}
 var h='<p><b>'+esc(j.pupil.name)+'</b> · '+esc(j.pupil.grade)+' · No. '+esc(j.pupil.pupilNumber)+'</p>';
 if(!j.results.length)h+='<div class="card"><p class="mu">No results have been released for you yet. Your teacher sends them and the school approves them before you can see them.</p></div>';
 j.results.forEach(function(x){h+='<div class="card"><h3>Term '+Number(x.term)+', '+Number(x.year)+'</h3><table class="ot"><tr><th>Subject</th><th>Mark</th></tr>'+x.subjects.map(function(s){return'<tr><td>'+esc(s.name)+'</td><td>'+Number(s.mark)+'%</td></tr>'}).join('')+'</table>'+(x.comment?'<p><b>Teacher’s comment:</b> '+esc(x.comment)+'</p>':'')+'<p class="mu">Sent by '+esc(x.teacher||'your teacher')+'</p></div>'});
 el.innerHTML=h+'<button class="btn o s" onclick="print()">Print results</button>'}

/* ---------- staff: loaders ---------- */
function onApps(){return onApi()?onBox('apps'):onNeed()}
function onPupilsTab(){return onApi()?onBox('pup'):onNeed()}
function onResTab(){return onApi()?onBox('res'):onNeed()}
function onFilter(key,tab){return'<select onchange="ON.f.'+key+'=this.value;ON.open=null;onLoad(\''+tab+'\')" style="max-width:220px">'+onOpts(tab==='apps'?['new','reviewing','accepted','waitlist','declined']:['pending','approved','rejected'],ON.f[key])+'</select>'}
async function onLoad(id){
 if(id==='apps'){ if(ON.open){return onAppDetail(ON.open)}
  var j=await api('/api/admin/applications?status='+ON.f.apps,undefined,'admin');if(!j.ok)return onFill(id,'<div class="note">'+esc(j.message)+'</div>');
  onFill(id,'<div class="row"><h3 style="flex:1">Online applications</h3>'+onFilter('apps','apps')+'</div>'+(j.applications.length?j.applications.map(function(a){return'<div class="card"><b>'+esc(a.child_name)+'</b> · '+esc(a.grade)+' '+onBadge(a.status)+'<br><span class="mu">Ref '+esc(a.ref)+' · '+onWhen(a.created)+' · Parent: '+esc(a.parent_name)+' · '+esc(a.phone)+' · '+Number(a.files)+' file(s)</span><br><button class="btn g s" onclick="ON.open='+Number(a.id)+';onLoad(\'apps\')">Open</button></div>'}).join(''):'<div class="card"><p class="mu">No applications with this status.</p></div>'))}
 if(id==='pup'){var j2=await api('/api/admin/pupils?status='+ON.f.pup,undefined,'admin');if(!j2.ok)return onFill(id,'<div class="note">'+esc(j2.message)+'</div>');
  onFill(id,'<div class="row"><h3 style="flex:1">Pupil accounts</h3>'+onFilter('pup','pup')+'</div><p class="mu">Check each name and pupil number against your register before approving.</p>'+(j2.pupils.length?j2.pupils.map(function(p){var n=Number(p.id);return'<div class="card"><b>'+esc(p.full_name)+'</b> · '+esc(p.grade)+' '+onBadge(p.status)+'<br><span class="mu">No. '+esc(p.pupil_number)+(p.dob?' · Born '+esc(p.dob):'')+(p.parent_phone?' · Parent '+esc(p.parent_phone):'')+' · '+onWhen(p.created)+'</span><br>'+(p.status!=='approved'?'<button class="btn g s" onclick="onPupAct('+n+',\'approve\')">Approve</button> ':'')+(p.status==='pending'?'<button class="btn x s" onclick="onPupAct('+n+',\'reject\')">Reject</button> ':'')+'<button class="btn o s" onclick="if(confirm(\'Delete this account? The pupil can open a new one.\'))onPupAct('+n+',\'delete\')">Delete</button></div>'}).join(''):'<div class="card"><p class="mu">Nothing here.</p></div>'))}
 if(id==='res'){var j3=await api('/api/admin/results?status='+ON.f.res,undefined,'admin');if(!j3.ok)return onFill(id,'<div class="note">'+esc(j3.message)+'</div>');
  onFill(id,'<div class="row"><h3 style="flex:1">Results approval</h3>'+onFilter('res','res')+'</div><p class="mu">Approved results become visible to the pupil who has an approved account with the same pupil number.</p>'+(j3.results.length?j3.results.map(function(r){var n=Number(r.id);return'<div class="card"><b>'+esc(r.pupilName||'No account yet')+'</b> · No. '+esc(r.pupilNumber)+' · '+esc(r.grade||'')+' · Term '+Number(r.term)+', '+Number(r.year)+' '+onBadge(r.status)+'<br><span class="mu">Sent by '+esc(r.teacher)+'</span><table class="ot">'+r.subjects.map(function(s){return'<tr><td>'+esc(s.name)+'</td><td>'+Number(s.mark)+'%</td></tr>'}).join('')+'</table>'+(r.comment?'<p>'+esc(r.comment)+'</p>':'')+(r.status!=='approved'?'<button class="btn g s" onclick="onResAct('+n+',\'approve\')">Approve and release</button> ':'')+(r.status==='pending'?'<button class="btn x s" onclick="onResAct('+n+',\'reject\')">Reject</button>':'')+'</div>'}).join(''):'<div class="card"><p class="mu">Nothing here.</p></div>'))}
 if(id==='mine'){var j4=await api('/api/teacher/results',undefined,'teacher');onFill(id,j4.ok?(j4.results.length?j4.results.map(function(r){return'<div class="card">No. '+esc(r.pupilNumber)+' · Term '+Number(r.term)+', '+Number(r.year)+' '+onBadge(r.status)+(r.reviewNote?'<br><span class="mu">'+esc(r.reviewNote)+'</span>':'')+'</div>'}).join(''):'<p class="mu">You have not sent any results yet.</p>'):'<div class="note">'+esc(j4.message)+'</div>')}
}
async function onAppDetail(id){var j=await api('/api/admin/applications/'+id,undefined,'admin');if(!j.ok){ON.open=null;return onFill('apps','<div class="note">'+esc(j.message)+'</div>')}
 var a=j.application;function row(k,v){return v?'<tr><th>'+k+'</th><td>'+esc(v)+'</td></tr>':''}
 onFill('apps','<button class="link" onclick="ON.open=null;onLoad(\'apps\')">← All applications</button><div class="card"><h3>'+esc(a.child_name)+' '+onBadge(a.status)+'</h3><p class="mu">Reference '+esc(a.ref)+' · received '+onWhen(a.created)+'</p><table class="ot">'+row('Class applied for',a.grade)+row('Date of birth',a.dob)+row('Gender',a.gender)+row('Previous school',a.prev_school)+row('Parent / guardian',a.parent_name+(a.relationship?' ('+a.relationship+')':''))+row('Phone',a.phone)+row('Email',a.email)+row('Address',a.address)+row('Notes',a.notes)+'</table>'
 +'<h4>Documents</h4>'+(j.files.length?j.files.map(function(f){return'<div class="row"><span style="flex:1">'+esc(f.name)+' <span class="mu">('+Math.round(Number(f.size)/1024)+' KB)</span></span><button class="btn g s" onclick="onDownload('+Number(f.id)+')">Download</button></div>'}).join(''):'<p class="mu">No documents attached.</p>')
 +'<h4>Decision</h4><select id="ad-st">'+onOpts(['new','reviewing','accepted','waitlist','declined'],a.status)+'</select><label>Note (kept on the record)</label><input id="ad-note" value="'+esc(a.note||'')+'"><button class="btn g" onclick="onAppStatus('+Number(a.id)+')">Save</button> <button class="btn x" onclick="onAppDelete('+Number(a.id)+')">Delete application</button><div class="msg" id="ad-msg"></div></div>')}
async function onAppStatus(id){var j=await api('/api/admin/applications/'+id+'/status',{status:$('ad-st').value,note:$('ad-note').value},'admin');onSay('ad-msg',j.ok?'Saved.':j.message,j.ok)}
async function onAppDelete(id){if(!confirm('Delete this application and its documents permanently?'))return;var j=await api('/api/admin/applications/'+id+'/delete',{},'admin');if(j.ok){ON.open=null;onLoad('apps')}else onSay('ad-msg',j.message)}
async function onDownload(fid){var t=null;try{t=sessionStorage.getItem('tok-admin')}catch(e){}
 try{var r=await fetch(onApi()+'/api/admin/files/'+fid,{headers:{Authorization:'Bearer '+t}});if(!r.ok){alert('Could not download this file. Please sign in again.');return}
  var cd=r.headers.get('Content-Disposition')||'',m=cd.match(/filename="([^"]+)"/),b=await r.blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=m?m[1]:'document';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},3000)}catch(e){alert('Cannot reach the school server.')}}
async function onPupAct(id,act){var j=await api('/api/admin/pupils/'+id+'/'+act,{},'admin');if(!j.ok)alert(j.message);onLoad('pup')}
async function onResAct(id,act){var note=act==='reject'?(prompt('Reason for rejecting (the teacher will see this):')||''):'';var j=await api('/api/admin/results/'+id+'/'+act,{note:note},'admin');if(!j.ok)alert(j.message);onLoad('res')}

/* ---------- teacher: send results ---------- */
function onTeacher(){if(!onApi())return'';var y=new Date().getFullYear();
 return'<div class="card"><h3>Send results to a pupil</h3><p class="mu">Results are held until an administrator approves them. Then the pupil sees them in the Pupil Results page.</p><div class="row"><div><label>Pupil number</label><input id="tr-num"></div><div><label>Class</label><select id="tr-cls">'+onOpts(CLASSES)+'</select></div><div><label>Term</label><select id="tr-term"><option>1</option><option>2</option><option>3</option></select></div><div><label>Year</label><input id="tr-year" type="number" value="'+y+'"></div></div><label>Subjects and marks (out of 100)</label><div id="tr-rows"></div><button class="btn x s" onclick="onAddRow()">+ Add subject</button><label>Comment (optional)</label><input id="tr-com" maxlength="500"><button class="btn g" onclick="onSendResults()">Send for approval</button><div class="msg" id="tr-msg"></div></div><div class="card"><h3>My sent results</h3>'+onBox('mine')+'</div>'+(setTimeout(function(){if($('tr-rows')&&!$('tr-rows').children.length){onAddRow();onAddRow();onAddRow()}},0),'')}
function onAddRow(){var d=document.createElement('div');d.className='row';d.innerHTML='<div><input class="tr-sub" placeholder="Subject"></div><div><input class="tr-mark" type="number" min="0" max="100" placeholder="Mark"></div>';$('tr-rows').appendChild(d)}
async function onSendResults(){var subs=[];document.querySelectorAll('#tr-rows .row').forEach(function(r){var n=r.querySelector('.tr-sub').value.trim(),m=r.querySelector('.tr-mark').value;if(n&&m!=='')subs.push({name:n,mark:Number(m)})});
 var j=await api('/api/teacher/results',{pupilNumber:$('tr-num').value,grade:$('tr-cls').value,term:Number($('tr-term').value),year:Number($('tr-year').value),subjects:subs,comment:$('tr-com').value},'teacher');
 onSay('tr-msg',j.message||'',j.ok);if(j.ok){$('tr-num').value='';$('tr-com').value='';$('tr-rows').innerHTML='';onAddRow();onAddRow();onAddRow();onLoad('mine')}}

applyInit();pupilInit();

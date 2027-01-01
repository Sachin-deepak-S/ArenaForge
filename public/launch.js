if(location.pathname==='/'&&/^#(room|tickets)=/.test(location.hash))location.replace('/studio'+location.hash)
const form=document.querySelector('#feedback-form')
if(form){
 const type=new URLSearchParams(location.search).get('type')
 if(['review','bug','feature','contact','privacy'].includes(type))form.elements.category.value=type
 const status=document.querySelector('#form-status'),submit=form.querySelector('button')
 form.addEventListener('submit',async e=>{
  e.preventDefault();submit.disabled=true;submit.textContent='Submitting…';status.textContent='';status.className='form-status'
  try{const values=Object.fromEntries(new FormData(form));values.rating=values.rating?Number(values.rating):null
   const res=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values)})
   const result=await res.json();if(!res.ok)throw Error(result.error||'Submission failed')
   status.textContent=result.message+' Reference: '+result.id;form.reset()
  }catch(e){status.className='form-status error';status.textContent=e.message||'Could not submit. Please try again.'}
  finally{submit.disabled=false;submit.textContent='Submit feedback'}
 })
}
const admin=document.querySelector('#admin-login')
if(admin){
 const status=document.querySelector('#admin-status'),items=document.querySelector('#admin-items'),next=document.querySelector('#admin-next'),prev=document.querySelector('#admin-prev'),lock=document.querySelector('#admin-logout')
 let token='',offset=0
 async function request(method='GET',data){
  const res=await fetch('/api/feedback?offset='+offset,{method,headers:{'Authorization':'Bearer '+token,...(data?{'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{})})
  const result=await res.json();if(!res.ok)throw Error(result.error||'Request failed');return result
 }
 function element(tag,text){const node=document.createElement(tag);node.textContent=text;return node}
 async function load(){
  items.replaceChildren();status.textContent='Loading…';next.disabled=prev.disabled=true
  try{const data=await request();status.textContent=data.items.length?'Showing submissions '+(offset+1)+'–'+(offset+data.items.length):'No submissions.';prev.disabled=offset===0;next.disabled=data.items.length<50;lock.disabled=false
   for(const f of data.items){const item=document.createElement('article');item.className='admin-item';item.append(element('h3',f.subject),element('p',f.category+' · '+f.status+' · '+new Date(f.created_at).toLocaleString()+(f.rating?' · '+f.rating+'/5':'')),element('p',f.message),element('p',f.email?'Reply email: '+f.email:'No reply email'),element('p','Reference: '+f.id));const actions=document.createElement('div');actions.className='actions';for(const state of ['new','reviewed','resolved','delete']){const b=element('button',state==='delete'?'Delete permanently':state);b.className='button secondary';b.disabled=state===f.status;b.onclick=async()=>{if(state==='delete'&&!confirm('Permanently delete this feedback?'))return;b.disabled=true;try{await request(state==='delete'?'DELETE':'PATCH',{id:f.id,status:state});await load()}catch(e){status.textContent=e.message;b.disabled=false}};actions.append(b)}item.append(actions);items.append(item)}
  }catch(e){status.textContent=e.message;items.replaceChildren()}
 }
 admin.addEventListener('submit',e=>{e.preventDefault();token=document.querySelector('#admin-token').value;document.querySelector('#admin-token').value='';offset=0;load()})
 next.onclick=()=>{offset+=50;load()};prev.onclick=()=>{offset=Math.max(0,offset-50);load()}
 lock.onclick=()=>{token='';offset=0;items.replaceChildren();status.textContent='Inbox locked.';next.disabled=prev.disabled=lock.disabled=true}
}

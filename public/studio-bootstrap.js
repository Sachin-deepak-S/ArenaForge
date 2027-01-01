const startupError=()=>{
 const root=document.querySelector('#app')
 if(!root?.querySelector('.studio-loading'))return
 root.replaceChildren()
 const box=document.createElement('div');box.className='studio-loading'
 const h=document.createElement('h1');h.textContent='Studio could not start'
 const p=document.createElement('p');p.textContent='Reload the page, update your browser or try again later. Local project files have not been deleted.'
 const retry=document.createElement('button');retry.textContent='Reload Studio';retry.onclick=()=>location.reload()
 const home=document.createElement('a');home.href='/';home.textContent='Return to homepage'
 box.append(h,p,retry,home);root.append(box)
}
window.addEventListener('error',startupError,true)
window.addEventListener('unhandledrejection',startupError)
setTimeout(startupError,45000)

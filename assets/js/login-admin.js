document.addEventListener('DOMContentLoaded', () => {
  const form=document.getElementById('loginForm'), user=document.getElementById('username'), pass=document.getElementById('password'), error=document.getElementById('loginError'), toggle=document.getElementById('togglePassword');
  toggle?.addEventListener('click',()=>{pass.type=pass.type==='password'?'text':'password';toggle.querySelector('i')?.classList.toggle('fa-eye');toggle.querySelector('i')?.classList.toggle('fa-eye-slash');});
  form?.addEventListener('submit',async e=>{
    e.preventDefault(); hide(); const email=user.value.trim().toLowerCase(), password=pass.value;
    if(!email||!password)return show('Completa tu correo y contraseña.');
    try {
      const base='backend-php/public/api/';
      const cr=await fetch(base+'csrf.php',{credentials:'same-origin'}); const cj=await cr.json(); if(!cj.ok)throw new Error('No se pudo iniciar la verificación.');
      const res=await fetch(base+'login.php',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':cj.csrf_token},body:JSON.stringify({email,password,expected_role:'administradora'})});
      const data=await res.json(); if(!res.ok||!data.ok)throw new Error(data.error||'No se pudo iniciar sesión.');
      sessionStorage.setItem('auth','true');sessionStorage.setItem('rol','administradora');sessionStorage.setItem('adminNombre',data.user.name);sessionStorage.setItem('adminEmail',data.user.email);window.location.href='administrador.html';
    } catch(err){show(err.message||'No se pudo conectar con el servidor PHP.');}
  });
  function show(m){if(error){error.textContent=m;error.classList.remove('hidden');}} function hide(){error?.classList.add('hidden');}
});

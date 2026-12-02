document.addEventListener('DOMContentLoaded', () => {
  const form=document.getElementById('loginForm'), user=document.getElementById('username'), pass=document.getElementById('password'), error=document.getElementById('loginError'), toggle=document.getElementById('togglePassword');
  toggle?.addEventListener('click',()=>{pass.type=pass.type==='password'?'text':'password';toggle.querySelector('i')?.classList.toggle('fa-eye');toggle.querySelector('i')?.classList.toggle('fa-eye-slash');});
  form?.addEventListener('submit',async e=>{
    e.preventDefault(); error?.classList.add('hidden'); const email=user.value.trim().toLowerCase(), password=pass.value;
    if(!email||!password)return fail('Ingresa tu correo institucional y el código asignado.');
    if(!email.endsWith('@epgunheval.edu.pe'))return fail('Usa el correo institucional registrado en la lista de docentes.');
    try {
      const base='backend-php/public/api/';
      const cr=await fetch(base+'csrf.php',{credentials:'same-origin'}); const cj=await cr.json(); if(!cj.ok)throw new Error('No se pudo iniciar la verificación.');
      const res=await fetch(base+'login.php',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':cj.csrf_token},body:JSON.stringify({email,password,expected_role:'docente'})});
      const data=await res.json(); if(!res.ok||!data.ok)throw new Error(data.error||'No se pudo iniciar sesión.');
      sessionStorage.setItem('auth','true');sessionStorage.setItem('isLoggedIn','true');sessionStorage.setItem('rol','docente');sessionStorage.setItem('docenteNombre',data.user.name);sessionStorage.setItem('docenteEmail',data.user.email);window.location.href='docente.html';
    } catch(err){fail(err.message||'No se pudo conectar con el servidor PHP.');}
  });
  function fail(m){if(error){error.textContent=m;error.classList.remove('hidden');}}
});

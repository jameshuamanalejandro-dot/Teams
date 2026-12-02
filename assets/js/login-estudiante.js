document.addEventListener('DOMContentLoaded', () => {
  const form=document.getElementById('loginForm'), user=document.getElementById('username'), pass=document.getElementById('password'), error=document.getElementById('loginError'), toggle=document.getElementById('togglePassword');
  const DEMO={email:'estudiante@unheval.edu.pe',nombre:'Estudiante UNHEVAL'};
  toggle?.addEventListener('click',()=>{pass.type=pass.type==='password'?'text':'password';const i=toggle.querySelector('i');i?.classList.toggle('fa-eye');i?.classList.toggle('fa-eye-slash');});
  form?.addEventListener('submit',(e)=>{
    e.preventDefault(); error?.classList.add('hidden'); let email=user.value.trim().toLowerCase();
    if(!email.includes('@')) email += '@unheval.edu.pe';
    if(!email.endsWith('@unheval.edu.pe')) return fail('Usa un correo institucional @unheval.edu.pe.');
    if(!pass.value.trim()) return fail('Escribe una contraseña. En esta demo puede ser cualquiera.');
    sessionStorage.clear(); sessionStorage.setItem('auth','true'); sessionStorage.setItem('isLoggedIn','true'); sessionStorage.setItem('rol','estudiante');
    sessionStorage.setItem('estudianteNombre',DEMO.nombre); sessionStorage.setItem('estudianteEmail',email); window.location.href='dashboard-estudiante.html';
  });
  function fail(msg){if(error){error.textContent=msg;error.classList.remove('hidden');}}
  window.initRecovery?.();
});

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

document.getElementById('show-register').onclick = (e) => { e.preventDefault(); loginForm.style.display = 'none'; registerForm.style.display = 'block'; };
document.getElementById('show-login').onclick = (e) => { e.preventDefault(); registerForm.style.display = 'none'; loginForm.style.display = 'block'; };

loginForm.onsubmit = async (e) => {
  e.preventDefault();
  const r = await window.electronAPI.invoke('auth:login', {
    email: document.getElementById('login-email').value,
    password: document.getElementById('login-password').value
  });
  if (r.success) window.location.href = 'dashboard.html';
  else alert(r.message);
};

registerForm.onsubmit = async (e) => {
  e.preventDefault();
  const r = await window.electronAPI.invoke('auth:register', {
    email: document.getElementById('reg-email').value,
    password: document.getElementById('reg-password').value,
    fullName: document.getElementById('reg-fullname').value,
    role: document.getElementById('reg-role').value,
    university: document.getElementById('reg-university').value,
    department: document.getElementById('reg-department').value,
    studentId: document.getElementById('reg-student-id').value
  });
  if (r.success) {
    alert('Registered! Please login.');
    registerForm.style.display = 'none';
    loginForm.style.display = 'block';
  } else alert(r.message);
};

document.getElementById('reg-role').onchange = (e) => {
  document.getElementById('student-id-group').style.display = e.target.value === 'student' ? 'block' : 'none';
};

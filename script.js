const supabaseUrl = "https://oycecrqoxurfffbyzlay.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im95Y2VjcnFveHVyZmZmYnl6bGF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAwNTgxNDIsImV4cCI6MjA4NTYzNDE0Mn0.L2sXEvjDE2_-Z03qeAelyA9wXIpBOevLl-6UdO8OWPw";

const supabaseClient = window.supabase.createClient(
  supabaseUrl,
  supabaseKey
);

let senhaInput;

window.addEventListener("DOMContentLoaded", () => {
  senhaInput = document.getElementById("adminPass");

  senhaInput.addEventListener("input", () => {
    senhaInput.placeholder = "Senha";
    senhaInput.classList.remove("input-erro");
  });
});

function openWindow(id) {
  document.getElementById(id).style.display = "block";
}

function closeWindow(id) {
  document.getElementById(id).style.display = "none";
}

function openAdmin() {
  resetAdminInput(); // <<< limpa tudo ao abrir
  document.getElementById("adminModal").style.display = "flex";
}

function closeAdmin() {
  resetAdminInput(); // <<< limpa tudo ao fechar
  document.getElementById("adminModal").style.display = "none";
}

function checkAdmin() {
  if (senhaInput.value === "Mr_Sandman") {
    closeAdmin();
    openWindow("adminWin");
  } else {
    senhaInput.value = "";
    senhaInput.placeholder = "Senha incorreta";
    senhaInput.classList.add("input-erro");
    senhaInput.focus();
  }
}

function resetAdminInput() {

  senhaInput.value = "";
  senhaInput.placeholder = "Senha";
  senhaInput.classList.remove("input-erro");
}

senhaInput.addEventListener("input", () => {
  senhaInput.placeholder = "Senha";
  senhaInput.classList.remove("input-erro");
});

function openAccount() {
  const savedUser = localStorage.getItem("user");

  if (savedUser) {
    const user = JSON.parse(savedUser);
    showProfile(user);
  } else {
    resetAccountFields();
    document.getElementById("accountModal").style.display = "flex";
    showLogin();
  }
}

function closeAccount() {
  resetAccountFields();
  document.getElementById("accountModal").style.display = "none";
}

function showLogin() {
  document.getElementById("loginTab").style.display = "block";
  document.getElementById("registerTab").style.display = "none";
}

function showRegister() {
  document.getElementById("loginTab").style.display = "none";
  document.getElementById("registerTab").style.display = "block";
}

function resetAccountFields() {
  document.getElementById("loginUser").value = "";
  document.getElementById("loginCode").value = "";
  document.getElementById("registerEmail").value = "";
  document.getElementById("registerNick").value = "";
}

function generateAccountPDF(nickname, code) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(22);
  doc.text("Dreamcore Event Badge", 20, 30);

  doc.setFontSize(16);
  doc.text("Nickname: " + nickname, 20, 50);
  doc.text("Código: " + code, 20, 60);

  doc.save("cracha_" + nickname + ".pdf");
}

function showProfile(user) {
  document.getElementById("profileNick").innerText =
    "Nickname: " + user.nickname;

  document.getElementById("profileCode").innerText =
    "Código: " + user.code;

  openWindow("profileWin");
}

function logout() {
  localStorage.removeItem("user");
  closeWindow("profileWin");
}

function downloadMyPDF() {
  const savedUser = localStorage.getItem("user");

  if (!savedUser) return;

  const user = JSON.parse(savedUser);
  generateAccountPDF(user.nickname, user.code);
}

// CRIAR CONTA
async function createAccount() {
  const email = document.getElementById("registerEmail").value.trim();
  const nickname = document.getElementById("registerNick").value.trim();

  if (!email || !nickname) {
    alert("Preencha todos os campos");
    return;
  }

  // 1️⃣ Criar conta sem code primeiro
  const { data, error } = await supabaseClient
    .from("accounts")
    .insert([{ email, nickname }])
    .select()
    .single();

  if (error) {
    alert("Email ou nickname já existem.");
    console.error(error);
    return;
  }

  // 2️⃣ Gerar código baseado no ID real do banco
  const code = "#" + String(data.id).padStart(6, "0");

  // 3️⃣ Atualizar registro com o código
  const { error: updateError } = await supabaseClient
    .from("accounts")
    .update({ code })
    .eq("id", data.id);

  if (updateError) {
    alert("Erro ao gerar código.");
    console.error(updateError);
    return;
  }

  alert(
    "Conta criada!\n\n" +
    "Nickname: " + nickname + "\n" +
    "Código: " + code
  );

  generateAccountPDF(nickname, code);

  resetAccountFields();
  showLogin();
}

// LOGIN (SIMULADO)
async function loginAccount() {
  const user = document.getElementById("loginUser").value.trim();
  const code = document.getElementById("loginCode").value.trim();

  if (!user || !code) {
    alert("Preencha todos os campos");
    return;
  }

  const { data, error } = await supabaseClient
    .from("accounts")
    .select("*")
    .or(`email.eq.${encodeURIComponent(user)},nickname.eq.${encodeURIComponent(user)}`)
    .eq("code", code)
    .single();

  if (error || !data) {
    alert("Dados inválidos");
    return;
  }
  alert("Bem-vindo, " + data.nickname + "!");
  localStorage.setItem("user", JSON.stringify(data));
  showProfile(data);
  closeAccount();
}
window.generateAccountPDF = generateAccountPDF;

const savedUser = localStorage.getItem("user");

if (savedUser) {
  const user = JSON.parse(savedUser);
  showProfile(user);
  openWindow("profileWin");
}
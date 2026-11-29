const modal = document.getElementById("loginModal");
document.body.classList.add("login-first-screen");
modal.classList.add("open");
modal.setAttribute("aria-hidden", "false");
const openButtons = ["openLogin", "heroLogin", "dashboardLogin"];
document.body.style.overflow = "hidden";
function openLogin() { modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); document.getElementById("username").focus(); }
openButtons.forEach(id => document.getElementById(id)?.addEventListener("click", openLogin));
document.getElementById("menuToggle").addEventListener("click", () => document.getElementById("nav").classList.toggle("show"));
document.querySelectorAll("#nav a").forEach(a => a.addEventListener("click", () => document.getElementById("nav").classList.remove("show")));
document.getElementById("year").textContent = new Date().getFullYear();
document.querySelectorAll("[data-tier]").forEach(button => button.addEventListener("click", () => {
  document.getElementById("formMessage").textContent = `${button.dataset.tier} membership enquiries: please contact support.`;
  openLogin();
}));
document.getElementById("loginForm").addEventListener("submit", async event => {
  event.preventDefault();
  const message = document.getElementById("formMessage");
  const username = document.getElementById("username").value.trim();
  const accessKey = document.getElementById("accessKey").value;
  message.textContent = "Checking access...";
  try {
    const response = await fetch("/api/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, accessKey })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Login unavailable.");
    message.textContent = `Welcome, ${data.user.username}. Your account is authenticated.`;
  } catch (error) {
    message.textContent = error.message || "Unable to verify your access right now. Please try again.";
  }
});

const portal = document.querySelector("#portal-dialog");
const loginView = document.querySelector("#portal-login");
const dashboardView = document.querySelector("#portal-dashboard");
const loginForm = document.querySelector("#login-form");
const emailInput = document.querySelector("#portal-email");
const contactForm = document.querySelector("#contact-form");
const feedbackForm = document.querySelector("#feedback-form");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-nav");

function openPortal() {
  loginView.hidden = false;
  dashboardView.hidden = true;
  portal.showModal();
}

function showDashboard(email) {
  const firstName = email.split("@")[0].split(/[.+_-]/)[0];
  const displayName = firstName ? firstName.charAt(0).toUpperCase() + firstName.slice(1) : "Your";
  loginView.hidden = true;
  dashboardView.hidden = false;
  document.querySelector("#client-name").textContent = `${displayName}’s workspace`;
  document.querySelector("#client-email-display").textContent = email;
  document.querySelector("#client-avatar").textContent = displayName.charAt(0).toUpperCase();
  document.querySelector("#dashboard-greeting").textContent = `Good to see you, ${displayName}.`;
}

document.querySelectorAll("[data-open-portal]").forEach((button) => {
  button.addEventListener("click", openPortal);
});

document.querySelector(".dialog-close").addEventListener("click", () => portal.close());
portal.addEventListener("click", (event) => {
  if (event.target === portal) portal.close();
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = emailInput.value.trim().toLowerCase();
  showDashboard(email);
});

document.querySelector("#sign-out").addEventListener("click", () => {
  dashboardView.hidden = true;
  loginView.hidden = false;
  loginForm.reset();
  emailInput.focus();
});

feedbackForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const feedback = new FormData(feedbackForm).get("feedback").trim();
  if (!feedback) return;
  const params = new URLSearchParams({
    subject: "No Fark client feedback",
    body: `Client feedback:\n\n${feedback}`,
  });
  const message = document.querySelector("#feedback-message");
  message.textContent = "Your email app can send this note. It isn’t sent until you press send.";
  window.location.href = `mailto:hello@nofark.media?${params}`;
});

document.querySelector("#download-video").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  const message = document.querySelector("#delivery-message");
  const mimeType = ["video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
    .find((type) => window.MediaRecorder?.isTypeSupported(type));

  if (!mimeType || !HTMLCanvasElement.prototype.captureStream) {
    message.textContent = "Your browser doesn’t support creating the sample video.";
    return;
  }

  button.disabled = true;
  message.textContent = "Preparing your sample video…";

  try {
    const image = new Image();
    image.src = new URL("assets/creator-studio.svg", document.baseURI);
    await image.decode();

    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 588;
    const context = canvas.getContext("2d");
    const stream = canvas.captureStream(24);
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks = [];
    const recording = new Promise((resolve, reject) => {
      recorder.addEventListener("dataavailable", (dataEvent) => {
        if (dataEvent.data.size) chunks.push(dataEvent.data);
      });
      recorder.addEventListener("stop", () => resolve(new Blob(chunks, { type: mimeType })), { once: true });
      recorder.addEventListener("error", reject, { once: true });
    });

    recorder.start();
    const startedAt = performance.now();
    function drawFrame(now) {
      const progress = Math.min((now - startedAt) / 1800, 1);
      const zoom = 1 + progress * .04;
      const width = canvas.width * zoom;
      const height = canvas.height * zoom;
      context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
      context.fillStyle = "rgba(11, 18, 32, .35)";
      context.fillRect(0, canvas.height - 74, canvas.width, 74);
      context.fillStyle = "#f6f4ef";
      context.font = "500 19px Arial";
      context.fillText("NO FARK MEDIA  /  MAKE IT MATTER", 26, canvas.height - 39);
      context.fillStyle = "#c9a227";
      context.fillRect(0, canvas.height - 4, canvas.width * progress, 4);
      if (progress < 1) requestAnimationFrame(drawFrame);
      else recorder.stop();
    }

    requestAnimationFrame(drawFrame);
    const blob = await recording;
    stream.getTracks().forEach((track) => track.stop());
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `no-fark-sample.${mimeType.includes("mp4") ? "mp4" : "webm"}`;
    link.click();
    URL.revokeObjectURL(url);
    message.textContent = "Your sample video is ready.";
  } catch {
    message.textContent = "The sample video couldn’t be created in this browser.";
  } finally {
    button.disabled = false;
  }
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(contactForm);
  const params = new URLSearchParams({
    subject: `New project inquiry — ${formData.get("name")}`,
    body: [
      `Name: ${formData.get("name")}`,
      `Email: ${formData.get("email")}`,
      `Looking for: ${formData.get("service")}`,
      "",
      formData.get("message") || "",
    ].join("\n"),
  });
  const message = document.querySelector("#contact-message");
  message.textContent = "Your email app can send this inquiry. It isn’t sent until you press send.";
  window.location.href = `mailto:hello@nofark.media?${params}`;
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  navigation.classList.toggle("is-open", !isExpanded);
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  });
});

portal.addEventListener("close", () => {
  document.querySelectorAll("[data-open-portal]").forEach((button) => button.blur());
});

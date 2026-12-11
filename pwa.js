const installButton = document.getElementById("install-app-button");
const installStatus = document.getElementById("install-app-status");
let installPrompt = null;

window.addEventListener("beforeinstallprompt", (event) => {
  if (!installButton) return;
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});

if (installButton) {
  installButton.addEventListener("click", async () => {
    if (!installPrompt) return;

    installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    installPrompt = null;
    installButton.hidden = true;
    if (installStatus) {
      installStatus.textContent = choice.outcome === "accepted"
        ? "ئەپی هاتە زیادکرن."
        : "دابەزاندن هێشتا نەهاتییە تەواوکرن.";
    }
  });
}

window.addEventListener("appinstalled", () => {
  installPrompt = null;
  if (installButton) installButton.hidden = true;
  if (installStatus) installStatus.textContent = "ئەپی هاتە زیادکرن.";
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch((error) => {
    console.error("Could not register the public app service worker.", error);
    if (installStatus) installStatus.textContent = "ئەپ بێ ئۆفڵاین ژی دکاریت بکاربینی.";
  });
} else if (installStatus) {
  installStatus.textContent = "ڤێ وێبگەڕێ پشتەڤانی ژ دابەزاندنا ئەپان نینە.";
}

// Replace DUMMY_USERS + verifyCredentials with a backend call to Spring Boot
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showMessage(statusMessage, "Please fill in both email and password.", "error");
    return;
  }

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.ok) {
      showMessage(statusMessage, data.error || "Invalid email or password.", "error");
      return;
    }

    pendingUser = {
      email: data.email,
      role: data.role,
      totpSecret: data.totpSecret
    };

    if (rememberMe.checked) {
      localStorage.setItem("rememberedEmail", pendingUser.email);
    } else {
      localStorage.removeItem("rememberedEmail");
    }

    // Prepare QR code for Google Authenticator
    const issuer = "DemoLoginApp";
    const otpauthUrl = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(
      pendingUser.email
    )}?secret=${pendingUser.totpSecret}&issuer=${encodeURIComponent(issuer)}`;

    qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
      otpauthUrl
    )}`;
    manualSecret.textContent = pendingUser.totpSecret;

    // Move to 2FA step
    statusMessage.className = "message";
    totpCodeInput.value = "";
    twoFactorMessage.className = "message";
    qrContainer.style.display = "none";
    toggleQrBtn.textContent = "Show QR code to set up Authenticator";

    loginCard.style.display = "none";
    twoFactorCard.style.display = "block";
    totpCodeInput.focus();
  } catch (err) {
    showMessage(statusMessage, "Could not reach the authentication server.", "error");
  }
});
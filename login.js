/* ==================================
   FIGHTFINDER - LOGIN SUPABASE
================================== */

const loginForm = document.getElementById("loginForm");

const loginBtn = document.getElementById("loginBtn");

const loginMessage = document.getElementById("loginMessage");


loginForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    if (loginBtn.disabled) {
        return;
    }

    const email =
        document.getElementById("loginEmail").value.trim();

    const password =
        document.getElementById("loginPassword").value;

    loginBtn.disabled = true;
    loginBtn.textContent = "Iniciando sesión...";

    loginMessage.textContent = "";

    try {

        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email,
                password
            });

        if (error) {
            throw error;
        }

        if (!data.user || !data.session) {
            throw new Error("No se ha podido iniciar la sesión.");
        }

        loginMessage.style.color = "#6cff6c";

        loginMessage.textContent =
            "✅ Sesión iniciada correctamente.";

        // Redirigir al dashboard
        window.location.href = "dashboard.html";

    } catch (error) {

        console.error("Error de autenticación:", error);

        loginMessage.style.color = "#ff4d4d";

        loginMessage.textContent =
            "❌ No se ha podido iniciar sesión. Comprueba tus credenciales.";

    } finally {

        loginBtn.disabled = false;
        loginBtn.textContent = "Iniciar sesión";

    }

});
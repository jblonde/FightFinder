/* ==================================
   FIGHTFINDER - PROTECCIÓN DASHBOARD
================================== */

document.documentElement.style.visibility = "hidden";

async function comprobarAutenticacion() {

    try {

        const { data, error } =
            await supabaseClient.auth.getUser();

        if (error || !data.user) {

            window.location.replace("login.html");
            return;

        }

        console.log(
            "✅ Usuario autenticado:",
            data.user.id
        );

        document.documentElement.style.visibility = "visible";

    } catch (error) {

        console.error(
            "Error comprobando autenticación:",
            error
        );

        window.location.replace("login.html");

    }

}

comprobarAutenticacion();

/* ==================================
   CERRAR SESIÓN
================================== */

document.getElementById("cerrarSesion")
    .addEventListener("click", async () => {

        const boton =
            document.getElementById("cerrarSesion");

        boton.disabled = true;

        try {

            const { error } =
                await supabaseClient.auth.signOut();

            if (error) {
                throw error;
            }

            window.location.replace("login.html");

        } catch (error) {

            console.error(
                "Error al cerrar sesión:",
                error
            );

            boton.disabled = false;

            alert(
                "No se ha podido cerrar la sesión."
            );

        }

    });
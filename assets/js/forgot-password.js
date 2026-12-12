const form = document.getElementById('recovery-form');
const email = document.getElementById('recovery-email');
const submit = document.getElementById('recovery-submit');
const feedback = document.getElementById('recovery-feedback');
const usersUrl = 'https://dummyjson.com/users?limit=0&select=email';

function showFeedback(state, message) {
    feedback.dataset.state = state;
    feedback.textContent = message;
}

submit.disabled = false;

email.addEventListener('input', () => {
    email.removeAttribute('aria-invalid');
    feedback.textContent = '';
});

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (submit.disabled) return;

    if (!email.validity.valid) {
        email.setAttribute('aria-invalid', 'true');
        email.focus();
        showFeedback('error', email.validity.valueMissing
            ? 'Ingresa un correo electrónico.'
            : 'Ingresa un correo válido, como correo@ejemplo.com.');
        return;
    }

    const requestedEmail = email.value.toLowerCase();
    submit.disabled = true;
    email.readOnly = true;
    showFeedback('pending', 'Comprobando el correo de prueba…');

    try {
        const response = await fetch(usersUrl, {
            credentials: 'omit',
            signal: AbortSignal.timeout(8000)
        });

        if (!response.ok) {
            throw new Error('Error HTTP al consultar DummyJSON.');
        }

        const data = await response.json();

        if (!Array.isArray(data?.users) || data.users.length !== data.total
            || data.users.some((user) => typeof user?.email !== 'string')) {
            throw new Error('Respuesta inesperada de DummyJSON.');
        }

        const found = data.users.some((user) => user.email.toLowerCase() === requestedEmail);

        if (found) {
            showFeedback('success', 'Solicitud simulada completada. No se enviará un correo real.');
        } else {
            showFeedback('error', 'El correo no está en los datos de prueba. Compruébalo e inténtalo de nuevo.');
        }
    } catch {
        showFeedback('error', 'No pudimos consultar el servicio de prueba. Inténtalo de nuevo.');
    } finally {
        email.readOnly = false;
        submit.disabled = false;
    }
});

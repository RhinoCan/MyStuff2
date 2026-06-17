# Handoff Document

## Projects
- **resume** — `C:\Laravel\resume` — Laravel 13, Vue 3, Vuetify 4
- **mystuff2** — `C:\Laravel\mystuff2` — Laravel 13, Vue 3, Vuetify 4

## Ports
| Project | Laravel | Vite |
|---------|---------|------|
| resume | 8001 | 5173 |
| mystuff2 | 8002 | 5174 |

## Starting the servers
Each project needs two terminals:
```bash
php artisan serve                    # resume
php artisan serve --port=8002        # mystuff2
npm run dev                          # in a second terminal for each
```

## Current state
Both projects have fully working:
- Login, Register, Forgot Password — with client-side validation and error messages
- Sanctum session-based authentication
- Protected dashboard with logout
- App name displayed on all pages
- Resend configured for email (using `onboarding@resend.dev` as sender)

## What was just started but not completed
**ResetPassword.vue** needs to be created in both projects. The router has already been updated in mystuff2 to include the `/reset-password` route — but the router update still needs to be applied to resume as well, and the `ResetPassword.vue` file needs to be created in both projects.

**The problem with heredoc pasting in Git Bash on Windows** — long `cat > file << 'EOF'` commands get mangled when pasted. Use VS Code instead:
```bash
code resources/js/views/ResetPassword.vue
```

## ResetPassword.vue content
Create this file identically in both projects (the content is the same for both since the app name comes from `AuthLayout.vue`):

```vue
<template>
    <AuthLayout title="Set New Password">
        <v-card-text>
            <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
            <v-alert v-if="status" type="success" class="mb-4">{{ status }}</v-alert>
            <v-text-field
                v-model="form.email"
                label="Email"
                type="email"
                variant="outlined"
                class="mb-3"
                :error-messages="errors.email" />
            <v-text-field
                v-model="form.password"
                label="New Password"
                type="password"
                variant="outlined"
                class="mb-3"
                :error-messages="errors.password" />
            <v-text-field
                v-model="form.password_confirmation"
                label="Confirm New Password"
                type="password"
                variant="outlined"
                class="mb-3"
                :error-messages="errors.password_confirmation" />
            <v-btn block color="primary" size="large" :loading="loading" @click="submit">Reset Password</v-btn>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
            <router-link to="/login">Back to login</router-link>
        </v-card-actions>
    </AuthLayout>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from '../axios';
import AuthLayout from '../components/AuthLayout.vue';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const error = ref(null);
const status = ref(null);
const form = ref({
    token: '',
    email: '',
    password: '',
    password_confirmation: '',
});
const errors = reactive({
    email: '',
    password: '',
    password_confirmation: '',
});

onMounted(() => {
    form.value.token = route.query.token ?? '';
    form.value.email = route.query.email ?? '';
});

function validate() {
    errors.email = '';
    errors.password = '';
    errors.password_confirmation = '';
    let valid = true;
    if (!form.value.email) {
        errors.email = 'Email is required.';
        valid = false;
    }
    if (!form.value.password) {
        errors.password = 'Password is required.';
        valid = false;
    } else if (form.value.password.length < 8) {
        errors.password = 'Password must be at least 8 characters.';
        valid = false;
    }
    if (!form.value.password_confirmation) {
        errors.password_confirmation = 'Please confirm your password.';
        valid = false;
    } else if (form.value.password !== form.value.password_confirmation) {
        errors.password_confirmation = 'Passwords do not match.';
        valid = false;
    }
    return valid;
}

async function submit() {
    if (!validate()) return;
    loading.value = true;
    error.value = null;
    status.value = null;
    try {
        await axios.get('/sanctum/csrf-cookie');
        const response = await axios.post('/reset-password', form.value);
        status.value = response.data?.status ?? 'Password reset successfully!';
        setTimeout(() => router.push('/login'), 2000);
    } catch (e) {
        error.value = e.response?.data?.message ?? 'Something went wrong.';
    } finally {
        loading.value = false;
    }
}
</script>
```

## Updated router/index.js content
This needs to be applied to **resume** (mystuff2 already has it). Open `C:\Laravel\resume\resources\js\router\index.js` in VS Code and replace its contents with:

```javascript
import axios from '../axios';
import { createRouter, createWebHistory } from 'vue-router';
import Login from '../views/Login.vue';
import Register from '../views/Register.vue';
import ForgotPassword from '../views/ForgotPassword.vue';
import ResetPassword from '../views/ResetPassword.vue';
import Dashboard from '../views/Dashboard.vue';

const routes = [
    { path: '/', redirect: '/dashboard' },
    { path: '/login', component: Login, meta: { guest: true } },
    { path: '/register', component: Register, meta: { guest: true } },
    { path: '/forgot-password', component: ForgotPassword, meta: { guest: true } },
    { path: '/reset-password', component: ResetPassword, meta: { guest: true } },
    { path: '/dashboard', component: Dashboard, meta: { requiresAuth: true } },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

async function isAuthenticated() {
    for (let i = 0; i < 3; i++) {
        try {
            await axios.get('/api/user');
            return true;
        } catch {
            if (i < 2) await new Promise(resolve => setTimeout(resolve, 300));
        }
    }
    return false;
}

router.beforeEach(async (to, from) => {
    const authenticated = await isAuthenticated();
    if (to.meta.requiresAuth && !authenticated) {
        return '/login';
    }
    if (to.meta.guest && authenticated) {
        return '/dashboard';
    }
});

export default router;
```

## After creating those files
1. Clear Vite cache and restart in both projects: `rm -rf node_modules/.vite && npm run dev`
2. Test the full password reset flow in both projects:
   - Go to Forgot Password, enter your email
   - Check your actual email inbox (Resend should deliver it now)
   - Click the reset link
   - Set a new password
   - Confirm you're redirected to Login

## Still to do after Reset Password
- Deployment to Render + Neon (PostgreSQL for production)
- Any app-specific features for resume and mystuff2

## Key technical notes
- **Git Bash heredoc pasting is unreliable** for long files — always use `code filename` to open in VS Code instead
- Both projects share the same Resend API key
- `onboarding@resend.dev` can only send to your own verified email address on the free tier without a custom domain
- Session cookies are scoped to the port, so running both projects simultaneously is safe as long as they use different ports
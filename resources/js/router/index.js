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
<template>
    <AuthLayout title="Sign In">
        <v-card-text>
            <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
            <v-text-field
                v-model="form.email"
                label="Email"
                type="email"
                variant="outlined"
                class="mb-3"
                :error-messages="errors.email" />
            <v-text-field
                v-model="form.password"
                label="Password"
                :type="showPassword ? 'text' : 'password'"
                :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                @click:append-inner="showPassword = !showPassword"
                variant="outlined"
                class="mb-3"
                :error-messages="errors.password" />
            <v-btn block color="primary" size="large" :loading="loading" @click="login">Sign In</v-btn>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
            <router-link to="/forgot-password">Forgot password?</router-link>
            <v-spacer />
            <router-link to="/register">Create account</router-link>
        </v-card-actions>
    </AuthLayout>
</template>

<script setup>
import { ref, reactive } from 'vue';
import axios from '../axios';
import AuthLayout from '../components/AuthLayout.vue';

const loading = ref(false);
const error = ref(null);
const form = ref({ email: '', password: '' });
const errors = reactive({ email: '', password: '' });
const showPassword = ref(false);

function validate() {
    errors.email = '';
    errors.password = '';
    let valid = true;
    if (!form.value.email) {
        errors.email = 'Email is required.';
        valid = false;
    } else if (!/\S+@\S+\.\S+/.test(form.value.email)) {
        errors.email = 'Email must be valid.';
        valid = false;
    }
    if (!form.value.password) {
        errors.password = 'Password is required.';
        valid = false;
    }
    return valid;
}

async function login() {
    if (!validate()) return;
    loading.value = true;
    error.value = null;
    try {
        await axios.get('/sanctum/csrf-cookie');
        await axios.post('/login', form.value);
        await new Promise(resolve => setTimeout(resolve, 500));
        window.location.href = '/dashboard';
    } catch (e) {
        error.value = e.response?.data?.message ?? e.response?.data?.errors?.email?.[0] ?? 'Login failed.';
    } finally {
        loading.value = false;
    }
}
</script>

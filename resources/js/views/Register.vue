<template>
    <AuthLayout title="Create Account">
        <v-card-text>
            <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
            <v-text-field
                v-model="form.name"
                label="Name"
                variant="outlined"
                class="mb-3"
                :error-messages="errors.name" />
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
            <v-text-field
                v-model="form.password_confirmation"
                label="Confirm Password"
                :type="showPasswordConfirmation ? 'text' : 'password'"
                :append-inner-icon="showPasswordConfirmation ? 'mdi-eye' : 'mdi-eye-off'"
                @click:append-inner="showPasswordConfirmation = !showPasswordConfirmation"
                variant="outlined"
                class="mb-3"
                :error-messages="errors.password_confirmation" />
            <v-btn block color="primary" size="large" :loading="loading" @click="register">Create Account</v-btn>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
            <v-spacer />
            <router-link to="/login">Already have an account?</router-link>
        </v-card-actions>
    </AuthLayout>
</template>

<script setup>
import { ref, reactive } from 'vue';
import axios from '../axios';
import AuthLayout from '../components/AuthLayout.vue';

const loading = ref(false);
const error = ref(null);
const form = ref({ name: '', email: '', password: '', password_confirmation: '' });
const errors = reactive({ name: '', email: '', password: '', password_confirmation: '' });
const showPassword = ref(false);
const showPasswordConfirmation = ref(false);

function validate() {
    errors.name = '';
    errors.email = '';
    errors.password = '';
    errors.password_confirmation = '';
    let valid = true;
    if (!form.value.name) {
        errors.name = 'Name is required.';
        valid = false;
    }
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

async function register() {
    if (!validate()) return;
    loading.value = true;
    error.value = null;
    try {
        await axios.get('/sanctum/csrf-cookie');
        await axios.post('/register', form.value);
        await new Promise(resolve => setTimeout(resolve, 500));
        window.location.href = '/dashboard';
    } catch (e) {
        error.value = e.response?.data?.message ?? e.response?.data?.errors?.email?.[0] ?? 'Registration failed.';
    } finally {
        loading.value = false;
    }
}
</script>

<template>
    <AuthLayout title="Reset Password">
        <v-card-text>
            <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
            <v-alert v-if="status" type="success" class="mb-4">{{ status }}</v-alert>
            <p class="mb-4 text-body-2">Enter your email and we'll send you a password reset link.</p>
            <v-text-field 
                v-model="email" 
                label="Email" 
                type="email" 
                variant="outlined" 
                class="mb-3"
                :error-messages="emailError" />
            <v-btn block color="primary" size="large" :loading="loading" @click="submit">Send Reset Link</v-btn>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
            <router-link to="/login">Back to login</router-link>
        </v-card-actions>
    </AuthLayout>
</template>

<script setup>
import { ref } from 'vue';
import axios from '../axios';
import AuthLayout from '../components/AuthLayout.vue';

const loading = ref(false);
const error = ref(null);
const status = ref(null);
const email = ref('');
const emailError = ref('');

function validate() {
    emailError.value = '';
    if (!email.value) {
        emailError.value = 'Email is required.';
        return false;
    } else if (!/\S+@\S+\.\S+/.test(email.value)) {
        emailError.value = 'Email must be valid.';
        return false;
    }
    return true;
}

async function submit() {
    if (!validate()) return;
    loading.value = true;
    error.value = null;
    status.value = null;
    try {
        await axios.get('/sanctum/csrf-cookie');
        const response = await axios.post('/forgot-password', { email: email.value });
        status.value = response.data?.status ?? 'Reset link sent!';
    } catch (e) {
        error.value = e.response?.data?.message ?? 'Something went wrong.';
    } finally {
        loading.value = false;
    }
}
</script>

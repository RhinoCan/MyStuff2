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
                :type="showPassword ? 'text' : 'password'"
                :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                @click:append-inner="showPassword = !showPassword"
                variant="outlined"
                class="mb-3"
                :error-messages="errors.password" />
            <v-text-field
                v-model="form.password_confirmation"
                label="Confirm New Password"
                :type="showPasswordConfirmation ? 'text' : 'password'"
                :append-inner-icon="showPasswordConfirmation ? 'mdi-eye' : 'mdi-eye-off'"
                @click:append-inner="showPasswordConfirmation = !showPassword"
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
const showPassword = ref(false);
const showPasswordConfirmation = ref(false);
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
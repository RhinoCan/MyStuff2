<template>
    <v-container>
        <v-row>
            <v-col>
                <v-card elevation="4" class="pa-6">
                    <v-card-title class="text-h4 font-weight-bold mb-2" style="color: #1867C0;">MyStuff2</v-card-title>
                    <v-card-subtitle class="text-h6 mb-4">Dashboard</v-card-subtitle>
                    <v-card-text>You are logged in.</v-card-text>
                    <v-card-actions>
                        <v-btn color="error" @click="logout">Sign Out</v-btn>
                    </v-card-actions>
                </v-card>
            </v-col>
        </v-row>
    </v-container>
</template>

<script setup>
import { useRouter } from 'vue-router';
import axios from '../axios';

const router = useRouter();

async function logout() {
    await axios.post('/logout');
    router.push('/login');
}
</script>

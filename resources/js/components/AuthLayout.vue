<template>
    <v-container class="fill-height" fluid>
        <v-row align="center" justify="center">
            <v-col cols="12" sm="8" md="4">
                <div class="text-h4 text-center font-weight-bold mb-6" style="color: #1867C0;">MyStuff2</div>
                <v-card elevation="4">
                    <v-card-title class="text-h5 pa-6">{{ title }}</v-card-title>
                    <slot />
                </v-card>
            </v-col>
        </v-row>
    </v-container>
</template>

<script setup>
defineProps(['title']);
</script>

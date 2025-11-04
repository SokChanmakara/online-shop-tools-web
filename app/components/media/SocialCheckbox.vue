<template>
    <div>
        <label class="flex items-center gap-2 font-medium" :class="{ 'opacity-50 cursor-not-allowed': disabled }">
            <input type="checkbox" class="scale-125" :disabled="disabled" /> 
            <Icon :name="icon" style="color: inherit" class="scale-125" />
            {{title}}
            <span v-if="disabled" class="text-xs text-gray-500 ml-2">(Coming Soon)</span>
        </label>
    </div>
</template>

<script setup>
defineProps({
    icon: {
        default: "uil:github",
        type: String,
    },
    title: String,
    disabled: {
        type: Boolean,
        default: false,
    }
})
</script>
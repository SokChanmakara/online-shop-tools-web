<template>
    <div>
        <label class="flex items-center gap-2 font-medium">
            <input type="checkbox" class="scale-125" /> 
            <Icon :name="icon" style="color: inherit" class="scale-125" />
            {{title}}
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
})
</script>
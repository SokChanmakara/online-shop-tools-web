<template>
  <div class="order-card">
    <div class="user-header">
      <div class="avatar"></div>
      <span class="username">{{ username }}</span>
    </div>

    <div 
      class="order-item" 
      v-for="(content, index) in contents" 
      :key="index"
    >
      <div class="order-header">
        <div class="order-info">
          <p class="product">
            {{ content.product }} × {{ content.quantity }}
            <a :href="content.link" target="_blank" class="post-link">Link to Post ↗</a>
          </p>
          <p class="phone">Phone Number: {{ content.phone }}</p>
          <p class="location">Location: {{ content.location }}</p>
        </div>

        <div class="actions">
          <select class="deliver-select" @change="handleSelect($event.target.value, content)">
            <option disabled selected>Status</option>
            <option value="accept">Accept</option>
            <option value="preparing">Preparing</option>
            <option value="finished">Finished</option>
            <option value="reject">Reject</option>
          </select>
          <button class="dropdown-btn" @click="toggleDropdown(index)">
            <Icon :icon="openDropdown === index ? 'mdi:chevron-up' : 'mdi:chevron-down'" width="20" height="20" />
          </button>
        </div>
      </div>

      <div v-if="openDropdown === index" class="order-info">
        <p class="ordered-at">Ordered at: {{ content.orderedAt }}</p>
        <p class="message">Original message: {{ shortener(content.message) }}  
          <a :href="content.orign" target="_blank" class="post-link">more ↗</a>
        </p>
      </div>

      <hr v-if="index < contents.length - 1" />
    </div>
    <button class="contact-btn" @click="$emit('contact', order)">Contact Customer</button>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { Icon } from "@iconify/vue";

const props = defineProps({
  username: { type: String, required: true },
  contents: { type: Array, required: true }
});

// const emit = defineEmits(['accept', 'preparing', 'finished', 'reject', 'contact']);
const openDropdown = ref(null);

function toggleDropdown(index) {
  openDropdown.value = openDropdown.value === index ? null : index;
}

// function handleSelect(action, order) {
//   if (action === 'accept') emit('accept', order);
//   if (action === 'preparing') emit('preparing', order);
//   if (action === 'finished') emit('finished', order);
//   if (action === 'reject') emit('reject', order);
// }

function shortener(message) {
    return message.split(' ').splice(0, 8).join(' ') + (message.split(' ').length > 8 ? '...' : '');
}
</script>

<style scoped>
.order-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.1);
  max-width: 550px;
  max-height: 386px;
  font-family: Monserret, sans-serif;
  margin-bottom: 12px;
  overflow: scroll;
}

.user-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.avatar {
  width: 32px;
  height: 32px;
  background: #ddd;
  border-radius: 50%;
  margin-right: 8px;
}

.username {
  font-weight: 600;
}

.order-item {
  margin-bottom: 12px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.order-info p {
  margin: 2px 0;
  font-size: 14px;
}

.post-link {
  color: #1976d2;
  font-size: 13px;
  margin-left: 4px;
  text-decoration: none;
}

.actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.deliver-select {
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 14px;
}

.dropdown-btn {
  border: none;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.order-extra {
  margin-top: 10px;
}

.contact-btn {
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 6px 12px;
  cursor: pointer;
  font-size: 14px;
}

hr {
  border: none;
  border-top: 1px solid #eee;
  margin: 12px 0;
}
</style>

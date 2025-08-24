<template>
  <div class="buyer-card" :class="cardBorderClass">
    <div class="card-header">
      <div class="buyer-info">
        <div class="avatar">
          <Icon icon="mdi:account" width="20" height="20" />
        </div>
        <div>
          <h3 class="buyer-name">{{ buyer.buyerName }}</h3>
          <p class="timestamp">{{ formatTimestamp(buyer.timestamp) }}</p>
        </div>
      </div>
      <div class="status-indicator" :class="statusClass">
        <Icon :icon="statusIcon" width="16" height="16" />
      </div>
    </div>

    <div class="buyer-details">
      <div class="detail-item">
        <Icon icon="mdi:package-variant" width="16" height="16" class="detail-icon" />
        <span class="detail-label">Product:</span>
        <span class="detail-value" :class="{ 'missing': !buyer.productName }">
          {{ buyer.productName || 'Not specified' }}
        </span>
      </div>

      <div class="detail-item">
        <Icon icon="mdi:phone" width="16" height="16" class="detail-icon" />
        <span class="detail-label">Phone:</span>
        <span class="detail-value" :class="{ 'missing': !buyer.phoneNumber }">
          {{ buyer.phoneNumber || 'Not provided' }}
        </span>
      </div>

      <div class="detail-item">
        <Icon icon="mdi:map-marker" width="16" height="16" class="detail-icon" />
        <span class="detail-label">Location:</span>
        <span class="detail-value" :class="{ 'missing': !buyer.location }">
          {{ buyer.location || 'Not provided' }}
        </span>
      </div>
    </div>

    <div class="message-section" v-if="buyer.message">
      <h4 class="message-title">Original Message:</h4>
      <p class="message-text">{{ buyer.message }}</p>
    </div>

    <div class="card-actions">
      <button 
        v-if="!buyer.isComplete" 
        class="contact-btn warning"
        @click="$emit('contact', buyer)"
      >
        <Icon icon="mdi:message-text" width="16" height="16" />
        Contact Buyer
      </button>
      <button 
        v-else 
        class="contact-btn success"
        @click="$emit('contact', buyer)"
      >
        <Icon icon="line-md:facebook" width="16" height="16" />
        Contact via Facebook
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { Icon } from "@iconify/vue";

const props = defineProps({
  buyer: { type: Object, required: true }
});

defineEmits(['contact']);

// Use the buyers composable for formatting
const { formatTimestamp } = useBuyers()

// Computed properties for styling and status
const cardBorderClass = computed(() => {
  return props.buyer.isComplete ? 'border-complete' : 'border-incomplete'
})

const statusClass = computed(() => {
  return props.buyer.isComplete ? 'status-complete' : 'status-incomplete'
})

const statusIcon = computed(() => {
  return props.buyer.isComplete ? 'mdi:check-circle' : 'mdi:alert-circle'
})
</script>

<style scoped>
.buyer-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  border: 2px solid transparent;
  transition: all 0.3s ease;
  font-family: 'Inter', sans-serif;
  min-height: 300px;
}

.buyer-card:hover {
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
  transform: translateY(-2px);
}

.border-complete {
  border-color: #10b981; /* Green border for complete info */
}

.border-incomplete {
  border-color: #ef4444; /* Red border for incomplete info */
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.buyer-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.buyer-name {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.timestamp {
  font-size: 12px;
  color: #6b7280;
  margin: 2px 0 0 0;
}

.status-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
}

.status-complete {
  background-color: #dcfce7;
  color: #16a34a;
}

.status-incomplete {
  background-color: #fee2e2;
  color: #dc2626;
}

.buyer-details {
  margin-bottom: 16px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding: 8px 0;
}

.detail-icon {
  color: #6b7280;
  flex-shrink: 0;
}

.detail-label {
  font-weight: 500;
  color: #374151;
  min-width: 60px;
  font-size: 14px;
}

.detail-value {
  color: #1f2937;
  font-size: 14px;
  flex: 1;
}

.detail-value.missing {
  color: #ef4444;
  font-style: italic;
}

.message-section {
  background-color: #f8fafc;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 16px;
}

.message-title {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  margin: 0 0 6px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.message-text {
  font-size: 14px;
  color: #374151;
  line-height: 1.5;
  margin: 0;
}

.card-actions {
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.contact-btn {
  width: 100%;
  padding: 10px 16px;
  border-radius: 8px;
  border: none;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.contact-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.contact-btn.success {
  background-color: #3b5998;
  color: white;
}

.contact-btn.success:hover:not(:disabled) {
  background-color: #8be5ff;
}

.contact-btn.warning {
  background-color: #f59e0b;
  color: white;
}

.contact-btn.warning:hover:not(:disabled) {
  background-color: #d97706;
}

.contact-btn:disabled {
  background-color: #e5e7eb;
  color: #9ca3af;
}
</style>

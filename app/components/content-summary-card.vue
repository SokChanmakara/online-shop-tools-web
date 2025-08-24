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
      <div class="status-indicators">
        <div class="status-indicator" :class="statusClass">
          <Icon :icon="statusIcon" width="16" height="16" />
        </div>
        <div v-if="buyer.buyerIntent" class="intent-indicator" :class="intentClass">
          <Icon :icon="intentIcon" width="14" height="14" />
          <span class="intent-text">{{ buyer.buyerIntent }}</span>
        </div>
      </div>
    </div>

    <div class="buyer-details">
      <!-- AI Analyzed Information -->
      <div class="analysis-section">
        <div class="detail-item">
          <Icon icon="mdi:package-variant" width="16" height="16" class="detail-icon" />
          <span class="detail-label">Product:</span>
          <span class="detail-value" :class="{ 'missing': !buyer.analyzedProduct }">
            {{ buyer.analyzedProduct || 'Not detected' }}
          </span>
          <span v-if="buyer.analyzedProductConfidence" class="confidence-badge">
            {{ Math.round(buyer.analyzedProductConfidence * 100) }}%
          </span>
        </div>

        <div class="detail-item">
          <Icon icon="mdi:account" width="16" height="16" class="detail-icon" />
          <span class="detail-label">Name:</span>
          <span class="detail-value" :class="{ 'missing': !buyer.analyzedName }">
            {{ buyer.analyzedName || 'Not detected' }}
          </span>
          <span v-if="buyer.analyzedNameConfidence" class="confidence-badge">
            {{ Math.round(buyer.analyzedNameConfidence * 100) }}%
          </span>
        </div>

        <div class="detail-item">
          <Icon icon="mdi:map-marker" width="16" height="16" class="detail-icon" />
          <span class="detail-label">Location:</span>
          <span class="detail-value" :class="{ 'missing': !buyer.analyzedLocation }">
            {{ buyer.analyzedLocation || 'Not detected' }}
          </span>
          <span v-if="buyer.analyzedLocationConfidence" class="confidence-badge">
            {{ Math.round(buyer.analyzedLocationConfidence * 100) }}%
          </span>
        </div>

        <div class="detail-item">
          <Icon icon="mdi:phone" width="16" height="16" class="detail-icon" />
          <span class="detail-label">Phone:</span>
          <span class="detail-value" :class="{ 'missing': !buyer.phoneNumber }">
            {{ buyer.phoneNumber || 'Not provided' }}
          </span>
        </div>
      </div>
    </div>

    <!-- Messages Section -->
    <div class="messages-container">
      <!-- Original Message -->
      <div class="message-section original-message" v-if="buyer.message">
        <h4 class="message-title">
          <Icon icon="mdi:message-text" width="14" height="14" />
          Original Message
        </h4>
        <p class="message-text">{{ buyer.message }}</p>
      </div>

      <!-- AI Analyzed Message -->
      <div class="message-section analyzed-message" v-if="buyer.analyzedMessage">
        <h4 class="message-title">
          <Icon icon="mdi:brain" width="14" height="14" />
          AI Analysis
        </h4>
        <p class="message-text">{{ buyer.analyzedMessage }}</p>
        <div v-if="buyer.buyerIntent" class="intent-analysis">
          <span class="intent-label">Intent:</span>
          <span class="intent-value" :class="intentClass">{{ buyer.buyerIntent }}</span>
          <span v-if="buyer.confidence" class="confidence-badge">
            {{ Math.round(buyer.confidence * 100) }}%
          </span>
        </div>
      </div>
    </div>

    <div class="card-actions">
      <button 
        v-if="!buyer.isComplete" 
        class="contact-btn warning"
        @click="$emit('contact', buyer)"
      >
        <Icon icon="line-md:facebook" width="16" height="16" />
        Contact Customer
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

// Use the buyers composable for formatting and utilities
const { formatTimestamp, getIntentColor, getIntentIcon } = useBuyers()

// Computed properties for styling and status
const cardBorderClass = computed(() => {
  // Check if AI analyzed data is complete
  const hasAnalyzedData = props.buyer.analyzedProduct && 
                          props.buyer.analyzedName && 
                          props.buyer.analyzedLocation
  return hasAnalyzedData ? 'border-complete' : 'border-incomplete'
})

const statusClass = computed(() => {
  const hasAnalyzedData = props.buyer.analyzedProduct && 
                          props.buyer.analyzedName && 
                          props.buyer.analyzedLocation
  return hasAnalyzedData ? 'status-complete' : 'status-incomplete'
})

const statusIcon = computed(() => {
  const hasAnalyzedData = props.buyer.analyzedProduct && 
                          props.buyer.analyzedName && 
                          props.buyer.analyzedLocation
  return hasAnalyzedData ? 'mdi:check-circle' : 'mdi:alert-circle'
})

// Intent-based styling
const intentClass = computed(() => {
  return getIntentColor(props.buyer.buyerIntent)
})

const intentIcon = computed(() => {
  return getIntentIcon(props.buyer.buyerIntent)
})

// Username extraction
const username = computed(() => {
  // Extract username from buyerName or provide fallback
  if (props.buyer.buyerName && props.buyer.buyerName.includes(' ')) {
    return props.buyer.buyerName.toLowerCase().replace(/\s+/g, '_')
  }
  return props.buyer.buyerName?.toLowerCase() || 'unknown_user'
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

.status-indicators {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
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

.intent-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border-radius: 12px;
  background-color: rgba(0, 0, 0, 0.05);
  font-size: 11px;
  font-weight: 500;
}

.intent-text {
  text-transform: capitalize;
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
  margin-bottom: 20px;
}

.analysis-section, .profile-section {
  margin-bottom: 16px;
  padding: 12px;
  border-radius: 8px;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
}

.analysis-section {
  background-color: #f0f9ff;
  border-color: #bae6fd;
}

.profile-section {
  background-color: #f9fafb;
  border-color: #d1d5db;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #374151;
  margin: 0 0 12px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  padding: 4px 0;
}

.detail-icon {
  color: #6b7280;
  flex-shrink: 0;
}

.detail-label {
  font-weight: 500;
  color: #374151;
  min-width: 70px;
  font-size: 13px;
}

.detail-value {
  color: #1f2937;
  font-size: 13px;
  flex: 1;
}

.detail-value.missing {
  color: #ef4444;
  font-style: italic;
}

.confidence-badge {
  background-color: #dbeafe;
  color: #1e40af;
  padding: 2px 6px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
  margin-left: 8px;
}

.messages-container {
  margin-bottom: 16px;
}

.message-section {
  background-color: #f8fafc;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
}

.original-message {
  background-color: #fff7ed;
  border-left: 4px solid #f59e0b;
}

.analyzed-message {
  background-color: #f0f9ff;
  border-left: 4px solid #3b82f6;
}

.message-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  margin: 0 0 8px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.message-text {
  font-size: 14px;
  color: #374151;
  line-height: 1.5;
  margin: 0 0 8px 0;
}

.intent-analysis {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #e5e7eb;
}

.intent-label {
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
}

.intent-value {
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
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
  background-color: #3b5998;
  color: white;
}

.contact-btn.warning:hover:not(:disabled) {
  background-color: #199dc2;
}

.contact-btn:disabled {
  background-color: #e5e7eb;
  color: #9ca3af;
}
</style>

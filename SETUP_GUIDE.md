# ESP32 Real-Time Inference Dashboard - Setup Guide

## 🎯 Overview

This system displays real-time ML inference results from your ESP32 device on a beautiful Next.js dashboard.

**Data Flow:** ESP32 (MPU6050) → WebSocket → API Route → Dashboard

---

## 📋 Prerequisites

- ✅ ESP32 with MPU6050 sensor
- ✅ Edge Impulse model deployed on ESP32
- ✅ Node.js installed on your computer
- ✅ The ESP32 code uploaded to your device

---

## 🚀 Quick Start

### Step 1: Upload ESP32 Code

1. Open your ESP32 code in Arduino IDE or PlatformIO
2. Make sure these libraries are installed:
   - `WiFi.h`
   - `AsyncTCP`
   - `ESPAsyncWebServer`
   - `ArduinoJson`
   - `Adafruit_MPU6050`
   - `Adafruit_Sensor`
   - Your Edge Impulse library (e.g., `KHALID-project-1_inferencing.h`)
   - `eloquent_edgeimpulse`

3. Upload the code to your ESP32
4. Open Serial Monitor (115200 baud) to verify it's working

### Step 2: Connect to ESP32 WiFi

1. On your computer, go to WiFi settings
2. Connect to the network: **ESP32_Inference**
3. Password: **12345678**
4. Wait for connection confirmation

> **Note:** Your computer will lose internet access while connected to the ESP32 Access Point. This is normal!

### Step 3: Start the Dashboard

The dashboard is already running at: **http://localhost:3000**

If not running, open terminal and run:
```bash
cd esp32-websocket-app
npm run dev
```

### Step 4: Connect Dashboard to ESP32

1. Open your browser and go to: **http://localhost:3000**
2. You should see the "ESP32 ML Activity Monitor" dashboard
3. The WebSocket URL should already be set to: `ws://192.168.4.1/ws`
4. Click **"Connect to ESP32"** button
5. Wait for the connection status to show "Connected"

---

## 📊 What You'll See

Once connected, the dashboard will display:

### 1. **Current Activity**
- Large emoji representing the current activity
- Activity label (e.g., "WALKING", "SITTING")
- Confidence percentage with color-coded bar
  - 🟢 Green: High confidence (≥80%)
  - 🟡 Yellow: Medium confidence (60-79%)
  - 🔴 Red: Low confidence (<60%)

### 2. **Statistics**
- Total number of inferences
- Breakdown by activity type
- Percentage distribution

### 3. **Activity History**
- Real-time log of all detected activities
- Timestamps for each inference
- Confidence levels

---

## 🔧 Troubleshooting

### Dashboard won't connect to ESP32

**Check:**
1. ✅ Is your computer connected to "ESP32_Inference" WiFi?
2. ✅ Is the ESP32 powered on and running?
3. ✅ Can you access `http://192.168.4.1/` in your browser? (This is the ESP32's built-in dashboard)
4. ✅ Check ESP32 Serial Monitor for connection logs

### No data showing on dashboard

**Check:**
1. ✅ Is the connection status showing "Connected"?
2. ✅ Is the MPU6050 sensor properly connected to ESP32?
   - SDA → GPIO 21
   - SCL → GPIO 22
   - VCC → 3.3V
   - GND → GND
3. ✅ Check ESP32 Serial Monitor for inference logs
4. ✅ Try moving the sensor to trigger different activities

### Connection keeps dropping

**Check:**
1. ✅ ESP32 power supply is stable
2. ✅ You're within range of the ESP32
3. ✅ No other devices are trying to connect to the ESP32

---

## 🎨 Customizing Activity Labels

The dashboard recognizes these activities by default:
- `sit_to_stand` → 🧍
- `stand_to_sit` → 🪑
- `walking` → 🚶
- `running` → 🏃
- `idle` → ⏸️
- `standing` → 🧍‍♂️
- `sitting` → 🪑

To add more activities, edit `app/page.tsx` and update the `getActivityEmoji` function:

```typescript
const getActivityEmoji = (label: string) => {
    const emojiMap: { [key: string]: string } = {
        'your_activity': '🎯',
        // Add more here
    };
    return emojiMap[label.toLowerCase()] || '🎯';
};
```

---

## 📡 JSON Message Format

Your ESP32 sends messages in this format:

```json
{
  "type": "inference",
  "label": "walking",
  "index": 2,
  "confidence": 0.87
}
```

The dashboard automatically parses and displays this data.

---

## 🔄 Architecture

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   ESP32     │  WebSocket │  Next.js API │   SSE   │  Dashboard  │
│  (MPU6050)  │ ────────▶ │    Route     │ ──────▶ │   (React)   │
│             │           │              │         │             │
└─────────────┘           └──────────────┘         └─────────────┘
 192.168.4.1/ws          localhost:3000/api/ws    localhost:3000
```

**Why this architecture?**
- Next.js API routes don't support WebSocket upgrades
- The API route acts as a bridge using Server-Sent Events (SSE)
- This allows the dashboard to receive real-time data from ESP32

---

## 🎯 Next Steps

1. **Test Different Activities**: Move your ESP32 to trigger different activities
2. **Monitor Accuracy**: Check confidence levels to see how well your model performs
3. **Collect Statistics**: Let it run to see activity distribution over time
4. **Customize UI**: Modify the dashboard to match your preferences

---

## 📝 Notes

- The dashboard stores up to 100 recent activities in history
- All data is client-side only (not saved to database)
- Click "Clear" to reset statistics and history
- The ESP32 processes windows of 5 seconds (250 samples at 50Hz)

---

## 🆘 Need Help?

Check the browser console (F12) and ESP32 Serial Monitor for detailed logs.

**Happy Monitoring! 🚀**

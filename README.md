# ESP32 ML Activity Monitor Dashboard

A specialized Next.js dashboard for real-time activity classification from ESP32 Edge Impulse ML inference.

## Features

- 🎯 **Real-time Activity Classification** - Display current detected activity with confidence
- 📊 **Confidence Meters** - Visual confidence indicators with color-coded levels
- 📈 **Activity Statistics** - Track distribution of detected activities
- 📜 **Activity History** - Log of last 100 inference results
- 🎨 **Modern ML Dashboard UI** - Beautiful dark theme with smooth animations
- 📱 **Responsive Design** - Works on all devices

## WebSocket Data Format

The dashboard expects JSON data in this format:

```json
{
  "type": "inference",
  "label": "sit_to_stand",
  "index": 0,
  "confidence": 0.92
}
```

### Fields:
- **type**: Always "inference" for classification results
- **label**: Activity label (e.g., "sit_to_stand", "walking", "standing")
- **index**: Class index number
- **confidence**: Confidence score (0.0 to 1.0)

## Configuration

### WebSocket URL
Default: `ws://192.168.1.13:8000/ws`

You can change this in the dashboard's connection panel.

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- ESP32 with Edge Impulse model running
- WebSocket server on ESP32

### Installation

1. Navigate to project:
```bash
cd d:\Harish\Desktop\IMPULSE\ANTIGRAVITY\esp32-websocket-app
```

2. Install dependencies:
```bash
npm install
```

3. Run development server:
```bash
npm run dev
```

4. Open browser to `http://localhost:3001`

## Usage

1. **Connect to ESP32**:
   - Enter your ESP32's WebSocket URL
   - Click "Connect to ESP32"
   - Wait for connection confirmation

2. **Monitor Activities**:
   - Current activity displays in large card with emoji
   - Confidence meter shows prediction certainty
   - Statistics show activity distribution
   - History logs all detections

3. **Clear Data**:
   - Click "Clear" button in statistics section to reset

## Activity Labels

The dashboard automatically assigns emojis to activities:
- `sit_to_stand` → 🧍
- `stand_to_sit` → 🪑
- `walking` → 🚶
- `running` → 🏃
- `idle` → ⏸️
- `standing` → 🧍
- `sitting` → 🪑

## Confidence Levels

Color-coded confidence indicators:
- **Green** (80-100%): High confidence
- **Orange** (60-79%): Medium confidence
- **Red** (0-59%): Low confidence

## Project Structure

```
esp32-websocket-app/
├── app/
│   ├── globals.css          # Global styles and theme
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Main dashboard page
│   └── page.module.css       # Dashboard styles
├── package.json              # Dependencies
├── next.config.js            # Next.js config
└── tsconfig.json             # TypeScript config
```

## Technologies

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **WebSocket API** - Real-time communication
- **CSS Modules** - Scoped styling

## Customization

### Adding New Activities

Edit the `getActivityEmoji` function in `app/page.tsx`:

```typescript
const emojiMap: { [key: string]: string } = {
  'your_activity': '🎯',
  // Add more activities
};
```

### Changing Colors

Edit CSS variables in `app/globals.css`:

```css
:root {
  --accent-primary: #6366f1;
  --accent-success: #10b981;
  /* Customize colors */
}
```

## Troubleshooting

### Connection Issues
- Verify ESP32 is on same network
- Check WebSocket URL format: `ws://IP:PORT/ws`
- Ensure ESP32 WebSocket server is running

### No Data Appearing
- Check browser console for errors
- Verify data format matches expected structure
- Confirm ESP32 is sending data

## License

MIT

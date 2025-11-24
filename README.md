# OceanGuard - ESP32-CAM Marine Wildlife Monitoring App

React Native app with ESP32-CAM integration for capturing and managing marine wildlife photos.

## Features

- 📸 Direct photo capture from ESP32-CAM
- ✅ Approve photos for safe wildlife
- ⚠️ Mark suspicious photos
- 🗑️ Delete photos with single click
- 🕐 Timestamp on all photos
- 💾 Local storage (AsyncStorage)
- 📱 Bottom tab navigation

---

## Project Structure

```
oceanguard_app/
├── esp32-cam/
│   └── esp32_camera_server.ino    # ESP32-CAM Arduino code
├── src/
│   ├── screens/                   # App screens
│   ├── components/                # Reusable components
│   ├── services/                  # Storage & ESP32 services
│   └── navigation/                # Tab navigation
├── App.js                         # Main entry
└── package.json
```

---

## Part 1: ESP32-CAM Setup

### Requirements
- AI-Thinker ESP32-CAM board
- FTDI/USB-to-Serial programmer
- Arduino IDE or PlatformIO
- Micro-USB cable

### Arduino IDE Setup

1. **Install ESP32 Board Support**
   - Open Arduino IDE
   - Go to `File > Preferences`
   - Add to "Additional Board Manager URLs":
     ```
     https://dl.espressif.com/dl/package_esp32_index.json
     ```
   - Go to `Tools > Board > Boards Manager`
   - Search "ESP32" and install "esp32 by Espressif Systems"

2. **Configure Board Settings**
   - Board: "AI Thinker ESP32-CAM"
   - Upload Speed: "115200"
   - Flash Frequency: "80MHz"
   - Partition Scheme: "Huge APP (3MB No OTA/1MB SPIFFS)"
   - Port: Select your FTDI port (COM3, COM4, etc.)

3. **Upload Code**
   - Open `esp32-cam/esp32_camera_server.ino`
   - Connect ESP32-CAM to FTDI:
     ```
     ESP32-CAM  →  FTDI
     5V         →  VCC
     GND        →  GND
     U0R        →  TX
     U0T        →  RX
     IO0        →  GND (for programming mode)
     ```
   - Click Upload
   - After upload, disconnect IO0 from GND
   - Press RESET button on ESP32-CAM

### ESP32 Configuration
- **WiFi SSID**: `OceanGuard-CAM`
- **Password**: `1234`
- **Static IP**: `192.168.4.1`
- **Capture Endpoint**: `http://192.168.4.1/capture`

### Testing ESP32
1. Power on ESP32-CAM
2. Connect phone to WiFi: `OceanGuard-CAM` (password: 1234)
3. Open browser and go to: `http://192.168.4.1`
4. Click "Capture Photo" to test camera

---

## Part 2: React Native App Setup

### Requirements
- Node.js (v22+ installed ✅)
- Expo CLI (installed ✅)
- Android/iOS phone with Expo Go app

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npx expo start
   ```

3. **Run on Phone**
   - Install "Expo Go" app from Play Store/App Store
   - Scan QR code from terminal
   - App will load on your phone

### Building APK (Optional)

For direct APK download:
```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Build APK
eas build -p android --profile preview
```

---

## How to Use

### Step 1: Connect to ESP32-CAM
1. Turn on ESP32-CAM (power via USB or battery)
2. On your phone, go to WiFi settings
3. Connect to: **OceanGuard-CAM**
4. Password: **1234**
5. Open OceanGuard app

### Step 2: Capture Photos
1. Open "Captured" tab (default)
2. Press **📸 CAPTURE PHOTO** button
3. Photo will be captured from ESP32-CAM
4. Image appears in list with timestamp

### Step 3: Manage Photos
- **✅ Approve**: Moves photo to "Approved" tab
- **⚠️ Suspect**: Moves photo to "Suspected" tab
- **🗑️ Delete**: Deletes photo permanently (with confirmation)

### Step 4: View Categories
- **Captured Tab**: New photos with action buttons
- **Approved Tab**: Approved photos (delete only)
- **Suspected Tab**: Suspected photos (delete only)

---

## Troubleshooting

### ESP32-CAM Issues

**Camera won't upload code:**
- Make sure IO0 is connected to GND during upload
- Press RESET button before uploading
- Check FTDI connections (TX → RX, RX → TX)

**WiFi not appearing:**
- Check power supply (ESP32-CAM needs stable 5V)
- Press RESET button after upload
- Open Serial Monitor (115200 baud) to see logs

**Poor image quality:**
- Adjust `config.jpeg_quality` in code (lower = better)
- Check camera lens is clean
- Ensure good lighting

### App Issues

**Cannot connect to ESP32:**
- Verify phone is connected to "OceanGuard-CAM" WiFi
- Check ESP32 is powered on
- Try accessing `http://192.168.4.1` in browser first

**Photos not loading:**
- Check AsyncStorage permissions
- Clear app data and restart
- Check console logs with `npx expo start`

**Expo app crashes:**
- Update Expo Go to latest version
- Restart development server
- Clear cache: `npx expo start -c`

---

## Technical Details

### ESP32-CAM Specs
- **Resolution**: UXGA (1600x1200) with PSRAM, SVGA (800x600) without
- **Image Format**: JPEG
- **Flash LED**: Automatic on capture
- **Server**: Built-in web server on port 80

### App Tech Stack
- React Native (Expo)
- React Navigation (Bottom Tabs)
- AsyncStorage (Local storage)
- Custom ESP32 service (Fetch API)

### Network Architecture
```
Phone (192.168.4.x)
    ↓ WiFi
ESP32-CAM (192.168.4.1) - Access Point
    ↓ HTTP
Camera Module → JPEG → Phone App
```

---

## Future Enhancements

- [ ] Add GPS location tagging
- [ ] Cloud sync (Firebase/AWS)
- [ ] Image compression options
- [ ] Batch photo capture
- [ ] Search/filter functionality
- [ ] Export photos to gallery
- [ ] Statistics dashboard

---

## Credits

Developed for marine wildlife monitoring and conservation.

**Tech Stack:**
- ESP32-CAM (Espressif)
- React Native + Expo
- Arduino IDE

---

## Support

For issues or questions:
1. Check Serial Monitor for ESP32 logs (115200 baud)
2. Check Expo console for app errors
3. Verify WiFi connection to ESP32
4. Test ESP32 directly in browser first

---

## License

Open source - Use freely for marine conservation projects!

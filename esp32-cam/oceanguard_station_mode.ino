#include "esp_camera.h"
#include <WiFi.h>
#include <WebServer.h>

// ========================================
// WiFi CONFIGURATION - APNE CREDENTIALS DAALO
// ========================================
// Option 1: Phone Hotspot se connect karo
// Option 2: Home WiFi Router se connect karo
const char* ssid = "AAAA";        // Apna WiFi naam daalo
const char* password = "12345678"; // Apna WiFi password daalo

WebServer server(80);

// AI-Thinker ESP32-CAM Pin Configuration
#define PWDN_GPIO_NUM     32
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM      0
#define SIOD_GPIO_NUM     26
#define SIOC_GPIO_NUM     27
#define Y9_GPIO_NUM       35
#define Y8_GPIO_NUM       34
#define Y7_GPIO_NUM       39
#define Y6_GPIO_NUM       36
#define Y5_GPIO_NUM       21
#define Y4_GPIO_NUM       19
#define Y3_GPIO_NUM       18
#define Y2_GPIO_NUM        5
#define VSYNC_GPIO_NUM    25
#define HREF_GPIO_NUM     23
#define PCLK_GPIO_NUM     22
#define FLASH_LED_PIN      4

// ========================================
// SETUP
// ========================================
void setup() {
  Serial.begin(115200);
  delay(2000);

  Serial.println("\n\n========================================");
  Serial.println("   OceanGuard ESP32-CAM (Station Mode)");
  Serial.println("========================================\n");

  // Initialize Flash LED
  pinMode(FLASH_LED_PIN, OUTPUT);
  digitalWrite(FLASH_LED_PIN, LOW);
  Serial.println("[1/3] Flash LED initialized");

  // Initialize Camera
  if (initCamera()) {
    Serial.println("[2/3] Camera initialized successfully");
  } else {
    Serial.println("[2/3] Camera initialization failed!");
    Serial.println("      Continuing without camera...");
  }

  // Connect to WiFi
  if (connectToWiFi()) {
    Serial.println("[3/3] WiFi connected successfully");
  } else {
    Serial.println("[3/3] WiFi connection failed!");
    Serial.println("\n❌ CHECK YOUR WiFi CREDENTIALS!");
    while(1) delay(1000);
  }

  // Setup Web Server
  setupWebServer();

  Serial.println("\n========================================");
  Serial.println("       ✅ System Ready!");
  Serial.println("========================================");
  Serial.println("Connected to : " + String(ssid));
  Serial.println("ESP32 IP     : " + WiFi.localIP().toString());
  Serial.println("Gateway      : " + WiFi.gatewayIP().toString());
  Serial.println("========================================");
  Serial.println("\n📱 IMPORTANT - DO THIS NOW:");
  Serial.println("1. Connect phone to SAME WiFi: " + String(ssid));
  Serial.println("2. Copy this IP address: " + WiFi.localIP().toString());
  Serial.println("3. Open OceanGuard app → Settings tab");
  Serial.println("4. Enter IP and click 'Test Connection'");
  Serial.println("5. If connected, click 'Save' button");
  Serial.println("\n🌐 Test in browser first:");
  Serial.println("   http://" + WiFi.localIP().toString());
  Serial.println("========================================\n");
}

// ========================================
// CAMERA INITIALIZATION
// ========================================
bool initCamera() {
  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_sscb_sda = SIOD_GPIO_NUM;
  config.pin_sscb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;
  config.xclk_freq_hz = 20000000;
  config.pixel_format = PIXFORMAT_JPEG;

  // High quality settings
  if(psramFound()){
    config.frame_size = FRAMESIZE_UXGA; // 1600x1200
    config.jpeg_quality = 10;
    config.fb_count = 2;
    Serial.println("      PSRAM found - High resolution mode");
  } else {
    config.frame_size = FRAMESIZE_SVGA; // 800x600
    config.jpeg_quality = 12;
    config.fb_count = 1;
    Serial.println("      No PSRAM - Standard resolution mode");
  }

  esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("      Camera init error: 0x%x\n", err);
    return false;
  }

  // Camera sensor settings
  sensor_t * s = esp_camera_sensor_get();
  if (s != NULL) {
    s->set_brightness(s, 0);
    s->set_contrast(s, 0);
    s->set_saturation(s, 0);
    s->set_whitebal(s, 1);
    s->set_awb_gain(s, 1);
    s->set_exposure_ctrl(s, 1);
    s->set_gain_ctrl(s, 1);
    s->set_lenc(s, 1);
    s->set_vflip(s, 0);
    s->set_hmirror(s, 0);
  }

  return true;
}

// ========================================
// WIFI CONNECTION (Station Mode)
// ========================================
bool connectToWiFi() {
  Serial.println("      Connecting to WiFi...");
  Serial.println("      SSID: " + String(ssid));

  // Disconnect any previous connection
  WiFi.disconnect(true);
  delay(1000);

  // Set Station mode
  WiFi.mode(WIFI_STA);
  delay(1000);

  // Using DHCP (Automatic IP) - Works with ANY WiFi network!
  Serial.println("      ✅ Using DHCP (Automatic IP assignment)");
  Serial.println("      IP will be assigned automatically by router");

  // Start connection
  WiFi.begin(ssid, password);

  // Wait for connection (30 seconds timeout)
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 60) {
    delay(500);
    Serial.print(".");
    attempts++;

    if (attempts % 10 == 0) {
      Serial.println("");
      Serial.println("      Still trying to connect...");
    }
  }

  Serial.println("");

  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("      ❌ Connection FAILED!");
    Serial.println("      Check:");
    Serial.println("      1. WiFi name correct?");
    Serial.println("      2. Password correct?");
    Serial.println("      3. WiFi router powered on?");
    return false;
  }

  Serial.println("      ✅ Connected!");
  return true;
}

// ========================================
// WEB SERVER SETUP
// ========================================
void setupWebServer() {
  server.on("/", HTTP_GET, handleRoot);
  server.on("/capture", HTTP_GET, handleCapture);
  server.on("/status", HTTP_GET, handleStatus);
  server.onNotFound(handleNotFound);
  server.begin();
  Serial.println("      Web server started on port 80");
}

// ========================================
// MAIN LOOP
// ========================================
void loop() {
  server.handleClient();

  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("⚠️ WiFi disconnected! Reconnecting...");
    connectToWiFi();
  }

  // Print status every 30 seconds
  static unsigned long lastPrint = 0;
  if (millis() - lastPrint > 30000) {
    Serial.println("Status: WiFi Connected | IP: " + WiFi.localIP().toString());
    lastPrint = millis();
  }
}

// ========================================
// WEB HANDLERS
// ========================================

void handleRoot() {
  String html = "<!DOCTYPE html><html><head>";
  html += "<meta name='viewport' content='width=device-width,initial-scale=1'>";
  html += "<meta charset='UTF-8'>";
  html += "<style>";
  html += "body{font-family:Arial;text-align:center;background:#0ea5e9;color:#fff;padding:20px;margin:0}";
  html += "h1{font-size:2.5em;margin:20px 0}";
  html += ".status{background:rgba(255,255,255,0.2);padding:20px;border-radius:10px;margin:20px auto;max-width:400px}";
  html += ".success{background:#10b981;padding:15px;border-radius:8px;margin:15px 0}";
  html += "a,button{display:inline-block;background:#fff;color:#0ea5e9;padding:15px 30px;";
  html += "text-decoration:none;border-radius:8px;margin:10px;font-weight:bold;border:none;font-size:1em;cursor:pointer}";
  html += "button:active{background:#e0f2fe}";
  html += ".info{font-size:0.9em;margin:10px 0}";
  html += ".ip{background:#fbbf24;color:#000;padding:10px;border-radius:5px;font-weight:bold;margin:10px 0}";
  html += "</style></head><body>";
  html += "<h1>🌊 OceanGuard</h1>";
  html += "<div class='success'><p style='font-size:1.3em;margin:10px'>✅ Connected!</p></div>";
  html += "<div class='status'>";
  html += "<p class='info'><strong>WiFi Network:</strong> " + String(ssid) + "</p>";
  html += "<p class='ip'>ESP32 IP: " + WiFi.localIP().toString() + "</p>";
  html += "<p class='info'><strong>Signal:</strong> " + String(WiFi.RSSI()) + " dBm</p>";

  // Check if camera is available
  camera_fb_t * test_fb = esp_camera_fb_get();
  if (test_fb != NULL) {
    esp_camera_fb_return(test_fb);
    html += "<p class='info'><strong>Camera:</strong> ✅ Ready</p>";
    html += "</div>";
    html += "<button onclick='capture()'>📸 Capture Photo</button>";
    html += "<script>";
    html += "function capture(){";
    html += "window.location.href='/capture';";
    html += "}";
    html += "</script>";
  } else {
    html += "<p class='info'><strong>Camera:</strong> ⚠️ Not Available</p>";
    html += "</div>";
  }

  html += "<br><a href='/status'>Status API</a>";
  html += "<p style='margin-top:30px;font-size:0.8em;opacity:0.8'>OceanGuard v1.0 (Station Mode)</p>";
  html += "</body></html>";

  server.send(200, "text/html", html);
  Serial.println("✅ Root page served to " + server.client().remoteIP().toString());
}

void handleCapture() {
  Serial.println("📸 Capture request from " + server.client().remoteIP().toString());

  // Turn on flash
  digitalWrite(FLASH_LED_PIN, HIGH);
  delay(100);

  // Capture photo
  camera_fb_t * fb = esp_camera_fb_get();

  // Turn off flash
  digitalWrite(FLASH_LED_PIN, LOW);

  if (!fb) {
    Serial.println("❌ Camera capture failed");
    server.send(500, "text/plain", "Camera capture failed");
    return;
  }

  Serial.printf("✅ Image captured: %d bytes\n", fb->len);

  // Send image
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Content-Disposition", "inline; filename=oceanguard.jpg");
  server.send_P(200, "image/jpeg", (const char *)fb->buf, fb->len);

  esp_camera_fb_return(fb);
  Serial.println("✅ Image sent successfully");
}

void handleStatus() {
  String json = "{";
  json += "\"status\":\"ok\",";
  json += "\"mode\":\"station\",";
  json += "\"ssid\":\"" + String(ssid) + "\",";
  json += "\"ip\":\"" + WiFi.localIP().toString() + "\",";
  json += "\"rssi\":" + String(WiFi.RSSI()) + ",";

  // Check camera
  camera_fb_t * fb = esp_camera_fb_get();
  if (fb != NULL) {
    esp_camera_fb_return(fb);
    json += "\"camera\":\"ready\",";
    json += "\"message\":\"All systems operational\"";
  } else {
    json += "\"camera\":\"not_available\",";
    json += "\"message\":\"WiFi working, camera unavailable\"";
  }

  json += "}";

  server.send(200, "application/json", json);
  Serial.println("✅ Status API served");
}

void handleNotFound() {
  server.send(404, "text/plain", "404: Not Found");
}

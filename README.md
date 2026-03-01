> **Note:** To access all shared projects, get information about environment setup, and view other guides, please visit [Explore-In-HMOS-Wearable Index](https://github.com/Explore-In-HMOS-Wearable/hmos-index).

# Goal Pulse

A Huawei Wearable smart watch application that delivers real-time football match data, league standings, and sports news via P2P connection with Android phone.

# Preview
<div>
  <img src='screenshots/output.png' width="24%"/>
  <img src='screenshots/output2.png' width="24%"/>
  <img src='screenshots/output3.png' width="24%"/>
  <img src='screenshots/output4.png' width="24%"/>
</div>

# Use Cases
Launch phone app and ensure internet connection

Launch watch app - splash screen appears for 3 seconds

Select desired section from main menu:

Standings - View league table

Fixtures - See match schedule and live scores

News - Read latest headlines

My Team - Access favorites

# Tech Stack

- **Languages**: JS
- **Frameworks**: HarmonyOS SDK "4.0.0(10)"
- **Tools**: DevEco Studio Vers 5.1.0.842
- **Libraries**: 
   Notification Kit,
   Connection Kit,
# Directory Structure
```
 football-live/
├── phone/
│   ├── src/main/java/com/example/footballlive/
│   │   ├── P2PManager.kt          # P2P connection handler
│   │   ├── data/                  # API models
│   │   └── service/               # Background sync service
│   └── AndroidManifest.xml
│
└── watch/
    ├── pages/
    │   ├── index/                 # Main menu with splash
    │   ├── fixtures/              # Match fixtures page
    │   ├── standings/             # League standings page
    │   ├── news/                  # Sports news page
    │   └── favorite/              # My team page
    ├── app.js                     # Application entry
    └── constants.js               # P2P configuration

```
# Constraints and Restrictions

## Supported Devices

- Huawei Sport (Lite) Watch GT 4/5/6
- Huawei Sport (Lite) GT4/5 Pro
- Huawei Sport (Lite) Fit 3/4
- Huawei Sport (Lite) D2
- Huawei Sport (Lite) Ultimate

## Configure P2P Constants
Edit constants/constants.js:
`export const PHONE_APP_PACKAGE_NAME = 'com.yourpackage.footballlive';
export const PHONE_APP_FINGERPRINT = 'your_app_fingerprint';`

## Data Flow
```
┌─────────────┐     API      ┌─────────────┐     P2P      ┌─────────────┐
│   Sports    │ ───────────→ │  Phone App  │ ───────────→ │  Watch App  │
│    API      │   (JSON)     │  (Parser)   │  (File/Msg)  │   (Display) │
└─────────────┘              └─────────────┘              └─────────────┘
```
## Notification System
The app uses Android WorkManager for scheduling background notifications with three different strategies:

Pre-Match Notifications (5 Minutes Before Kick-off)
   Scheduled when user selects a specific match to follow:

   `scheduleMatchNotification(workManager, fixtureId, matchTimestamp)`
### Logic:
   Calculates delay: matchTime - currentTime - 5 minutes

   One-time work request triggered exactly 5 minutes before match starts

   Unique work ID per match: "match_notification_$fixtureId"

   Existing policy: REPLACE (updates if rescheduled)

   Use Case: Reminds user to open the app before important matches begin. 
   
Minute-by-Minute Notifications (Live Matches)
`scheduleMinuteNotification(workManager)`

### Logic:

   One-time work with 1-minute initial delay

   Worker reschedules itself recursively for continuous updates

   Unique work ID: "match_notification_1511971"

   Existing policy: REPLACE

   Use Case: Sends live score updates during active matches.

   Note: Standard WorkManager minimum interval is 15 minutes. 
   For true 1-minute precision, the worker chains itself or AlarmManager could be used as alternative.

Wear Engine Sync (Periodic Connection Maintenance)
   `scheduleWearSync(workManager)`
   ### Logic:

   Periodic work every 15 minutes (WorkManager minimum)

   Requires network connectivity

   Unique work name: WearSyncWorker.WORK_NAME

   Existing policy: KEEP (preserves existing if running)

   Use Case: Maintains P2P connection between phone and watch, syncs cached data.
   
## Notification Data Flow

```
┌─────────────────┐     ┌────────────────────┐        ┌───────────────────┐
│  WorkScheduler  │────→│  WorkManager Queue │────→   │ NotificationWorker│
│  (Schedules)    │     │  (Manages Timing)  │        │  (Builds & Shows) │
└─────────────────┘     └────────────────────┘        └───────────────────┘
         │                                                   │
         │                                                   ↓
         │                                          ┌─────────────────┐
         └────────────────────────────────────────→ │  System Tray    │
                                                    │  (User Visible) │
                                                    └─────────────────┘
```
# License (MIT)

**Goal Pulse** is distributed under the terms of the MIT License. See thelicense for more information.
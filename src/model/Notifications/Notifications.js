import PushNotificationIOS from "@react-native-community/push-notification-ios";
import { BleManager } from "react-native-ble-plx";
import PushNotification from "react-native-push-notification";
import { TransactionId } from "../BLEUtils/BLEDevice";
import { BLELongBackgroundTask } from "../BLEUtils/BLELongBackgroundReading";

export class Notifications{

    
    #COLLECT_SIGNAL_NOTFICATION_CHANNEL = "Signal Collection";
    #COLLECT_SIGNAL_NOTFICATION_CHANNEL_ID = "Signal-Collection";

    constructor(){
         this.initNotification(); 
    }
    initNotification(){
        // Must be outside of any component LifeCycle (such as `componentDidMount`).
         PushNotification.configure({
    // (optional) Called when Token is generated (iOS and Android)
   
  
    // (required) Called when a remote is received or opened, or local notification is opened
    onNotification: function (notification) {
      console.log("NOTIFICATION:", notification);
  
      BLELongBackgroundTask.notificationForStoppingECGBackgroundCollection();
     
      PushNotification.removeAllDeliveredNotifications();
      // (required) Called when a remote is received or opened, or local notification is opened
      notification.finish(PushNotificationIOS.FetchResult.NoData);
    },
  
    // (optional) Called when Registered Action is pressed and invokeApp is false, if true onNotification will be called (Android)
    onAction: function (notification) {
      console.log("ACTION:", notification.action);
      console.log("NOTIFICATION:", notification);
  
      // process the action
    },
  
    // (optional) Called when the user fails to register for remote notifications. Typically occurs when APNS is having issues, or the device is a simulator. (iOS)
    onRegistrationError: function(err) {
      console.error(err.message, err);
    },
  
    // IOS ONLY (optional): default: all - Permissions to register.
    permissions: {
      alert: true,
      badge: true,
      sound: true,
    },
  
    // Should the initial notification be popped automatically
    // default: true
    popInitialNotification: true,
  
    /**
     * (optional) default: true
     * - Specified if permissions (ios) and token (android and ios) will requested or not,
     * - if not, you must call PushNotificationsHandler.requestPermissions() later
     * - if you are not using remote notification or do not have Firebase installed, use this:
     *     requestPermissions: Platform.OS === 'ios'
     */
    requestPermissions: false,
  });
    }

    triggerSignalMonitoringNotification(){
        PushNotification.createChannel(
            {
              channelId: this.#COLLECT_SIGNAL_NOTFICATION_CHANNEL_ID, // (required)
              channelName: this.#COLLECT_SIGNAL_NOTFICATION_CHANNEL, // (required)
              playSound: true, // (optional) default: true
              soundName: "default", // (optional) See `soundName` parameter of `localNotification` function
              importance: 4, // (optional) default: 4. Int value of the Android notification importance
              vibrate: true, // (optional) default: true. Creates the default vibration patten if true.
            },
            (created) =>{

            }
          );

          PushNotification.localNotification({
            /* Android Only Properties */
            channelId: this.#COLLECT_SIGNAL_NOTFICATION_CHANNEL_ID, // (required) channelId, if the channel doesn't exist, notification will not trigger
            largeIcon: "",
            vibrate: true, // (optional) default: true
            vibration: 300, // vibration length in milliseconds, ignored if vibrate=false, default: 1000
            priority: "high", // (optional) set notification priority, default: high
            visibility: "private", // (optional) set notification visibility, default: private
            ignoreInForeground: false, // (optional) if true, the notification will not be visible when the app is in the foreground (useful for parity with how iOS notifications appear). should be used in combine with `com.dieam.reactnativepushnotification.notification_foreground` setting
            onlyAlertOnce: true, // (optional) alert will open only once with sound and notify, default: false     
            actions: [], // (Android only) See the doc for notification actions to know more
            invokeApp: false, // (optional) This enable click on actions to bring back the application to foreground or stay in background, default: true,
            ongoing: false,
            /* iOS and Android properties */
            title: "Cardiology Monitoring", // (optional)
            message: "In progress", // (required)
            userInfo: {
            
            }, // (optional) default: {} (using null throws a JSON value '<null>' error)
            playSound: true, // (optional) default: true
            soundName: "default", // (optional) Sound to play when the notification is shown. Value of 'default' plays the default sound. It can be set to a custom sound such as 'android.resource://com.xyz/raw/my_sound'. It will look for the 'my_sound' audio file in 'res/raw' directory and play it. default: 'default' (default sound is played)
          });
    }
    static removeECGNotifications(){
      BLELongBackgroundTask.notificationForStoppingECGBackgroundCollection();
    }
}
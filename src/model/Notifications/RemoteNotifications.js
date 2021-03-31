import PushNotificationIOS from "@react-native-community/push-notification-ios";
import PushNotification from "react-native-push-notification";

export class RemoteNotifications{

    #USER_NOTFICATION_CHANNEL = "user notification";
    #USER_NOTFICATION_CHANNEL_ID = "user-notification";

    constructor(){
        this.initNotification();
    }

    initNotification(){
        // Must be outside of any component LifeCycle (such as `componentDidMount`).
         PushNotification.configure({
    // (optional) Called when Token is generated (iOS and Android)
   
  
    // (required) Called when a remote is received or opened, or local notification is opened
    onNotification: function (notification) {
      console.log("Remote NOTIFICATION:", notification);
  
     
      // (required) Called when a remote is received or opened, or local notification is opened
      notification.finish(PushNotificationIOS.FetchResult.NoData);
    },
  
    // (optional) Called when Registered Action is pressed and invokeApp is false, if true onNotification will be called (Android)
    onAction: function (notification) {
      console.log("ACTION:", notification.action);
      console.log("NOTIFICATION:", notification);
  
      // process the action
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

    triggerRemoteNotifications(response =
        {
            notification_id: "Q0bZI0filIr0m5oz",  //# unique id for the notification
            priority: "high",  //# high/medium/low priorities allow potential user customization of how they want to be notified for each level
            type: "health_concern",
            title: "You're dying!",  //# the title of the notification
            message: "Your heart is exploding, don't panic, but PANIC!",  //# the body of the notification
            attributes: {
               // ...  # Additional information to be handled programically in ways to be determined later. Mostly provided for flexibility
            },
            checked: false,  //# will be true if this notification has already been seen by a device of the user, potentially on another device, or from a previous install. This does not indicate the user has read the notification.
            ts: 1616703678.412657  //# float representing the time the notification was created (UTC epoch in seconds). Use in following calls of check notifications to avoid getting duplicates. The "checked" field will also help avoid re-alerting
        }){

            PushNotification.createChannel(
                {
                  channelId: this.#USER_NOTFICATION_CHANNEL_ID, // (required)
                  channelName: this.#USER_NOTFICATION_CHANNEL, // (required)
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
                channelId: this.#USER_NOTFICATION_CHANNEL_ID, // (required) channelId, if the channel doesn't exist, notification will not trigger
                largeIcon: "",
                vibrate: true, // (optional) default: true
                vibration: 300, // vibration length in milliseconds, ignored if vibrate=false, default: 1000
                priority: response.priority, // (optional) set notification priority, default: high
                visibility: "private", // (optional) set notification visibility, default: private
                ignoreInForeground: false, // (optional) if true, the notification will not be visible when the app is in the foreground (useful for parity with how iOS notifications appear). should be used in combine with `com.dieam.reactnativepushnotification.notification_foreground` setting
                onlyAlertOnce: true, // (optional) alert will open only once with sound and notify, default: false     
                actions: [], // (Android only) See the doc for notification actions to know more
                invokeApp: true, // (optional) This enable click on actions to bring back the application to foreground or stay in background, default: true,
                ongoing: false,
                /* iOS and Android properties */
                title: response.title, // (optional)
                message: response.message, // (required)
                userInfo: {
                
                }, // (optional) default: {} (using null throws a JSON value '<null>' error)
                playSound: true, // (optional) default: true
                soundName: "default", // (optional) Sound to play when the notification is shown. Value of 'default' plays the default sound. It can be set to a custom sound such as 'android.resource://com.xyz/raw/my_sound'. It will look for the 'my_sound' audio file in 'res/raw' directory and play it. default: 'default' (default sound is played)
              });
        }
}
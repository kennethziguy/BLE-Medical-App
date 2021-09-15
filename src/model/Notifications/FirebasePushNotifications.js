import messaging from '@react-native-firebase/messaging';
import reactotron from 'reactotron-react-native';
import { update_user_profile } from '../../apis/userprofile/Profile';
import { store } from '../../redux';
import { store_user_information } from '../../redux/actions/UserDataStorageActions/actions';
import { RemoteNotifications } from './RemoteNotifications';

export var FirebasePushNotificationSingleton = (function(){


    return{
        requestUserPermission: async ()=> {
            const authStatus = await messaging().requestPermission({
                alert:true,
                announcement:true,
                badge:true,
                carPlay:true,
                sound:true
            });
            const enabled =
              authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
              authStatus === messaging.AuthorizationStatus.PROVISIONAL;
          
            if (enabled) {
              try{
                const token =  await messaging().getToken()
                const userSavedToken = store.getState().userDataStorageObject.userProfile.notification_id
                const userProfile = store.getState().userDataStorageObject.userProfile
                const authToken = store.getState().authRespObject.token
                if(userSavedToken !== token){
                    userProfile.notification_id = token
                    store_user_information(userProfile)
                      //Update the user pofile in the database
                    userProfile.ass_id !== undefined ?delete userProfile.ass_id:userProfile;
                    userProfile.provider_noti_id !== undefined ?delete userProfile.provider_noti_id:userProfile;
                    update_user_profile(userProfile,authToken)
                }
                console.log("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!! userProfile",userProfile)
                messaging().onTokenRefresh(token => {
                 userProfile.notification_id = token
                 store_user_information(userProfile)
                   //Update the user pofile in the database
                   userProfile.ass_id !== undefined ?delete userProfile.ass_id:userProfile;
                   userProfile.provider_noti_id !== undefined ?delete userProfile.provider_noti_id:userProfile;
                 update_user_profile(userProfile,authToken)
 
               })

              }catch(err){
                  reactotron.logImportant("err",err)
              }
            }
          },
          listenForIncomingNotifications:()=>{
            messaging().onMessage(async remoteMessage => {
                const {body,title} = remoteMessage.notification
                const localNotification = new RemoteNotifications()
                localNotification.triggerFCMLocally({body:body,title:title})
                console.log('A new FCM message arrived!', JSON.stringify(remoteMessage));
              });

              messaging().setBackgroundMessageHandler(async remoteMessage => {
                console.log('Message handled in the background!', remoteMessage);
              });
              
          
          }
    }
})()
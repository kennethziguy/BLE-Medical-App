import messaging from '@react-native-firebase/messaging';
import reactotron from 'reactotron-react-native';
import { update_user_profile, update_user_profile_for_push_notification } from '../../apis/userprofile/Profile';
import { store } from '../../redux';
import { add_patient_recording_associationID, reinitialize_push_notification_data, remove_patient_recording_associationID, set_push_notification_data } from '../../redux/actions/firebasePushNotificationsActions/actions';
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
                sound:true,
                criticalAlert:true
            });
            const enabled =
              authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
              authStatus === messaging.AuthorizationStatus.PROVISIONAL;
          
            if (enabled) {
              try{
                const token =  await messaging().getToken()
                const notification_ids = store.getState().userDataStorageObject.userProfile.notification_ids;
                const remoteUserProfile = store.getState().userDataStorageObject.userProfile;
                const userProfile = store.getState().userDataStorageObject.userProfile;
                const authToken = store.getState().authRespObject.token



                if(!Array.isArray(notification_ids) ){
                 
                  FirebasePushNotificationSingleton.updateUserNotificationIDs([token],authToken,remoteUserProfile,userProfile).then(()=>{
                  }).catch()

                }

                if(Array.isArray(notification_ids) && !notification_ids.includes(token)){
                  notification_ids.push(token)
                  FirebasePushNotificationSingleton.updateUserNotificationIDs(notification_ids,authToken,remoteUserProfile,userProfile).then(()=>{
                  }).catch()
                }

               


                //Temporary and supposed to be removed later on
                if(userProfile.hasOwnProperty('notification_id') && userProfile.hasOwnProperty('notification_ids')){
                  remoteUserProfile.notification_id !== undefined ?delete userProfile.notification_id:userProfile;
                  const authToken = store.getState().authRespObject.token;
                  update_user_profile(userProfile,authToken).then(()=>{
                    return store_user_information(userProfile)

                  }).catch()

                }

                messaging().onTokenRefresh(token => {
                  if(!notification_ids.includes(token)){
                    notification_ids.push(token)
                    FirebasePushNotificationSingleton.updateUserNotificationIDs(notification_ids,authToken,remoteUserProfile,userProfile).then().catch()
                  }
 
               })

              }catch(err){
                  reactotron.logImportant("err",err)
              }
            }
          },
          listenForIncomingNotifications:()=>{
            messaging().onMessage(async remoteMessage => {
                try{
                  const {body,title} = remoteMessage.notification
                  if(body !== undefined && title !== undefined){
                    const localNotification = new RemoteNotifications()
                    localNotification.triggerFCMLocally({body:body,title:title})
                  }
                }catch(err){}

                FirebasePushNotificationSingleton.storeNotificationData(remoteMessage.data)

               
              });

              messaging().setBackgroundMessageHandler(async remoteMessage => {
                console.log("$$$$$$$$$$$$$$$$$$$ setBackgroundMessageHandler",remoteMessage)
                FirebasePushNotificationSingleton.storeNotificationData(remoteMessage.data)
              });
              
          
          },
          expireToken: async ()=>{
            try{
              const token =  await messaging().getToken()
              const notification_ids = store.getState().userDataStorageObject.userProfile.notification_ids;
              const remoteUserProfile = store.getState().userDataStorageObject.userProfile;
              const userProfile = store.getState().userDataStorageObject.userProfile;
              const authToken = store.getState().authRespObject.token

              if(notification_ids.includes(token)){
                notification_ids.splice(notification_ids.indexOf(token),1)
               return FirebasePushNotificationSingleton.updateUserNotificationIDs(notification_ids,authToken,remoteUserProfile,userProfile).then(()=>{
                 return messaging().deleteToken().then(()=>{
                   reinitialize_push_notification_data()
                 })
                }).catch((err)=>{})
              }
            }catch(err){

            } 
          },
          updateUserNotificationIDs:(notification_ids = [],authToken = "",remoteUserProfile = {},userProfile ={})=>{
        
            remoteUserProfile["notification_ids"] = notification_ids;

            remoteUserProfile.ass_id !== undefined ?delete userProfile.ass_id:userProfile;
         
            // alert("update_user_profile: " + authToken)
           return update_user_profile_for_push_notification(remoteUserProfile,authToken).then(()=>{
            // alert("notification_ids: " + JSON.stringify(notification_ids))

              userProfile["notification_ids"] = notification_ids;
          
             store_user_information(userProfile)
            }).catch((err)=>{
              alert("updating failed: " + JSON.stringify(err))
            })
        
          
        
        
          },
          storeNotificationData(remoteData){


            const {action,user_profile,title,body} = remoteData
            const currentUserProfile = JSON.parse(user_profile)
         

            if(action === "patient_disconnection"){
              const {ass_id,first_name,last_name} = currentUserProfile
             
              const localNotification = new RemoteNotifications()
              localNotification.triggerFCMLocallyDataOnly({body:`Patient ${first_name} ${last_name} stopped recording`,title:"No Recording Alert !!!"})
              if(ass_id !== undefined){
                remove_patient_recording_associationID(ass_id)
              }
            }
          
            if(action === "provider_disconnection"){
              reinitialize_push_notification_data()
          
            }
          
            if(action === "provider_watching"){
              set_push_notification_data(action,currentUserProfile)
            }
          
            if(action === "patient_recording"){
              const {ass_id} = currentUserProfile
              if(ass_id !== undefined){
                add_patient_recording_associationID(ass_id)
              }
            }
           
            //Model notifications
            if(action === "patient_received_model_alert" || action === "provider_received_model_alert"){
             
              const localNotification = new RemoteNotifications()
              localNotification.triggerFCMLocallyDataOnly({body:body,title:title})
             
            }
          }
    }
})()


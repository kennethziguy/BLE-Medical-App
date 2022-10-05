import messaging from '@react-native-firebase/messaging';
import { store } from '../../redux';
import { add_patient_recording_associationID, reinitialize_push_notification_data, remove_patient_recording_associationID, set_push_notification_data, update_notification_state } from '../../redux/actions/firebasePushNotificationsActions/actions';
import { RemoteNotifications } from './RemoteNotifications';
import * as NotificationAPI from '../../apis/notification/index'

 
export var FirebasePushNotificationSingleton = (function(){
  const localNotification = new RemoteNotifications()


  async function saveNotificationToken(authToken){
    try{
      await messaging().deleteToken()
      const notification_target_id =  await messaging().getToken()

      //update database notification
     const response =  await NotificationAPI.addNotificationTargetID(authToken,notification_target_id)
     console.log('****************** add not id add *****************',response)
     const notList =  await NotificationAPI.getNotificationIDList(authToken)
     console.log('****************** Notification list *****************',notList)


      //update the local cache
      update_notification_state(true)
  
    }catch(err){
        // reactotron.logImportant("err",err)
    }
  }

 
    return{
        requestNotificationPermission: async (authToken)=> {
            const authStatus = await messaging().requestPermission({
                alert:true,
                announcement:true,
                badge:true,
                carPlay:true,
                sound:true,
                criticalAlert:true,
                provisional:false
            });
            const enabled =
              authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
              authStatus === messaging.AuthorizationStatus.PROVISIONAL;
            if (enabled) {
              await saveNotificationToken(authToken)
            }
          },
          listenForBackgroundNotifications:()=>{

              messaging().setBackgroundMessageHandler(async remoteMessage => {
                FirebasePushNotificationSingleton.storeNotificationData(remoteMessage.data)
              })

          },
          listenForegroundNotifications:()=>{
           const tokenUnsubscribe =  messaging().onTokenRefresh(async token => {      
                 const authToken = store.getState().authRespObject.token
                 await NotificationAPI.addNotificationTargetID(authToken,token)
                 await NotificationAPI.getNotificationIDList(authToken)
               
            })
              const onMessageUnsubscribe =  messaging().onMessage(async remoteMessage => {
                FirebasePushNotificationSingleton.storeNotificationData(remoteMessage.data)
                  try{
                    const {body,title} = remoteMessage.notification
                    
                  if(typeof body ==='string' && typeof title === 'string'){
                    localNotification.triggerFCMLocally({body:body,title:title})
                  }
                  
                  }catch(err){}
              });

              const unsubscribeStore = store.subscribe(async ()=>{

                const emptyToken =  store.getState().authRespObject.token
                const authState = store.getState().authRespObject.auth_state

                //Unsubscribe the notification listener when the user logs
                if(typeof emptyToken === 'string' && emptyToken.length === 0 && authState === false){
                 tokenUnsubscribe()
                 onMessageUnsubscribe()
                 unsubscribeStore()
                 await messaging().deleteToken()
                 update_notification_state(false)

                }
               })

               return ()=>{
                onMessageUnsubscribe();
               }
              
          } ,
          logoutExpireToken: async ()=>{
            try{
              await messaging().deleteToken()
              update_notification_state(false)
            }catch(err){
                console.log("nnnnnnnnnnnnnnnnnnn expire token err",err)
            } 
          },
          storeNotificationData(remoteData){


            const {action,user_profile,title,body} = remoteData
            const currentUserProfile = JSON.parse(user_profile)
         

            if(action === "patient_disconnection"){
              const {ass_id,} = currentUserProfile
              if(ass_id !== undefined){
                remove_patient_recording_associationID(ass_id)
              }
              
            }
          
            if(action === "provider_disconnection"){
              
              reinitialize_push_notification_data();
          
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
           
          
          },
          async checkNotificationPermission(){

            const activeUserNotificationPermission = store.getState().firebasePushNotificationDataReducer.hasNotificationPermission
            const permissionBoolean = await messaging().hasPermission() 
            const osNotificationPermission =  permissionBoolean === messaging.AuthorizationStatus.AUTHORIZED || permissionBoolean === messaging.AuthorizationStatus.PROVISIONAL 
            const permissionActivated = activeUserNotificationPermission === true && osNotificationPermission === true
             if(!permissionActivated){
                  try{
                    await this.requestNotificationPermission()

                  }catch(err){}

             }
          }
    }
})()


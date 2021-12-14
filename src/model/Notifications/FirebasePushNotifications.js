import messaging from '@react-native-firebase/messaging';
import reactotron from 'reactotron-react-native';
import { get_user_profile, update_user_profile, update_user_profile_for_push_notification } from '../../apis/userprofile/Profile';
import { store } from '../../redux';
import { add_patient_recording_associationID, reinitialize_push_notification_data, remove_patient_recording_associationID, set_push_notification_data, update_device_token } from '../../redux/actions/firebasePushNotificationsActions/actions';
import { store_user_information } from '../../redux/actions/UserDataStorageActions/actions';
import { SocketHelperSingleton } from '../MedicalDataStreamer/SocketHelper';
import { RemoteNotifications } from './RemoteNotifications';


export var FirebasePushNotificationSingleton = (function(){
  const localNotification = new RemoteNotifications()


  async function updateUserNotificationIDs(notification_ids = [],authToken = "",remoteUserProfile = {},userProfile ={}){
        
    remoteUserProfile["notification_ids"] = notification_ids;

    //Delete the association ID from the userProfile object stored locally if it exists
    if(remoteUserProfile.hasOwnProperty('ass_id'))
        delete remoteUserProfile.ass_id
   

    try{
      console.log(`notification_ids after: ${notification_ids.length},remoteUserProfile: ${remoteUserProfile.notification_ids.length}`)
    }catch(er){}

    //Update the database with the new push notification token
    userProfile["notification_ids"] = notification_ids;

   
   await update_user_profile_for_push_notification(remoteUserProfile,authToken)
   store_user_information(userProfile)

  }

 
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
                let notification_ids = store.getState().userDataStorageObject.userProfile.notification_ids;
                const remoteUserProfile = store.getState().userDataStorageObject.userProfile;
                const userProfile = store.getState().userDataStorageObject.userProfile;
                const authToken = store.getState().authRespObject.token

                console.log(`notification_ids before: ${notification_ids.length}, includes: ${notification_ids.includes(token)}`)

                if(!Array.isArray(notification_ids) || (Array.isArray(notification_ids) && notification_ids.length === 0)){
                 
                  updateUserNotificationIDs([token],authToken,remoteUserProfile,userProfile).catch((err)=>{
                    // reactotron.logImportant('QQQQQQQQQQQQQQQQQQQQ______The notification_ids',JSON.stringify(err))

                  })
                }else if(Array.isArray(notification_ids) && !notification_ids.includes(token) && typeof token === 'string'){

                  //check if this token is not new 
                  notification_ids.push(token)

                  updateUserNotificationIDs(notification_ids,authToken,remoteUserProfile,userProfile).catch((err)=>{
                    // reactotron.logImportant('QQQQQQQQQQQQQQQQQQQQ______The updateUserNotificationIDs error',err)

                  })
                }


               
              //  reactotron.logImportant('QQQQQQQQQQQQQQQQQQQQ______The requestUserPermission',token)

               update_device_token(token)

              }catch(err){
                  // reactotron.logImportant("err",err)
              }
            }
          },
          listenForBackgroundNotifications:()=>{

              messaging().setBackgroundMessageHandler(async remoteMessage => {
                console.log("$$$$$$$$$$$$$$$$$$$ setBackgroundMessageHandler",remoteMessage)
                FirebasePushNotificationSingleton.storeNotificationData(remoteMessage.data)
              });

          },
          listenForegroundNotifications:()=>{
           const tokenUnsubscribe =  messaging().onTokenRefresh(async token => {
              const {notification_ids} = await get_user_profile(props.token)
              // reactotron.logImportant(`UUUUUUUUUUUUUUUU notification_ids_______ ${notification_ids}`)
               if(!notification_ids.includes(token)){
                 const authToken = store.getState().authRespObject.token
                //  reactotron.logImportant(`UUUUUUUUUUUUUUUU notification_ids_______ ${notification_ids},XXXXXXXXXXXXXXXXXXXXXXX______The onTokenRefresh: ${token},YYYYYYYYYYYYYYYY authToken:${authToken}`)

                 const remoteUserProfile = store.getState().userDataStorageObject.userProfile;
                 const userProfile = store.getState().userDataStorageObject.userProfile;
                 const previousToken = store.getState().firebasePushNotificationDataReducer.deviceToken;
                 notification_ids = notification_ids.filter((v)=>v !== previousToken)

                 notification_ids.push(token);
                 updateUserNotificationIDs(notification_ids,authToken,remoteUserProfile,userProfile).then().catch().finally(()=>update_device_token(token))

               }
            })
              const onMessageUnsubscribe =  messaging().onMessage(async remoteMessage => {
                FirebasePushNotificationSingleton.storeNotificationData(remoteMessage.data)

                  reactotron.logImportant('HHHHHHHHHHHHHHHHHHHHHHHH remoteMessage',remoteMessage)                  
                  try{
                    const {body,title} = remoteMessage.notification
                    
                  if(typeof body ==='string' && typeof title === 'string'){
                    localNotification.triggerFCMLocally({body:body,title:title})
                  }
                  
                  }catch(err){}
              });
              
              return [tokenUnsubscribe,onMessageUnsubscribe]
          } 
          ,
          signinExpireToken: async (session_token)=>{
            try{
              const token =  await messaging().getToken()
              let notification_ids = store.getState().userDataStorageObject.userProfile.notification_ids;

              const remoteUserProfile = store.getState().userDataStorageObject.userProfile;
              const userProfile = store.getState().userDataStorageObject.userProfile;
              const authToken = session_token 
              
              notification_ids = notification_ids.filter((v)=>v !== token)

              return messaging().deleteToken().then(()=>{
                return updateUserNotificationIDs(notification_ids,authToken,remoteUserProfile,userProfile)
              }).then(()=>{
                reinitialize_push_notification_data()
                update_device_token('')
              }).catch((err)=>{
                throw err
              }).finally(()=>{
                // reactotron.logImportant('The notification_ids',notification_ids)
              })
               
             
            }catch(err){
                console.log("nnnnnnnnnnnnnnnnnnn expire token err",err)
            } 
          },
          logoutExpireToken: async ()=>{
            try{

              const remoteUserProfile = store.getState().userDataStorageObject.userProfile;
              const userProfile = store.getState().userDataStorageObject.userProfile;
              const authToken =  store.getState().authRespObject.token;
              
              
              return updateUserNotificationIDs([],authToken,remoteUserProfile,userProfile).then(()=>{ 
                return messaging().deleteToken()
              }).then(()=>{
                reinitialize_push_notification_data()
                update_device_token('')
              }).catch((err)=>{
                throw err
              }).finally(()=>{
                // reactotron.logImportant('The notification_ids',notification_ids)
              })
               
             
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
           
          
          }
    }
})()


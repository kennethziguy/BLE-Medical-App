import {BASE_URL} from '../BaseUrls';
import * as ProfileAPI from "./ProfileEndpoint"
import {updateUserSettings} from "../../redux/actions/UserDataStorageActions/actions"
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import { RemoteNotifications } from '../../model/Notifications/RemoteNotifications';

 export function get_user_profile(session_token= ""){
    return fetch(BASE_URL + ProfileAPI.GET_USER_PROFILE_ENDPOINT, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'N1-Session-Token': session_token
      },
    }).then((response) => {
      
      return response.json()
    })
      .then((json) => {
        console.log("get_user_profile response",json)
          if(json){
            
            store_user_information(json.user_profile)
            return json.user_profile
          }else{
            return {};
          }
      
      })
      .catch((err) => {
        // Alert.alert('Login Failed', 'Some error occured, please retry');
        console.log(err);
        return {}
      });
}


export function update_user_profile(profile = {},session_token= ""){

    const resultEndpoint = {
        profile_metadata: profile,
        session_token: session_token
    }

    for(const key in profile){
      resultEndpoint.profile_metadata[`${key}`] = profile[`${key}`];
  } 

  console.log("update user profile endpoint",BASE_URL + ProfileAPI.UPDATE_USER_PROFILE_ENDPOINT)
    return fetch(BASE_URL + ProfileAPI.UPDATE_USER_PROFILE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'N1-Session-Token': session_token
      },
      body: JSON.stringify(resultEndpoint)   
    }).then((response) => {
    
      return response.json()
    }).then((json) => {
         console.log("<<<<<<<<<<<update_user_profile API response",json)
      if(json.response_status === 'ok'){
          alert("Profile update succeeded")
      }else{
        alert("Profile update failed")
      }
    }).catch((err) => {
        alert("Profile update failed")
        // Alert.alert('Login Failed', 'Some error occured, please retry');
        console.log(err);
      });
}

//User configuration
export function get_user_config(session_token= ""){
    return fetch(BASE_URL + ProfileAPI.GET_USER_CONFIG_ENDPOINT, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'N1-Session-Token': session_token
      },
    }).then((response) => {
      
      return response.json()
    })
      .then((json) => {
        console.log("get_user_config response",json)
          if(json.response_status === 'ok'){
            //update app config with redux
            const userSettingsEmpty = isObjectEmpty(json.app_config)
            if(configEmpty === false){
              updateUserSettings(json.app_config.user_settings)
              
            }else if(userSettingsEmpty === true){
                updateUserSettings([])
            }
            return isObjectEmpty(json.app_config) === false ? {appConfig: json.app_config} : {appConfig: {}}
          }else{
            return {appConfig: {}};
          }
      
      })
      .catch((err) => {
        // Alert.alert('Login Failed', 'Some error occured, please retry');
        console.log(err);
        return {appConfig: {}}
      });
}

function isObjectEmpty(object = {}){
  for(var key in object) {
    if (object.hasOwnProperty(key)) {
        return false;
    }
  }
  return true;
}
export function update_user_config(appConfig = {},session_token= ""){

    const resultEndpoint = {
        app_config: appConfig,
        session_token: session_token
    }
    return fetch(BASE_URL + ProfileAPI.UPDATE_USER_CONFIG_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'N1-Session-Token': session_token
      },
      body: JSON.stringify(resultEndpoint)   
    }).then((response) => {
    
      return response.json()
    }).then((json) => {
         console.log("update_user_profile API response",json)
      if(json.response_status === 'ok'){
          alert("Settings update succeeded")
      }else{
        alert("Settings update failed")
      }
    }).catch((err) => {
        alert("Settings update failed")
        // Alert.alert('Login Failed', 'Some error occured, please retry');
        console.log(err);
      });
}


//Notifications
export function get_user_notifications(session_token= ""){

    const resultEndpoint = {
        "only_unchecked": true,  //# This will limit the notifications to only those not already retrieved from this API in the past. Defaults to false if not provided.
        "only_unread": true,  //# This will limit the notifications to only those that have not been marked as "read". It is unclear if it will be necessary to have a method to mark a notification as "read" to the cloud. Defaults to false if not provided
        "max_notifications": 10,  //# Only return the supplied number of the most recent notifications matching the other specified options
        "session_token": session_token
      }
    return fetch(BASE_URL + ProfileAPI.GET_NOTIFICATION_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'N1-Session-Token': session_token
      },
      body: JSON.stringify(resultEndpoint)   
    }).then((response) => {
    
      return response.json()
    }).then((json) => {
         console.log("update_user_profile API response",json)
      if(json.response_status === 'ok' && json.notifications.length > 0 ){
      
          //trigger local notifications
          triggerNotifications(session_token,json.notifications)
      }else{
        // alert("Settings update failed")
      }
    }).catch((err) => {
        // alert("Settings update failed")
        // Alert.alert('Login Failed', 'Some error occured, please retry');
        console.log(err);
      });
}

export function mark_notification_read(session_token= "",notificationIDs = []){
    const request = {
      n_ids: notificationIDs
   }
    return fetch(BASE_URL + ProfileAPI.MARK_NOTIFICATION_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'N1-Session-Token': session_token
      },
      body:JSON.stringify(request)
    }).then((response) => {
      
      return response.json()
    })
      .then((json) => {
        console.log("get_user_profile response",json)
        return json;
      
      })
      .catch((err) => {
        // Alert.alert('Login Failed', 'Some error occured, please retry');
        console.log(err);
      });
}

function triggerNotifications(session_token= "",notificationsObjectList = []){
    console.log("notifications object",notificationsObjectList)
    const notificationIDs = [];
    notificationsObjectList.forEach((notificationObject)=>{
        notificationIDs.push(notificationObject.notification_id)
    })
    mark_notification_read(session_token,notificationIDs).then((notificationUpdate)=>{
        if(notificationUpdate.response_status === "ok"){
            // Display the notifications
            const remoteNotifications = new RemoteNotifications();
            const notificationInterval = setInterval(()=>{
              if(notificationsObjectList.length > 0){
                remoteNotifications.triggerRemoteNotifications(notificationsObjectList.shift())
              }else{
                clearInterval(notificationInterval)
              }
            },1000)
           
        }
    }).catch((err)=>{
        console.log("Notification errors",err)
    })
    


}
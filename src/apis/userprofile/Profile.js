import {BASE_URL} from '../BaseUrls';
import * as ProfileAPI from "./ProfileEndpoint"
import {store_profile_picture, updateUserSettings} from "../../redux/actions/UserDataStorageActions/actions"
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import { RemoteNotifications } from '../../model/Notifications/RemoteNotifications';
import base64js from 'base64-js'
import { update_auth_state } from '../../redux/actions/AuthActions/authActions';
import RNFetchBlob from 'rn-fetch-blob';

 export function get_user_profile(session_token= ""){
    if(session_token.length > 0){
      return get_user_notifications(session_token).then(()=>{
        return fetch(BASE_URL + ProfileAPI.GET_USER_PROFILE_ENDPOINT, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'N1-Session-Token': session_token,
            'Cache-Control': 'no-cache'
          },
        }).then((response) => {
          
          return response.json()
        })
          .then((json) => {

              if(json){
                const {ass_id} = json
                const {notification_ids} = json
                const data = json.user_profile;
                data["ass_id"] = ass_id;
                data["provider_noti_id"] = notification_ids;
                store_user_information(data)
                return json.user_profile
              }else{
                return {};
              }
          
          })
          .catch((err) => {
            // console.log.console.log('Login Failed', 'Some error occured, please retry');
            console.log(err);
            return {}
          });
      })
    }
}


export function get_user_profile_assID(session_token= ""){
  if(session_token.length > 0){
    return get_user_notifications(session_token).then(()=>{
      return fetch(BASE_URL + ProfileAPI.GET_USER_PROFILE_ENDPOINT, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'N1-Session-Token': session_token,
          'Cache-Control': 'no-cache'
        },
      }).then((response) => {
        
        return response.json()
      })
        .then((json) => {

            if(json){
              const {ass_id} = json
            
              return ass_id
            }else{
              return {};
            }
        
        })
        .catch((err) => {
          // console.log.console.log('Login Failed', 'Some error occured, please retry');
          console.log(err);
          return {}
        });
    })
  }
}


export function update_user_profile(profile = {},session_token= ""){
  if(session_token.length > 0){
    return  get_user_notifications(session_token).then(()=>{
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
              console.log("Profile update succeeded")
          }else{
            console.log("Profile update failed")
          }
        }).catch((err) => {
            console.log("Profile update failed")
            // console.log.console.log('Login Failed', 'Some error occured, please retry');
            console.log(err);
          });
        })
  }
}

export function update_user_profile_for_push_notification(profile = {},session_token= ""){
  if(session_token.length > 0){
    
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
              console.log("Profile update succeeded")
          }else{
            console.log("Profile update failed")
          }
        }).catch((err) => {
            console.log("Profile update failed")
            // console.log.console.log('Login Failed', 'Some error occured, please retry');
            console.log(err);
          });
        
  }
}

//User configuration
export function get_user_config(session_token= ""){
    if(session_token.length > 0){
      return get_user_notifications(session_token).then(()=>{
        return  fetch(BASE_URL + ProfileAPI.GET_USER_CONFIG_ENDPOINT, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'N1-Session-Token': session_token,
            'Cache-Control': 'no-cache'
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
            // console.log.console.log('Login Failed', 'Some error occured, please retry');
            console.log(err);
            return {appConfig: {}}
          });
      })
    }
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

  if(session_token.length > 0 ){
    return get_user_notifications(session_token).then(()=>{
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
       console.log("Settings update succeeded")
   }else{
     console.log("Settings update failed")
   }
 }).catch((err) => {
     console.log("Settings update failed")
     // console.log.console.log('Login Failed', 'Some error occured, please retry');
     console.log(err);
   });
  })
  }
}


//Notifications
export function get_user_notifications(session_token = ""){
    if(session_token.length > 0){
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
      if(json.response_status === 'ok' && json.notifications.length > 0 ){
              
          triggerNotifications(session_token,json.notifications)
      }
    }).catch((err) => {
      console.log("get_user_notifications failed ????????????????  auth_state false")
      update_auth_state(false,"")
        console.log(err);
      });
    }
}

export function mark_notification_read(session_token= "",notificationIDs = []){
  if(session_token.length > 0 ){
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
        // console.log.console.log('Login Failed', 'Some error occured, please retry');
        console.log(err);
      });
  }
}

function triggerNotifications(session_token= "",notificationsObjectList = []){
   if(session_token.length > 0 && notificationsObjectList.length > 0){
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
                setTimeout(()=>remoteNotifications.triggerRemoteNotifications(notificationsObjectList.shift()),2000)
              }else{
                clearInterval(notificationInterval)
              }
            },1000)
           
        }
    }).catch((err)=>{
        console.log("Notification errors",err)
    })
    
   }


}

//User profile image
export function upload_profile_img(session_token= "",base64Image = ""){
 if(base64Image.length > 0 && session_token.length > 0 ){

     get_user_notifications(session_token).then(()=>{
      const rawBytes = base64js.toByteArray(base64Image);
  
      return fetch(BASE_URL + ProfileAPI.UPLOAD_PROFILE_PICTURE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'N1-Session-Token': session_token
        },
        body:rawBytes,
      }).then((response) => {
        console.log('ééééééééééééééééééééééééupload responseéééééééééééééééééééé',response)
        return response.arrayBuffer()
      })
        .then((json) => {
          console.log("upload_profile_img response",json)
          return json;
        
        })
        .catch((err) => {
          // console.log.console.log('Login Failed', 'Some error occured, please retry');
          console.log(JSON.stringify(err));
        });
    })
 }
}

export function get_profile_img(session_token= ""){

 if(session_token.length > 0 ){
   
  return get_user_notifications(session_token).then(()=>{
   RNFetchBlob.fetch("GET",BASE_URL + ProfileAPI.DOWNLOAD_PROFILE_PICTURE_ENDPOINT,{
    'N1-Session-Token': session_token,
    'Cache-Control': 'no-cache'
   }).then((res)=>{
    console.log("get_profile_img status ",res.info().status)
    if(res.info().status === 200){
      const result = res.base64();
      store_profile_picture(result)
      return result;
    }else{
      console.log("get_profile_img result ",res)
      store_profile_picture("")
      return "";
    }
    
   })

   })
  
 }
}
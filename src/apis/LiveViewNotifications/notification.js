import reactotron from 'reactotron-react-native';
import * as BASEURLS from '../BaseUrls';
import * as LiveViewEndpoints from "./notificationEndpoint"


 export async function patient_is_recording(userprofile){
  
    await fetch(BASEURLS.LIVE_VIEW_NOTIFICATION_API + LiveViewEndpoints.CENTRE_NOTIFY_PROVIDER_PATIENT_IS_RECORDING,{
        method:'POST',
        body:JSON.stringify(userprofile),
        headers:{
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        }
    }).catch((err)=>{
        reactotron.logImportant('Live Notification err',JSON.stringify(err))
    })
}

export async function patient_stopped_liveview(userprofile){
  
    await fetch(BASEURLS.LIVE_VIEW_NOTIFICATION_API + LiveViewEndpoints.CENTRE_NOTIFY_PROVIDER_OF_PATIENT_DISCONNECTION,{
        method:'POST',
        body:JSON.stringify(userprofile),
        headers:{
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        }
    }).catch((err)=>{
        reactotron.logImportant('Live Notification err',JSON.stringify(err))
    })
}

export async function provider_is_watching(userprofile){
  
    await fetch(BASEURLS.LIVE_VIEW_NOTIFICATION_API + LiveViewEndpoints.CENTRE_NOTIFY_PATIENT_PROVIDER_IS_WATCHING,{
        method:'POST',
        body:JSON.stringify(userprofile),
        headers:{
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        }
    }).catch((err)=>{
        reactotron.logImportant('Live Notification err',JSON.stringify(err))
    })
}

export async function provider_stopped_montoring(userprofile){
  
    await fetch(BASEURLS.LIVE_VIEW_NOTIFICATION_API + LiveViewEndpoints.CENTRE_NOTIFY_PATIENT_OF_PROVIDER_DISCONNECTION,{
        method:'POST',
        body:JSON.stringify(userprofile),
        headers:{
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        }
    }).catch((err)=>{
        reactotron.logImportant('Live Notification err',JSON.stringify(err))
    })
}

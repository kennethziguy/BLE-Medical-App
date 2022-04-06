import {BASE_URL} from '../BaseUrls';
import * as ENDPOINTS from './endpoints'

export async function addNotificationTargetID(session_token,notification_target_id){
    
    if(typeof session_token === 'string' && typeof notification_target_id === 'string'){
       try{
        const response = await fetch(BASE_URL + ENDPOINTS.ADD_NOTIFICATION_TARGET_ID,{
            method:'POST',
            headers:{
                'Content-Type': 'application/json',
                'N1-Session-Token': session_token,
                'Cache-Control': 'no-cache'
              },
              body:JSON.stringify({
                  notification_target_id:notification_target_id
              })
        })
        return await response.json()
       }catch(err){
            return false
      }
    }
}

export async function getNotificationIDList(session_token){
    
    if(typeof session_token === 'string' ){
        try{
            const response =  await fetch(BASE_URL + ENDPOINTS.GET_NOTIFICATION_TARGET_ID_LIST,{
                method:'GET',
                headers:{
                    'Content-Type': 'application/json',
                    'N1-Session-Token': session_token,
                    'Cache-Control': 'no-cache'
                  },
                 
            })
            return await response.json()
        }catch(err){
            return false
        }
        
    }
}
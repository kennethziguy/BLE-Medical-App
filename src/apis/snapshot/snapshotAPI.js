import { BASE_URL } from '../BaseUrls';
import { get_user_notifications } from '../userprofile/Profile';
import * as SnapshotEndpoints from './snapshotEndpoints';
import base64js from 'base64-js'
export function uploadSnapshotData(session_token = "",data= []){

  
  
    if(session_token.length > 0 && data.length > 0){
      const dataToBytes = base64js.toByteArray(data.toString())
     return get_user_notifications(session_token).then(()=>{
       const resultEndpoint = {
        data: data,
        session_token:session_token
     }
    //  console.log("resultEndpoint",resultEndpoint)
     return fetch(BASE_URL + SnapshotEndpoints.ADD_SNAPSHOT, {
       method: 'POST',
       headers: {
         'Content-Type': 'application/json',
         'N1-Session-Token': session_token
       },
       body: dataToBytes  
     }).then((response) => {
      
       return response.json()
     }).then((json) => {
          // console.log("Centre Provider API:get_patient_biometrics response",json)
        console.log("Snapshot UUUUUUUUUUUUUUUUU",json)
     }).catch((err) => {
         // console.log.console.log('Login Failed', 'Some error occured, please retry');
         console.log(err);
       });
     })
    }
   }

   export function getSnapshotData(session_token = ""){

  
    if(session_token.length > 0 ){
     return get_user_notifications(session_token).then(()=>{
       const resultEndpoint = {
        session_token:session_token
     }
    //  console.log("resultEndpoint",resultEndpoint)
     return fetch(BASE_URL + SnapshotEndpoints.GET_SNAPSHOT, {
       method: 'GET',
       headers: {
         'Content-Type': 'application/json',
         'N1-Session-Token': session_token
       },
       body: JSON.stringify(resultEndpoint)   
     }).then((response) => {
      
       return response.json()
     }).then((json) => {
          // console.log("Centre Provider API:get_patient_biometrics response",json)
        console.log("Snapshot UUUUUUUUUUUUUUUUU",json)
     }).catch((err) => {
         // console.log.console.log('Login Failed', 'Some error occured, please retry');
         console.log(err); 
       });
     })
    }
   }
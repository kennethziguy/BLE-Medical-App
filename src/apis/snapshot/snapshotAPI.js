import { BASE_URL } from '../BaseUrls';
import { get_user_notifications } from '../userprofile/Profile';
import * as SnapshotEndpoints  from './snapshotEndpoints';

export function uploadSnapshotData(session_token = "",data= [],ingest_time){

  
  
    if(session_token.length > 0 && data.length > 0){

     return get_user_notifications(session_token).then(()=>{
       const resultEndpoint = {
        data: data,
        ingest_time:ingest_time
     }
     return fetch(BASE_URL + SnapshotEndpoints.ADD_SNAPSHOT, {
       method: 'POST',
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
 
   export function getSnapshotIDs(session_token = ""){

    console.log("BASE_URL + SnapshotEndpoints.GET_SNAPSHOT",BASE_URL + SnapshotEndpoints.GET_SNAP_IDS)
     if(session_token.length > 0 ){
      return get_user_notifications(session_token).then(()=>{
        const resultEndpoint = {
         session_token:session_token
      }
     //  console.log("resultEndpoint",resultEndpoint)
      return fetch(BASE_URL + SnapshotEndpoints.GET_SNAP_IDS, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'N1-Session-Token': session_token,
          'Cache-Control': 'no-cache'
        },
      }).then((response) => {
       
        return response.json()
      }).then((json) => {
           // console.log("Centre Provider API:get_patient_biometrics response",json)
         console.log("Get Snapshot IDS OOOOOOOOOOOOOOOOO",json)
         const {snap_metadata} = json
         
         return snap_metadata
      }).catch((err) => {
          // console.log.console.log('Login Failed', 'Some error occured, please retry');
          console.log(err); 
        });
      })
     }
    }
   export function getSnapshotData(session_token = "",snap_id = ""){

   console.log("BASE_URL + SnapshotEndpoints.GET_SNAPSHOT",BASE_URL + SnapshotEndpoints.GET_SNAPSHOT)
    if(session_token.length > 0 ){
     return get_user_notifications(session_token).then(()=>{
       const resultEndpoint = {
        session_token:session_token,
        snap_id:snap_id
     }
    //  console.log("resultEndpoint",resultEndpoint)
     return fetch(BASE_URL + SnapshotEndpoints.GET_SNAPSHOT, {
       method: 'POST',
       headers: {
         'Content-Type': 'application/json',
         'N1-Session-Token': session_token,
         'Cache-Control': 'no-cache',
       },
       body:JSON.stringify(resultEndpoint)
     }).then((response) => {
      
       return response.json()
     }).then((json) => {
          // console.log("Centre Provider API:get_patient_biometrics response",json)
        const {snapshot} = json
        return snapshot
     }).catch((err) => {
         // console.log.console.log('Login Failed', 'Some error occured, please retry');
         console.log(err); 
       });
     })
    }
   }
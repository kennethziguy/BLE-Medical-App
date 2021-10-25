import { DRIVE_API_BASE_URL } from "../BaseUrls";
import * as DriveSnapShotEndpoints from './snapshotDriveEndpoint'

export function uploadSnapshotDataToDrive(data= [],folder_name,username,usersTime,snapshotWindow){

  
    
     
       const resultEndpoint = {
        ecg_signal:data,
        folder_name:folder_name,
        username:username,
        usersTime:usersTime,
        snapshotWindow:snapshotWindow
     }
    //  console.log("resultEndpoint",resultEndpoint)
     return fetch(DRIVE_API_BASE_URL + DriveSnapShotEndpoints.SNAPSHOT_TO_DRIVE, {
       method: 'POST',
       headers: {
         'Content-Type': 'application/json',
       },
       body: JSON.stringify(resultEndpoint)   
     }).then((response) => {
      
       return response.json()
     }).then((json) => {
          // console.log("Centre Provider API:get_patient_biometrics response",json)
        console.log("Snapshot Drive 66666666666666666",json)
     }).catch((err) => {
         // console.log.console.log('Login Failed', 'Some error occured, please retry');
         console.log("API Error Response",err);
       });
    
    
   }
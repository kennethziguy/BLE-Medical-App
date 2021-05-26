import { get_user_notifications } from '../apis/userprofile/Profile';
import * as Endpoints from './remoteDatabaseEndpoints';
import {NativeModules,Platform} from 'react-native'
import Pako from 'pako';

export default class RemoteDatabase{


    static save_batch(token = "",batch = {}){

      
      if(Platform.OS === "android"){
        const {NativeApiModule} = NativeModules;
          const endpoint = Endpoints.BASE_URL + Endpoints.BATCH_ENDPOINT;
          return get_user_notifications(token).then(()=>{
            return NativeApiModule.ingestMedicalData(endpoint,token,JSON.stringify(batch)).then((result)=>{
              console.log("Native api call response",result)
            }).catch((err)=>console.log("########################################### ingest failed",err))
          })
        
      }else if(Platform.OS === "ios"){
        return get_user_notifications(token).then(()=>{
          let ajax=new XMLHttpRequest();
          
           ajax.open("POST",Endpoints.BASE_URL + Endpoints.BATCH_ENDPOINT,true)
           ajax.setRequestHeader('Content-Encoding','gzip');
           ajax.setRequestHeader('Accept-Encoding','gzip')
           ajax.setRequestHeader('Content-Type','application/json');
           ajax.setRequestHeader("N1-Session-Token",token)
           ajax.setRequestHeader("Cache-Control","no-cache")
           ajax.onreadystatechange = function () {
             if(ajax.readyState === XMLHttpRequest.DONE) {
               var status = ajax.status;
               if (status === 0 || (status >= 200 && status < 400)) {
                 // The request has been completed successfully
                 console.log("batch upload response",ajax.responseText);
                 console.log("batch upload status",ajax.status);
               } else {
                 console.log("batch upload failure",ajax.responseText);
               }
             }
           };
           
           return ajax.send(Pako.gzip(JSON.stringify(batch)))
           }).catch((err)=>{
             console.log("notification error for injest",err)
           })
      }

  
   

    }
  }

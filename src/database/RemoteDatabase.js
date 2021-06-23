import { get_user_notifications } from '../apis/userprofile/Profile';
import * as Endpoints from './remoteDatabaseEndpoints';
import {NativeModules,Platform} from 'react-native'
import Pako from 'pako';
import Reactotron from 'reactotron-react-native';
import { AppState,AppRegistry } from 'react-native';
import BackgroundFetch from "react-native-background-fetch";
import NetInfo from "@react-native-community/netinfo";
import { isCollectingDeviceData } from '../redux/actions/DeviceActions/actions';


const {NativeApiModule} = NativeModules;
const endpoint = Endpoints.BASE_URL + Endpoints.BATCH_ENDPOINT;


  
    export function save_batch(token = "",batch = {}){ 
      if(Platform.OS === "android"){
        uploadDataFromAndroid(token,batch)
        
      }else if(Platform.OS === "ios"){
        uploadDataFromIOS(token,batch)
      }
      isCollectingDeviceData(true)
    }

function uploadDataFromAndroid(token = "",batch = {}){
  
    return get_user_notifications(token).then(()=>{
      return NativeApiModule.ingestMedicalData(endpoint,token,JSON.stringify(batch)).then((result)=>{
        console.log("Native api call response",result)
        Reactotron.logImportant("Native api call response" + JSON.stringify(result))
      }).catch((err)=>console.log("########################################### ingest failed",err))
    })
}




  function uploadDataFromIOS(token = "",batch = {}){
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

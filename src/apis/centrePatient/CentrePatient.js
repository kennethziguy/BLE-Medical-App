import * as CentreEndpoints from './CentrePatientEndpoint'
import {BASE_URL} from '../BaseUrls'
import RNFetchBlob from 'rn-fetch-blob'
import { set_selected_provider, set_selected_provider_img } from '../../redux/actions/UserDataStorageActions/actions';
import { get_user_notifications } from '../userprofile/Profile';

export function generate_sequence_id(session_token= ""){
 
 if(session_token.length > 0){
  const resultEndpoint = {
    session_token: session_token
}
return fetch(BASE_URL + CentreEndpoints.GENERATE_SEQUENCE_ID_ENDPOINT, {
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
  if(json.response === 'ok'){
    return json.sequence_id;
  }else{
   
    return null;
  }
}).catch((err) => {
    // console.log.console.log('Login Failed', 'Some error occured, please retry');
    console.log(err);
    return null;
  });
 }
 
}

export function search_for_providers_aos(session_token= "",country_id = "",zip_code = ""){
 
  if(session_token.length > 0){
   const requestBody = {
     session_token: session_token,
     country_id:country_id,
     zip_code:zip_code
 }
 return fetch(BASE_URL + CentreEndpoints.SEARCH_PROVIDERS_FROM_AREA_OF_SERVICE, {
   method: 'POST',
   headers: {
     'Content-Type': 'application/json',
     'N1-Session-Token': session_token
   },
   body: JSON.stringify(requestBody)   
 }).then((response) => {
 
   return response.json()
 }).then((json) => {
      console.log("search_for_providers_aos API response",json)
   if(json.response_status === 'ok'){
     return json.providers;
   }else{
    
     return null;
   }
 }).catch((err) => {
     // console.log.console.log('Login Failed', 'Some error occured, please retry');
     console.log(err);
     return null;
   });
  }
  
 }
 
 export function download_profile_img_from_aos(session_token= "",country_id = "",aos_id = ""){
 
  if(session_token.length > 0){
    const requestBody = {
      country_id:country_id,
      aos_id:aos_id
    }
   return RNFetchBlob.fetch("POST",BASE_URL + CentreEndpoints.DOWNLOAD_IMAGE_FROM_AREA_OF_SERVICE_SEARCH,{
      'N1-Session-Token': session_token,
      'Cache-Control': 'no-cache',
      'Content-Type': 'application/json',
     },JSON.stringify(requestBody)).then((res)=>{
      // console.log("download_profile_img_from_aos status ",res.info().status)
      if(res.info().status === 200){
        const result = res.base64();
        return result;
      }else{
        // console.log("download_profile_img_from_aos error ",res)
        return "";
      }
      
     })

  }
  
 }
 export function update_selected_provider(session_token= "",country_id = "",zip_code = "",aos_id = ""){
  
  if(session_token.length ){

 
 
  console.log("update_selected_provider!!!!!!!!!!!!!!!!!!!!!!!!!!!!! session_token",session_token)
  console.log("update_selected_provider!!!!!!!!!!!!!!!!!!!!!!!!!!!!! country_id",country_id)
  console.log("update_selected_provider!!!!!!!!!!!!!!!!!!!!!!!!!!!!! zip_code",zip_code)
  console.log("update_selected_provider!!!!!!!!!!!!!!!!!!!!!!!!!!!!! aos_id",aos_id)
 
  return  get_user_notifications(session_token).then(()=>{
        return search_for_providers_aos(session_token,country_id,zip_code)
      }).then((providers)=>{
        if(providers !== null){
          return download_profile_img_from_aos(session_token,country_id,aos_id).then((img)=>{
            let found = providers.find(element => element.aos_id === aos_id);
            if(found !== null || found !== undefined){
              set_selected_provider(found)
              set_selected_provider_img(img)
            }
          })
        }
      })
      }
}
 
 
export function request_provider_service(session_token= "",country_id = "",aos_id = ""){
  
  if(session_token.length ){
 
    return  get_user_notifications(session_token).then(()=>{
      return fetch(BASE_URL + CentreEndpoints.REQUEST_SERVICE_FROM_PROVIDER, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'N1-Session-Token': session_token
        },
        body: JSON.stringify({
          session_token:session_token,
          country_id:country_id,
          aos_id:aos_id
        })   
      }).then((response) => {
      
        return response.json()
      }).then((json) => {
           console.log("request_provider_service API response",json)
        if(json.response_status === 'ok'){
          return true;
        }else{
         
          return false;
        }
      }).catch((err) => {
          // console.log.console.log('Login Failed', 'Some error occured, please retry');
          console.log(err);
          return false;
        });
       
    })
  }
}
 
 

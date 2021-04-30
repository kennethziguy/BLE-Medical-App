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

export function get_patient_provider_profile(session_token= ""){
  
  if(session_token.length ){
 
    return  get_user_notifications(session_token).then(()=>{
      return fetch(BASE_URL + CentreEndpoints.GET_PATIENT_PROVIDER_INFORMATION, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'N1-Session-Token': session_token,
          'Cache-Control': 'no-cache'
        }
      }).then((response) => {
      
        return response.json()
      }).then((json) => {
           console.log("get_patient_provider_profile API response",json)
        if(json.response_status === 'ok'){
          return json.provider_profile;
        }else{
         
          return {};
        }
      }).catch((err) => {
          // console.log.console.log('Login Failed', 'Some error occured, please retry');
          console.log(err);
          return {};
        });
       
    })
  }
}
 
export function download_patient_provider_profile_img(session_token= ""){
 
  if(session_token.length > 0){
    const requestBody = {
      session_token :session_token 
    }
   return RNFetchBlob.fetch("GET",BASE_URL + CentreEndpoints.GET_PATIENT_PROVIDER_PROVIDER_IMG,{
      'N1-Session-Token': session_token,
      'Cache-Control': 'no-cache',
      'Content-Type': 'application/json',
     },JSON.stringify(requestBody)).then((res)=>{
      if(res.info().status === 200){
        const result = res.base64();
        return result;
      }else{
        return "";
      }
      
     })

  }
  
 }

 
//Biometrics
export function get_user_biometrics(session_token = ""){

  
  if(session_token.length > 0 ){
   return get_user_notifications(session_token).then(()=>{
     const resultEndpoint = {
      session_token:session_token
   }
   console.log("resultEndpoint",resultEndpoint)
   return fetch(BASE_URL + CentreEndpoints.LIST_USER_BIOMETRIC_SEQ, {
     method: 'POST',
     headers: {
       'Content-Type': 'application/json',
       'N1-Session-Token': session_token
     },
     body: JSON.stringify(resultEndpoint)   
   }).then((response) => {
    
     return response.json()
   }).then((json) => {
        console.log("Centre Provider API:get_user_biometrics response",json)
     if(json.response_status === 'ok'){
         return Object.values(json.bios);
     }else{
       return [];
     }
   }).catch((err) => {
       // console.log.console.log('Login Failed', 'Some error occured, please retry');
       console.log(err);
       return [];
     });
   })
  }
 }
export function list_user_biometrics_parts(session_token = "",sequenceId = ""){

  if(session_token.length > 0 && sequenceId.length > 0){
   return get_user_notifications(session_token).then(()=>{
     const resultEndpoint = {
      session_token: session_token,
      seq_id:sequenceId,
   }
   
   return fetch(BASE_URL + CentreEndpoints.LIST_USER_BIOMETRIC_PARTS, {
     method: 'POST',
     headers: {
       'Content-Type': 'application/json',
       'N1-Session-Token': session_token
     },
     body: JSON.stringify(resultEndpoint)   
   }).then((response) => {
    
     return response.json()
   }).then((json) => {
        console.log("Centre Provider API:list_user_biometrics_parts response",json)
     if(json.response_status === 'ok'){
         return Object.values(json.bio_parts);
     }else{
       return [];
     }
   }).catch((err) => {
       // console.log.console.log('Login Failed', 'Some error occured, please retry');
       console.log(err);
       return [];
     });
   })
  }
 }

 export function download_biometrics_part(session_token = "",sequence_Id = "",sequence_part_id = ""){
  console.log("download_biometrics_part, sequence_part_id",sequence_part_id)
  if(session_token.length > 0 && sequence_Id.length > 0 && sequence_part_id.length > 0){
   return get_user_notifications(session_token).then(()=>{
     const resultEndpoint = {
      session_token: session_token,
      seq_id:sequence_Id,
      seq_part_id:sequence_part_id,
   }
 
   
   return fetch(BASE_URL + CentreEndpoints.DOWNLOAD_PATIENT_BIOMETRIC_PART, {
     method: 'POST',
     headers: {
       'Content-Type': 'application/json',
       'N1-Session-Token': session_token
     },
     body: JSON.stringify(resultEndpoint)   
   }).then((response) => {
    
     return response.json()
   }).then((json) => {
        console.log("Centre Provider API:download_biometrics_part response",json)
  
    return json.raw_bio_part;
   }).catch((err) => {
       // console.log.console.log('Login Failed', 'Some error occured, please retry');
       console.log(err);
       return [];
     });
   })
  }
 }

import * as CentreEndpoints from './CentreProviderEndpoints'
import {BASE_URL} from '../BaseUrls'
import { get_user_notifications } from '../userprofile/Profile';
import RNFetchBlob from 'rn-fetch-blob';

export function list_patients_for_provider(session_token= ""){

 if(session_token.length > 0){
  return get_user_notifications(session_token).then(()=>{
    const resultEndpoint = {
      session_token: session_token
  }
  return fetch(BASE_URL + CentreEndpoints.GET_PROVIDER_PATIENT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'N1-Session-Token': session_token
    },
    body: JSON.stringify(resultEndpoint)   
  }).then((response) => {
  
    return response.json()
  }).then((json) => {
       console.log("Centre Provider API:get_patients_for_provider response",json)
    if(json.response_status === 'ok'){
      
        return json.patients;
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

export function get_patient_biometrics(session_token = "",association_id= ""){

  
  if(session_token.length > 0 && association_id.length > 0){
   return get_user_notifications(session_token).then(()=>{
     const resultEndpoint = {
      ass_id: association_id,
      session_token:session_token
   }
   console.log("resultEndpoint",resultEndpoint)
   return fetch(BASE_URL + CentreEndpoints.LIST_USER_BIOMETRICS, {
     method: 'POST',
     headers: {
       'Content-Type': 'application/json',
       'N1-Session-Token': session_token
     },
     body: JSON.stringify(resultEndpoint)   
   }).then((response) => {
    
     return response.json()
   }).then((json) => {
        console.log("Centre Provider API:get_patient_biometrics response",json)
     if(json.response_status === 'ok'){
         return json.bios;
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

 export function get_patient_img_from_assId(session_token= "",association_id= ""){

  if(association_id.length > 0 && association_id.length > 0 ){
    
   return get_user_notifications(session_token).then(()=>{
    const resultEndpoint = {
      ass_id: association_id,
      session_token: session_token

   }
    return RNFetchBlob.fetch("POST",BASE_URL +  CentreEndpoints.GET_PROVIDER_PATIENT_ASSOCIATED_IMG,{
      'Content-Type': 'application/json',
     'Cache-Control': 'no-cache',
     'N1-Session-Token': session_token
    },JSON.stringify(resultEndpoint)).then((res)=>{
     console.log("get_profile_img status ",res.info().status)
     if(res.info().status === 200){
       const result = res.base64();
        // console.log("Image result",result)
       return result;
     }else{
       console.log("get_profile_img result ",res)
       return "";
     }
     
    })
 
    })
   
  }
 }

 export function add_area_of_service(session_token = "",countrId = "",zipCode= ""){

  console.log("zipCode",zipCode)
  if(countrId.length > 0 && zipCode.length > 0 && session_token.length > 0){
   return get_user_notifications(session_token).then(()=>{
     const resultEndpoint = {
      country_id: countrId,
      zip_code:zipCode
   }
   console.log("resultEndpoint",resultEndpoint)
   
   return fetch(BASE_URL + CentreEndpoints.ADD_AREA_OF_SERVICE, {
     method: 'POST',
     headers: {
       'Content-Type': 'application/json',
       'N1-Session-Token': session_token
     },
     body: JSON.stringify(resultEndpoint)   
   }).then((response) => {
    
     return response.json()
   }).then((json) => {
        console.log("Centre Provider API:add_area_of_service response",json)
     if(json.response_status === 'ok'){
         return json.bios;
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

 export function list_user_biometrics_parts(session_token = "",sequenceId = "",association_id= ""){

  if(session_token.length > 0 && sequenceId.length > 0 && association_id.length > 0){
   return get_user_notifications(session_token).then(()=>{
     const resultEndpoint = {
      session_token: session_token,
      seq_id:sequenceId,
      ass_id:association_id
   }
   console.log("resultEndpoint",resultEndpoint)
   
   return fetch(BASE_URL + CentreEndpoints.LIST_USER_BIOMETRICS_PARTS, {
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
         return json.bio_parts;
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

 export function download_biometrics_part(session_token = "",sequence_Id = "",sequence_part_id = "",association_id= ""){
  console.log("download_biometrics_part, sequence_part_id",sequence_part_id)
  if(session_token.length > 0 && sequence_Id.length > 0 && association_id.length > 0 && sequence_part_id.length > 0){
   return get_user_notifications(session_token).then(()=>{
     const resultEndpoint = {
      session_token: session_token,
      seq_id:sequence_Id,
      seq_part_id:sequence_part_id,
      ass_id:association_id
   }
 
   
   return fetch(BASE_URL + CentreEndpoints.DOWNLOAD_BIOMETRIC_PART, {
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
    //  if(json.response_status === 'ok'){
    //      return json.bio_parts;
    //  }else{
    //    return [];
    //  }
    return json.raw_bio_part;
   }).catch((err) => {
       // console.log.console.log('Login Failed', 'Some error occured, please retry');
       console.log(err);
       return [];
     });
   })
  }
 }

 
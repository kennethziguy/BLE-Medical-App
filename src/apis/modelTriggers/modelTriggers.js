import { BASE_URL } from '../BaseUrls';
import * as MODEL_TRIGGERS_ENDPOINTS from './modelTriggersEndpoints';

export  const patientRequestModelTriggers = async (ass_id)=>{

}

export const providerRequestModeltriggers = async (ass_id,session_token)=>{
    const URL = BASE_URL + MODEL_TRIGGERS_ENDPOINTS.GET_TRIGGERS_ENDPOINT;
   try{
    const response = await fetch(URL,{ 
      
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        assoc_id:ass_id
      })  
        })
          console.log('Status',response.status)

          const json = await response.json()
          console.log('json',json)
          return json
   }catch(err){
       return []
   }
}

export const updateModeltriggers = async (data,ass_id,doc_id,session_token)=>{
  const URL = BASE_URL + MODEL_TRIGGERS_ENDPOINTS.UPDATE_TRIGGERS_ENDPOINT;
 try{
  const response = await fetch(URL,{ 
    
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      data:data,
      assoc_id:ass_id,
      doc_id:doc_id
    })  
      })
        console.log('Status',response.status)

        const json = await response.json()

        return json
 }catch(err){
     return null
 }
}
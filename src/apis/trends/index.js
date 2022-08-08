import { BASE_URL } from "../BaseUrls"
import { TRENDS_ENDPOINT } from "./trendsEndpoint"

export const getTrends = async (authToken,assID )=>{

      try{
        const url = BASE_URL + TRENDS_ENDPOINT

        const response =  await fetch(url,{
            method:'POST',
            headers: {
             'Content-Type': 'application/json',
             'N1-Session-Token': authToken
           },
            body:JSON.stringify({
             assoc_id:assID,
             session_token:authToken
            })
        })

        const result = await response.text()

       return  JSON.parse(result)
       
      }catch(err){
          return null
      }

       
    
}
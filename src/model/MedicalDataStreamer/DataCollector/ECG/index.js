import { ECGLiveView } from "../..";
import { store } from "../../../../redux";
import { ObserverList } from "../../../Utils/ObserverList";

export const  FormatModelData = (function (){
    var instance;

    function init(){
       var firstBatch
       var secondBatch
       var elapsed_time_seconds
       var observersList = []
       
        //Attach observers
        observersList.push(ECGLiveView.getInstance())
        
     
        
        
       function _updateECGBatchList(ecg5secondsBatch){
            if(firstBatch === null  || firstBatch === undefined){
                const {data,startTime,endTime}  = ecg5secondsBatch;
    
                firstBatch = {
                    data:[...data],
                    startTime:startTime,
                    endTime:endTime
                };
    
            }else {
                const {data,startTime,endTime}  = ecg5secondsBatch;
    
                secondBatch = {
                    data:[...data],
                    startTime:startTime,
                    endTime:endTime
                };
             
    
    
            }
           
            elapsed_time_seconds += 5;
    
            try{
            if(JSON.stringify(firstBatch.data) !== JSON.stringify(secondBatch.data)){

                    const firstBatchArray = firstBatch.data 
                    const secondBatchArray = secondBatch.data;
                    for(let i = 0; i < observersList.length;i++){
                        observersList[i].updateAIModel({
                            data: firstBatchArray.concat(secondBatchArray),
                            sample_rate: parseInt(store.getState().userDataStorageObject.deviceInformation.sample_rate),
                            user_profile: store.getState().userDataStorageObject.userProfile
                        })
                    }
                  
                    firstBatch = secondBatch;
                    secondBatch = null;
                }
            }catch(err){}
    
        }
    
       
    
       

        return{
            update(data){
                _updateECGBatchList(data)
            },
            reset(){
                firstBatch = null;
                secondBatch = null;
                elapsed_time_seconds = 0;
                if(observersList instanceof ObserverList){
                    for(let i = 0; i < observersList.length;i++){
                        observersList[i].reset()
                    }
                    observersList.length = 0
                }
            },
            
            
            
        }
    }
    
   return{
       getInstance:()=>{
           if(!instance){
               instance = init()
           }
           return instance
       }
   }
})()
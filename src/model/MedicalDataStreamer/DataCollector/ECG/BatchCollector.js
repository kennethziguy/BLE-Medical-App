import { BatchCollectorObserverSubjectSingleton } from "./BatchCollectorObserver";

export const ECGBatchCollector = (function(){

    let rawDataForModel = []
    const TIMER_LENGTH = 5000;

    //5 seconds constants
    const TIMER_OFF = 0;
    const TIMER_BEGUN = 1;
    const TIMER_ENDED = 2;

    let timerState = TIMER_OFF;
    let timer = null;

    let batchStartTime = null;


    function resetTheCounter(raw_ecg){
        rawDataForModel.push(...raw_ecg)  
        //Notifcation every observer that the 5 seconds batch is ready for comsumption
        BatchCollectorObserverSubjectSingleton.notify({
            data:rawDataForModel,
            startTime:batchStartTime,
            endTime:Date.now()
        })  
       rawDataForModel.length = 0;

       timer = setTimeout(()=>timerState = TIMER_ENDED,TIMER_LENGTH)
       batchStartTime = Date.now(); //reset the timer for the new batch
       timerState = TIMER_BEGUN;
    }

    return{
        stream_ecg_to_model_api: (raw_ecg)=>{

            if(timerState === TIMER_OFF){
                timerState = TIMER_BEGUN;
                timer =  setTimeout(()=>timerState = TIMER_ENDED,TIMER_LENGTH);
                batchStartTime = Date.now();
            }

            if(timerState === TIMER_ENDED){
               resetTheCounter(raw_ecg)
            }else{
                if(timerState === TIMER_ENDED){
                   resetTheCounter(raw_ecg)
                }else{
                    rawDataForModel.push(...raw_ecg)

                }

            }

        },
        stopECGDataStreamingToAIModel:()=>{
            if(timer){
                clearTimeout(timer);
                timer = null;
            }

            timerState = TIMER_OFF;
            rawDataForModel.length = 0;

        }
    }
})()
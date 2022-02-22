import { BatchCollectorObserverSubjectSingleton } from "./BatchCollectorObserver";
/**
 * This class collects 5 seconds interval of ecg data off the ECG leads sensors
 * 
 * It is hence an observer to the ECG sensors data
 */
export const ECGFiveSecondsBatchCollector = (function(){
    var instance;
    
    function init(){
        const TIMER_LENGTH = 5000;
    
        //5 seconds constants
        const TIMER_OFF = 0;
        const TIMER_BEGUN = 1;
        const TIMER_ENDED = 2;
    
        let timerState = TIMER_OFF;
        let timer = null;
        let rawDataForModel = []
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
            update: (raw_ecg)=>{
    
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
            reset:()=>{
                if(timer){
                    clearTimeout(timer);
                    timer = null;
                }
    
                timerState = TIMER_OFF;
                rawDataForModel.length = 0;
                batchStartTime = null;   
                
            }
        }
    }

    return {
        getInstance:()=>{
            if(!instance){
                instance = init()
            }
            return instance
        }
    }
})()
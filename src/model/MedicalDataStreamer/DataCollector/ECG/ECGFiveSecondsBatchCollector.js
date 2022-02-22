import { FormatModelData } from ".";
import { ObserverList } from "../../../Utils/ObserverList";
/**
 * This class collects 5 seconds interval of ecg data off the ECG leads sensors
 * 
 * It is hence an observer to the ECG sensors data
 * 
 * It also servers a subject to observers interested in it output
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

        let observers = []

        function attachObservers(){
            if(observers.length === 0){
                observers.push(FormatModelData.getInstance())

            }
        }
    
    
        function notifyObservers(data,startTime){
           
        }
        function resetTheCounter(raw_ecg){
            rawDataForModel.push(...raw_ecg)  
            //Notifcation every observer that the 5 seconds batch is ready for comsumption
            for(let i = 0;i < observers.length;i++){
                observers[i].update({
                    data:rawDataForModel,
                    startTime:batchStartTime,
                    endTime:Date.now()
                })
            }
           rawDataForModel.length = 0;
    
           timer = setTimeout(()=>timerState = TIMER_ENDED,TIMER_LENGTH)
           batchStartTime = Date.now(); //reset the timer for the new batch
           timerState = TIMER_BEGUN;
        }
    
        return{
            update: (raw_ecg)=>{
                attachObservers()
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

                for(let i = 0; i < observers.length;i++){
                    observers[i].reset()
                }
                observers.length = 0;


            },
            addObserver(context){
                observers.add(context)
            },
            removeObserver(context){
                observers.removeAt(observers.indexOf(context,0))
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
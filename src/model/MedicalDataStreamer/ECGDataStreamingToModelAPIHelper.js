import reactotron from "reactotron-react-native";
import { streamDataToCLoudModel } from "../SignalComputation/BLESignalProcessingBridge"

export const ECGDataStreamingToModelAPIHelper = (function(){

    let rawDataForModel = []

    //5 seconds constants

    const TIMER_OFF = 0;
    const TIMER_BEGUN = 1;
    const TIMER_ENDED = 2;

    let timerState = TIMER_OFF;
    let timer = null;


 

    return{
        stream_ecg_to_model_api: (raw_ecg)=>{

            if(timerState === TIMER_OFF){
                timerState = TIMER_BEGUN;
                timer =  setTimeout(()=>timerState = TIMER_ENDED,5000);

            }

            if(timerState === TIMER_ENDED){
                rawDataForModel.push(...raw_ecg)        
                reactotron.log("rawDataForModel.length",rawDataForModel.length)
                streamDataToCLoudModel(rawDataForModel)
                rawDataForModel.length = 0;

                timer = setTimeout(()=>timerState = TIMER_ENDED,5000)
                timerState = TIMER_BEGUN;
            }else{
                if(timerState === TIMER_ENDED){
                    rawDataForModel.push(...raw_ecg)
                    reactotron.log("rawDataForModel.length",rawDataForModel.length)   
                    streamDataToCLoudModel(rawDataForModel)
                    rawDataForModel.length = 0;
    
                    timer = setTimeout(()=>timerState = TIMER_ENDED,5000)
                    timerState = TIMER_BEGUN;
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
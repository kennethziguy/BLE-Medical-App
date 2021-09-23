import { ma } from "moving-averages";
import { streamDataToCLoudModel } from "../SignalComputation/BLESignalProcessingBridge"

export const ECGDataStreamingToModelAPIHelper = (function(){

    let rawDataForModel = []
    let TOTAL_DATA_POINT = 1665;



    return{
        stream_ecg_to_model_api: (raw_ecg)=>{

            if(rawDataForModel.length >= TOTAL_DATA_POINT){
                const smoothed_data = ma(rawDataForModel,10)

                streamDataToCLoudModel(smoothed_data)
                rawDataForModel.length = 0;
                rawDataForModel.push(...raw_ecg)

        
            }else{
                rawDataForModel.push(...raw_ecg)
            }

        }
    }
})()
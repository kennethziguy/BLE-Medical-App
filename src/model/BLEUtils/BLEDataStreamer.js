//This collector is used to collect raw data directly from the device events
import { store } from "../../redux";
import { ECGDataStreamingToModelAPIHelper } from "../MedicalDataStreamer/ECGDataStreamingToModelAPIHelper";
import { ShareDataCollector } from "../ShareData/ShareDataCollector";
import { CartoonyWindowDiscreteWavelet } from "../SignalComputation/WindowProcessing/CartoonyWindowDiscreteWavelet";
import { WindowDiscreteWavelet } from "../SignalComputation/WindowProcessing/WindowDiscreteWavelet";
import { WindowDiscreteWaveletNoiseRemoval } from "../SignalComputation/WindowProcessing/WindowDiscreteWaveletNoiseRemoval";
import { WindowECGHealthMetrics } from "../SignalComputation/WindowProcessing/HealthMetrics";
import { BLELongBackgroundTask } from "./BLELongBackgroundReading";

export const BLEDataStreamer = (function(){
    let raw_ecg_signal = [];
    let raw_imu = [];

    var pushEventify = function(arr, callback) {
        arr.push = function(e) {
            Array.prototype.push.call(arr, e);
            callback(arr);

        };

     

    };


    //Add the push eventify to the variables

    //Listen for raw ecg signal
    pushEventify(raw_ecg_signal,(arr)=>{
            
            let ECGSignalBridge = store.getState().signalCompuationReducer.ECGSignalComputationBridge;
            ECGSignalBridge.streamFiveSecondsOfECGSignal(arr[0]);
            ECGSignalBridge.streamOneSecondsOfECGSignalForCartoony(arr[0])
    
    
            BLELongBackgroundTask.streamECGDataToCloud({
                raw_ecg:ECGSignalBridge.getStreamedECGSignal(),
               cartoony_ecg:CartoonyWindowDiscreteWavelet.getWindowCartoony(),
               Heart_Rate:WindowECGHealthMetrics.get_health_metrics().heart_rate,
               Heart_Rate_Variability:WindowECGHealthMetrics.get_health_metrics().heart_rate_variability,
               window_wavelet:WindowDiscreteWaveletNoiseRemoval.getWindowDiscreteWaveletResult()
           })
    
           ECGDataStreamingToModelAPIHelper.stream_ecg_to_model_api(arr[0])
    
           ShareDataCollector.collect_10_seconds_of_raw(arr[0])

           WindowDiscreteWaveletNoiseRemoval.buffer_raw_ecg_for_window_discrete_wavelet(arr[0])
           CartoonyWindowDiscreteWavelet.buffer_raw_ecg_for_cartoony_window_discrete_wavelet(arr[0])
           raw_ecg_signal.length = 0
    })


    return {
        collectRawECG: (raw = [])=>{
            raw_ecg_signal.push(raw);

        }
    }
})()
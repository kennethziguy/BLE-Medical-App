import { ma } from "moving-averages";
import { DiscreteWaveletForECGNoiseRemoval } from "../DiscreteWaveletForECGNoiseRemoval";
import { apply_FIR_bandpass_filter, apply_FIR_highpass_filter, apply_FIR_lowpass_filter } from "../FIRFilter/bandpassCoeffs";
import { derivativeOperator, ECGUtils, findQRSComplexes, highPass, lowPass, movingWindow, squaringFunction } from "../utils";
import { WindowDiscreteWavelet } from "./WindowDiscreteWavelet";
import {mean} from 'mathjs'
import { ObserverList } from "../../Utils/ObserverList";

/**
 * This class is an observer to the ECG Leads sensors
 * 
 * It is responsible for extracting physiological data off from the raw ecg data
 */
export const WindowECGHealthMetrics = (function(){
    var instance;
    
    function init(){
        const observerList = new ObserverList()

        const RAW_ECG_BUFFER_LENGTH = 660;
        let raw_ecg_buffer = new Array(RAW_ECG_BUFFER_LENGTH);
    
    
    
    
        //Heart Rate
        var heart_rate = -1;
        var heart_rate_variability = -1
    
    
        function updateECGHealthMetrics(QRSBuffer = []){
            if(QRSBuffer.length >= 2){
               const RRIntervals = [];
               QRSBuffer.forEach((current,i)=>{
                   let next = QRSBuffer[i + 1];
                   if(!isNaN(next) && next !== undefined)RRIntervals.push(Math.abs(next - current))
               })
               heart_rate = ECGUtils.calculateHR(mean(RRIntervals))
               heart_rate_variability = ECGUtils.calculateHRV(QRSBuffer)
            }else{
                heart_rate = -1;
                heart_rate_variability = -1;
            }
    
        }
function  get_health_metrics(){
    return {
        heart_rate:heart_rate,
        heart_rate_variability:heart_rate_variability
    }
}
        function notifyHealthMetricsObservers(){
            for(let i = 0;i <observerList.count();i++){
                        observerList.get(i).WindowECGHealthMetricsUpdate(get_health_metrics())
                        
                    }
            
        }
    
        return{
            update: (raw_ecg)=>{
    
    
                if(raw_ecg_buffer.length >= RAW_ECG_BUFFER_LENGTH){
    
                    const filteredADCNoise = raw_ecg_buffer.filter((v)=>v<4000)
                    if(filteredADCNoise.length > 0){
                         //Process the signal using window discrete wavelet
                        // const filteredSignal = highPass(lowPass(apply_FIR_lowpass_filter(filteredADCNoise)) ) 
                        const filteredSignal = apply_FIR_highpass_filter(filteredADCNoise)
    
                        // const filteredSignal = DiscreteWaveletForECGNoiseRemoval.discreteNoiseCancellation(raw_ecg_buffer.filter((v)=>v<4000))
                        const preprocessedSignal = movingWindow(squaringFunction(derivativeOperator(lowPass(filteredSignal))),33);
    
                        const detectedQRS = findQRSComplexes(preprocessedSignal);
                        updateECGHealthMetrics(detectedQRS)
                    }else{
                        updateECGHealthMetrics([])
    
                    }
                   
                   
    
                    // empty the 
                    raw_ecg_buffer.length = 0;
                    raw_ecg_buffer.push(...raw_ecg)
    
            
                }else{
                    raw_ecg_buffer.push(...raw_ecg)
                }
                notifyHealthMetricsObservers()
    
            },
           
            reset:()=>{
                heart_rate = -1;
                heart_rate_variability = -1;
                raw_ecg_buffer.length = 0;
                raw_ecg_buffer = new Array(RAW_ECG_BUFFER_LENGTH);
                observerList.empty()
            },
            addObserver:(context)=>{
                observerList.add(context)
            },
            removeObserver:(context)=>{
                observerList.removeAt(observerList.indexOf(context,0))
            } ,
            get_health_metrics:()=>{
                return get_health_metrics()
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
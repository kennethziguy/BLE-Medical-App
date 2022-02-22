import { ma } from "moving-averages";
import { WindowDiscreteWavelet } from "./WindowDiscreteWavelet";

/**
 * This class is an observer to the ecg sensors and intends to use discete wavelet with a 
 * window size of 198 data point
 * to filter the signal after enough data has been collected
 * 
 * 
 */
export const WindowDiscreteWaveletNoiseRemoval = (function(){

    var instance;

    function init(){
        const RAW_ECG_BUFFER_LENGTH = 198;
        const WAVELET_BUFFERED_ECG_LENGTH = 1782;

        let raw_ecg_buffer = new Array(RAW_ECG_BUFFER_LENGTH);
        const wavelet_buffered_ecg = new Array(WAVELET_BUFFERED_ECG_LENGTH);
    
        return{
            update: (raw_ecg)=>{
    
    
                if(raw_ecg_buffer.length >= RAW_ECG_BUFFER_LENGTH){
    
                    //Process the signal using window discrete wavelet
                    const filtered = ma(WindowDiscreteWavelet.discreteNoiseCancellation(raw_ecg_buffer),10)
                    wavelet_buffered_ecg.push(...filtered.filter((v)=>v !== undefined));
    
                    if(wavelet_buffered_ecg.length >= WAVELET_BUFFERED_ECG_LENGTH){
                        wavelet_buffered_ecg.splice(0,RAW_ECG_BUFFER_LENGTH);
                    }
    
    
                    // empty the 
                    raw_ecg_buffer.length = 0;
                    raw_ecg_buffer.push(...raw_ecg)
    
            
                }else{
                    raw_ecg_buffer.push(...raw_ecg)
                }
    
            },
            getProcessedValues:()=>{
                return wavelet_buffered_ecg.filter((v,i)=>{
                    return typeof v ==='number'
                })
            },
            reset:()=>{
                raw_ecg_buffer.length = 0;
                wavelet_buffered_ecg.length = 0;
            }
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
import { ma } from "moving-averages";
import { WindowDiscreteWavelet } from "./WindowDiscreteWavelet";

export const WindowDiscreteWaveletNoiseRemoval = (function(){

    const RAW_ECG_BUFFER_LENGTH = 198;
    let raw_ecg_buffer = new Array(RAW_ECG_BUFFER_LENGTH);


    const WAVELET_BUFFERED_ECG_LENGTH = 1782;

    const wavelet_buffered_ecg = new Array(WAVELET_BUFFERED_ECG_LENGTH);

    return{
        buffer_raw_ecg_for_window_discrete_wavelet: (raw_ecg)=>{


            if(raw_ecg_buffer.length >= RAW_ECG_BUFFER_LENGTH){

                //Process the signal using window discrete wavelet
                const filtered = ma(WindowDiscreteWavelet.discreteNoiseCancellation(raw_ecg_buffer),10)
                wavelet_buffered_ecg.push(...filtered.filter((v)=>v !== undefined));

                if(wavelet_buffered_ecg.length >= WAVELET_BUFFERED_ECG_LENGTH){
                    wavelet_buffered_ecg.splice(0,RAW_ECG_BUFFER_LENGTH);
                }

                console.log("wavelet_buffered_ecg",wavelet_buffered_ecg.length)

                // empty the 
                raw_ecg_buffer.length = 0;
                raw_ecg_buffer.push(...raw_ecg)

        
            }else{
                raw_ecg_buffer.push(...raw_ecg)
            }

        },
        getWindowDiscreteWaveletResult:()=>{
            return wavelet_buffered_ecg
        }
    }
})()
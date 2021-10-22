import { WindowDiscreteWavelet } from "./WindowDiscreteWavelet";
import {ECGUtils} from '../utils'
import { CARTOONY_DATA } from "./cartoonyOriginal";

export const CartoonyWindowDiscreteWavelet= (function(){

    const RAW_ECG_BUFFER_LENGTH = 297;
    let raw_ecg_buffer = new Array(RAW_ECG_BUFFER_LENGTH);



    const cartoony_wavelet_buffered_ecg = [];

    //timer
    // 0 = timer has not yet began
    // 1 = timer has started
    // 2 = timer has ended
    const TIMER_OFF = 0;
    const TIMER_BEGUN = 1;
    const TIMER_ENDED = 2;

    let timer = TIMER_OFF;

    return{
        buffer_raw_ecg_for_cartoony_window_discrete_wavelet: (raw_ecg)=>{

            if(timer === TIMER_OFF){
                setTimeout(()=>timer = TIMER_ENDED,5000)
                timer = TIMER_BEGUN;
            }

            if(raw_ecg_buffer.length >= RAW_ECG_BUFFER_LENGTH){
                
                const temp = ECGUtils.detectQRS(WindowDiscreteWavelet.discreteNoiseCancellation(raw_ecg_buffer));
                const diff = Math.abs(temp.length - CARTOONY_DATA.length);
                const dataSpace = new Array( parseInt((diff * 2).toFixed())).fill(1801.6666666666667);
                const resultant = [];


                if(temp.includes(1)){
                    const num_qrs = temp.filter((v)=>v === 1).length
                    
                    if(num_qrs === 2){
                        resultant.push(...dataSpace);
                        resultant.push(...CARTOONY_DATA);
                        resultant.push(...CARTOONY_DATA);
            


                    }else if(num_qrs === 1){

                        resultant.push(...dataSpace);
                        resultant.push(...CARTOONY_DATA);

                        
                        
                    }
                    // Add the resultant qrs result found to the buffer for visualization
                    if(timer === TIMER_ENDED){
                        cartoony_wavelet_buffered_ecg.splice(0,resultant.length)
                        cartoony_wavelet_buffered_ecg.push(...resultant);
                    }else{
                        cartoony_wavelet_buffered_ecg.push(...resultant); 
                    }
                }else{
                    resultant.push(...dataSpace);
                    resultant.push(...CARTOONY_DATA);
                    const noQRSList = new Array(resultant.length).fill(1801.6666666666667);
                    if(timer === TIMER_ENDED){
                        cartoony_wavelet_buffered_ecg.splice(0,noQRSList.length)
                        cartoony_wavelet_buffered_ecg.push(...noQRSList)
                    }else{
                        cartoony_wavelet_buffered_ecg.push(...noQRSList)
                    }
                    
                }

        

                resultant.length = 0
                raw_ecg_buffer.length = 0;
                raw_ecg_buffer.push(...raw_ecg)

        
            }else{
                raw_ecg_buffer.push(...raw_ecg)
            }

        },
        getWindowCartoony:()=>{
            return cartoony_wavelet_buffered_ecg
        },
        resetWindowCartoomyWavelet:()=>{
            cartoony_wavelet_buffered_ecg.length = 0;
            raw_ecg_buffer.length = 0;
            timer = TIMER_OFF;
        }
    }
})()
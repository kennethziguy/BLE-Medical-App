import { WindowDiscreteWavelet } from "./WindowDiscreteWavelet";
import {ECGUtils} from '../utils'
import { CARTOONY_DATA } from "./cartoonyOriginal";

/**
 * This class is an observer to the ecg data 
 * It is responsible for transforming the raw data to a cartoony version of the ecg
 * using window discrete wavelet 
 */
export const CartoonyWindowDiscreteWavelet= (function(){

    var instance;

    function init(){
        const RAW_ECG_BUFFER_LENGTH = 297;
    let raw_ecg_buffer = new Array(RAW_ECG_BUFFER_LENGTH);



    const cartoony_wavelet_buffered_ecg = [];
    const cartoony = []

    //timer
    // 0 = timer has not yet began
    // 1 = timer has started
    // 2 = timer has ended
    const TIMER_OFF = 0;
    const TIMER_BEGUN = 1;
    const TIMER_ENDED = 2;

    let timer = TIMER_OFF;

    let cartoony_interval_timer = null;

    var cartoony_wavelet_buffer_length = null;

    let summary_of_data_points_added_to_cartoony = 0;

    function get_cartoony_data_points_unit(cartoony_9mill_data){
        return ((33/RAW_ECG_BUFFER_LENGTH) * cartoony_9mill_data).toFixed(0)
    }

    return{
        update: (raw_ecg)=>{
            
            if(timer === TIMER_OFF){
                cartoony_interval_timer =  setTimeout(()=>timer = TIMER_ENDED,5000)
                timer = TIMER_BEGUN;
            }
            const current_raw_buffer_length = (raw_ecg_buffer.length/33).toFixed()
            // console.log("current_raw_buffer_length length",current_raw_buffer_length)

            if( current_raw_buffer_length % 3 === 0){


                    //check if the wavelet cartoony buffer is empty to set the rate of change of data
                    if(parseInt(current_raw_buffer_length) === 3 ){

                        const length = Math.ceil(cartoony_wavelet_buffered_ecg.length/3)
                        cartoony_wavelet_buffer_length = length;
                    }

                  

                    if(cartoony_wavelet_buffered_ecg.length > 0){
                        const data = cartoony_wavelet_buffered_ecg.splice(0,cartoony_wavelet_buffer_length);
                        cartoony.push(...data);
                        summary_of_data_points_added_to_cartoony = data.length
                    }else{
                        const no_ecg_list = new Array(cartoony_wavelet_buffer_length).fill(1801.6666666666667);
                        cartoony.push(...no_ecg_list)

                        summary_of_data_points_added_to_cartoony = no_ecg_list.length
                    }

                    //Remove as many data points that were added to the cartoony array
                    if(timer === TIMER_ENDED){
                        

                        cartoony.splice(0,summary_of_data_points_added_to_cartoony)
                    }

                    if(parseInt(current_raw_buffer_length) === 9){
                        cartoony_wavelet_buffer_length = null;
                    }
                    // console.log(`current_raw_buffer_length: ${current_raw_buffer_length}, cartoony_wavelet_buffered_ecg: ${cartoony_wavelet_buffered_ecg.length}, cartoony_wavelet_buffer_length: ${cartoony_wavelet_buffer_length}`)

                //   console.log(`current_raw_buffer_length: ${current_raw_buffer_length}, cartoony_wavelet_buffered_ecg: ${cartoony_wavelet_buffer_length}`)
              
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
                    
                        cartoony_wavelet_buffered_ecg.push(...resultant); 
                    
                }else{
                    resultant.push(...dataSpace);
                    resultant.push(...CARTOONY_DATA);
                    const noQRSList = new Array(resultant.length).fill(1801.6666666666667);
                    cartoony_wavelet_buffered_ecg.push(...noQRSList)
                    
                    
                }

        

                resultant.length = 0
                raw_ecg_buffer.length = 0;
                raw_ecg_buffer.push(...raw_ecg)

        
            }else{
                raw_ecg_buffer.push(...raw_ecg)
            }

  

        },
        getWindowCartoony:()=>{
            return cartoony
        },
        reset:()=>{
            cartoony_wavelet_buffered_ecg.length = 0;
            cartoony.length = 0;
            raw_ecg_buffer.length = 0;
            raw_ecg_buffer = new Array(RAW_ECG_BUFFER_LENGTH);
            timer = TIMER_OFF;
            summary_of_data_points_added_to_cartoony = 0;
            cartoony_wavelet_buffer_length = null;
            if(cartoony_interval_timer){
                clearTimeout(cartoony_interval_timer)
                cartoony_interval_timer = null;
            }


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
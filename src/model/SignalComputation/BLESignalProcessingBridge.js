import {min,max, mean} from 'mathjs';
import {RunningNormer} from '../BLEUtils/RunningNormer';
import {EventEmitter} from 'events'
import {ECGUtils} from './utils'
import {ma} from 'moving-averages'
import { apply_highpass_butterworth_filter, apply_SG_Smoothing } from '../ECGUtils/ECGFilters';
import { cartoonyArray } from './cartoonyList';
// This constant makes sure that values fall within the range 
//of values of the graph

//Signal display constants

export const BLESignalProcessingBridgeConstants = {
    RAW_SIGNAL:0,
    CARTOONY : 1,
    SMOOTHING: 2,
}

//Timer constants
const NoTimerSet = -1;
const TimerBegan = 0;
const TimerEnded = 1;
export class BLESignalProcessingBridge{
    //Event names
    static RESET_STREAMING = "Streaming reset";
   

    //variables
    static BLESignalProcessingEvent = new EventEmitter();
    #data5seconds
    #data1seconds

    constructor(){
        this.#data5seconds = [];        
        this.data5secondsTimerState = NoTimerSet;

        this.#data1seconds = [];   
        this.data1secondsTimerState = NoTimerSet;
        this.cartoony5secondsSignals = []     
        this.cartoony5secondsTimerState = NoTimerSet;


    }
  

    //This method collects 3 seconds of ecg signal and streams it
    streamThreeSecondsOfECGSignal(data = []){
        if(this.data5secondsTimerState === NoTimerSet){
            this.data5secondsTimerState = TimerBegan;
            setTimeout(()=>this.data5secondsTimerState = TimerEnded,5000)
        }
        

        if(this.data5secondsTimerState === TimerEnded){
            this.#data5seconds.splice(0,data.length)
            this.#data5seconds.push(...data);
        }else{
            this.#data5seconds.push(...data);
        } 
        this.streamOneSecondsOfECGSignalForCartoony(data,this.data5secondsTimerState);
     

    }
    streamOneSecondsOfECGSignalForCartoony(data = []){

        if(this.data1secondsTimerState === NoTimerSet){
            this.data1secondsTimerState = TimerBegan;
            setTimeout(()=>this.data1secondsTimerState = TimerEnded,1000)
        }

        this.#data1seconds.push(...data);

        if(this.data1secondsTimerState === TimerEnded){
                if(this.data5secondsTimerState === TimerEnded){
                    const detectedQRS = ECGUtils.detect(this.#data1seconds);
                    let counter = 0;
                    for(var i = 0; i < detectedQRS.length; i++){
                        if(detectedQRS[i] === 1){
                            
                            this.cartoony5secondsSignals.push(...cartoonyArray)
                            counter += cartoonyArray.length;
                            
                        }
                    } 
                    this.cartoony5secondsSignals.splice(0,counter)
                    counter = 0;
                }else{
                    //TODO
                    const detectedQRS = ECGUtils.detect(this.#data1seconds);
                    for(var i = 0; i < detectedQRS.length; i++){
                        if(detectedQRS[i] === 1){
                            
                            this.cartoony5secondsSignals.push(...cartoonyArray)
                            
                        }
                    }
                }

                this.data1secondsTimerState = NoTimerSet;
                this.#data1seconds.length = 0;
        }else{
         
            if(this.data5secondsTimerState === TimerEnded){
                data.forEach((v)=>{
                    this.cartoony5secondsSignals.push(1.5984);

                })
                this.cartoony5secondsSignals.splice(0,data.length)
            }else{
                data.forEach((v)=>{
                    this.cartoony5secondsSignals.push(1.5984);

                })
            }

               
            


        }


        
    }

    //returns the 3 seconds of raw ecg signal
    getStreamedECGSignal(){
        return this.remove4000Above();
    }
    getFilteredRawData(signal = []){
        return this.remove4000AboveWithData(signal);
    }
    resetStreamedECGSignal(){
        this.#data5seconds = []
        this.data5secondsTimerState = NoTimerSet;
    }

    
     get_streamed_butterworth_highpass_filtered_ecg_signal(){
       
         return ECGUtils.normalize(apply_highpass_butterworth_filter(this.#data5seconds));
     }

     get_streamed_SG_smoothed_ecg_signal(){
         return apply_SG_Smoothing(this.#data5seconds);
     }

     createCartoonECG(){
        const filtered = this.remove4000Above()

       
        return ECGUtils.detectCartoony(filtered);
     }
     createCartoonECGWithData(signal = [],ehz = 333.33333){
        const filtered = this.remove4000AboveWithData(signal)
       
        return ECGUtils.detectCartoony(filtered,Math.ceil(ehz/2));
     }

     get_butterworth_highpass_filtered_ecg_signal( signal = []){
       
        return this.normalize(apply_highpass_butterworth_filter(signal));
    }

    get_SG_smoothed_ecg_signal(signal = []){
        return apply_SG_Smoothing(signal);
    }

    replaceForFilteredArray(filtered_array = [],objArray){
        const result =  objArray.map((ecgTimeObj,index)=>{
            
              ecgTimeObj.y = filtered_array[index];
            return ecgTimeObj;
        })

       
        return result;
    }
    
    highpassFilter(){
        const filtered = this.remove4000Above()

        const highpassResult = ECGUtils.highpassFilter(filtered)
        const meanValue = mean(filtered);
        const maResult = ma(highpassResult.filter((value)=>{
            return value > (0.95 * meanValue)
        }),10)
        return maResult.filter((v)=>{
           return typeof v === "number"
        })
        
    }
    movingAverageSmoothing(){
        const filtered = this.remove4000Above()

        return ma(filtered,10).filter((v)=>{
           return typeof v === "number"
        })
        
    }
    movingAverageSmoothingWithData(signal = []){
        const filtered = this.remove4000AboveWithData(signal)

        return ma(filtered,10).filter((v)=>{
           return typeof v === "number"
        })
        
    }
    highpassFilterWithData(signal = []){
        const filtered = this.remove4000AboveWithData(signal)

        const highpassResult = ECGUtils.highpassFilter(filtered)
        const meanValue = mean(filtered);
        const maResult  =  ma(highpassResult.filter((value)=>{
            return value > (meanValue *3 )
        }),5)
        
        return maResult.filter((v)=>{
            return typeof v === "number"
        })
        
    }


    remove4000Above(){
       return this.#data5seconds.filter((value)=>{  //Removes the 4095 values
            return value < 4000
        })
    }
    remove4000AboveWithData(signal = []){
        return signal.filter((value)=>{  //Removes the 4095 values
             return value < 4000
         })
     }

     displayStreamedECGData(display = BLESignalProcessingBridgeConstants.RAW_SIGNAL){
        if(display === BLESignalProcessingBridgeConstants.RAW_SIGNAL){
            return this.getStreamedECGSignal()
        }else if(display === BLESignalProcessingBridgeConstants.SMOOTHING){
            return this.movingAverageSmoothing()
        }else if (display === BLESignalProcessingBridgeConstants.CARTOONY){
            return  this.cartoony5secondsSignals
        }
     }

     displayECGData(signal = [],display = BLESignalProcessingBridgeConstants.RAW_SIGNAL,ehz = 333.333){
        if(display === BLESignalProcessingBridgeConstants.RAW_SIGNAL){
            return this.getFilteredRawData(signal)
        }else if(display === BLESignalProcessingBridgeConstants.SMOOTHING){
            return this.movingAverageSmoothingWithData(signal)
        }else if (display === BLESignalProcessingBridgeConstants.CARTOONY){
            return this.createCartoonECGWithData(signal,ehz)
        }
     }

      
}
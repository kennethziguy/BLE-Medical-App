import {min,max, mean} from 'mathjs';
import {RunningNormer} from '../BLEUtils/RunningNormer';
import {EventEmitter} from 'events'
import {derivativeOperator, ECGUtils, findQRSComplexes, highPass, lowPass, movingWindow, squaringFunction} from './utils'
import {ma} from 'moving-averages'
import { apply_highpass_butterworth_filter, apply_SG_Smoothing } from '../ECGUtils/ECGFilters';
import { cartoonyArray } from './cartoonyList';
import { store } from '../../redux';
import { ECGMedicalDataStreamerClass } from '../MedicalDataStreamer/index';
import { DiscreteWaveletForECGNoiseRemoval } from './DiscreteWaveletForECGNoiseRemoval';
import { SocketHelperSingleton } from '../MedicalDataStreamer/SocketHelper';
import { apply_FIR_bandpass_filter } from './FIRFilter/bandpassCoeffs';
// This constant makes sure that values fall within the range 
//of values of the graph

//Signal display constants

export const BLESignalProcessingBridgeConstants = {
    RAW_SIGNAL:0,
    CARTOONY : 1,
    SMOOTHING: 2,
    BASELINE:3,
    WAVELETS:4
}

//Timer constants
export const NoTimerSet = -1;
export const TimerBegan = 0;
export const TimerEnded = 1;
export class BLESignalProcessingBridge{
    //Event names
    static RESET_STREAMING = "Streaming reset";
   

    //variables
    static BLESignalProcessingEvent = new EventEmitter();
    data5seconds
    data5secondsCartoony

    constructor(){
        this.data5seconds = [];        
        this.data5secondsTimerState = NoTimerSet;

        this.data5secondsCartoony = [];   
        this.data5secondsTimerStateCartoony = NoTimerSet;
        this.cartoony5secondsSignals = []     
        this.cartoony5secondsTimerState = NoTimerSet;
        this.cartoonyBuffer = [];


        //Timers Variables 
        this.timer5seconds =  null;
        this.timer5secondsCartoony = null;

        //QRS buffer
        this.QRSBuffer = []

        //Heart rate and heart rate variability
        this.HeartRate = -1;
        this.HeartRateVariability = -1;


    }
  

    //This method collects 3 seconds of ecg signal and streams it
    streamFiveSecondsOfECGSignal(data = []){
        if(this.data5secondsTimerState === NoTimerSet){
            this.data5secondsTimerState = TimerBegan;
            this.timer5seconds  = setTimeout(()=>this.data5secondsTimerState = TimerEnded,5000)
        }
        

        if(this.data5secondsTimerState === TimerEnded){
            // console.log("new data",data)
            this.data5seconds.splice(0,data.length)
            this.data5seconds.push(...data);
        }else{
            this.data5seconds.push(...data);
        } 
     

    }
    streamOneSecondsOfECGSignalForCartoony(data = []){

        if(this.data5secondsTimerStateCartoony === NoTimerSet){
            this.data5secondsTimerStateCartoony = TimerBegan;
            this.timer5secondsCartoony = setTimeout(()=>this.data5secondsTimerStateCartoony = TimerEnded,5000)
        }
        this.data5secondsCartoony.push(...data);
        if(this.data5secondsTimerStateCartoony === TimerEnded){
         
                    // console.log("this.data5secondsCartoony",this.data5secondsCartoony.length)
                    const filteredSignal = DiscreteWaveletForECGNoiseRemoval.discreteNoiseCancellation(this.data5seconds.filter((v)=>v<4000))
                    // const filteredSignal =  apply_FIR_bandpass_filter(this.data5seconds.filter((v)=>v<4000))

                    const preprocessedSignal = movingWindow(squaringFunction(derivativeOperator(highPass(lowPass(filteredSignal)))),30);

                    const detectedQRS = findQRSComplexes(preprocessedSignal);
                   this.QRSBuffer.length = 0;

                    this.QRSBuffer.push(...detectedQRS);

                    

                    preprocessedSignal.forEach((v,i)=>{
                        if(detectedQRS.includes(i)){
                            
                            this.cartoonyBuffer.push(...cartoonyArray)
                            
                        }else{
                            this.cartoonyBuffer.push(1.5984)
                        }
                    })
                   
                this.data5secondsTimerStateCartoony = NoTimerSet;
                this.data5secondsCartoony.length = 0;
            
            
                this.extractECGData();

        }else{
            for(let i = 0; i < data.length; i++){
                this.cartoonyBuffer.push(1.5984)
            }
        }

        //Add signal to the display signal array
        if(this.cartoonyBuffer.length > 0){
            const bufferedData = this.cartoonyBuffer.splice(0,data.length);
            this.cartoony5secondsSignals.push(...bufferedData);
            if(this.data5secondsTimerState === TimerEnded){
                this.cartoony5secondsSignals.splice(0,bufferedData.length)
            }
            
        }else{
           
                this.cartoony5secondsSignals.push(1.5984)
                if(this.data5secondsTimerState === TimerEnded){
                    this.cartoony5secondsSignals.splice(0,1)
                }
            
            
        }
        // console.log(`this.cartoony5secondsSignals length: ${this.cartoony5secondsSignals.length},original length: ${this.data5seconds.length}`)  
    }

     extractECGData(){
         if(this.QRSBuffer.length === 0){
            this.HeartRate = -1;
            this.HeartRateVariability = -1;
          }else if(this.QRSBuffer.length >= 2){
            const RRIntervals = [];
            this.QRSBuffer.forEach((current,i)=>{
                let next = this.QRSBuffer[i + 1];
                if(!isNaN(next) && next !== undefined)RRIntervals.push(Math.abs(next - current))
            })
            this.HeartRate = ECGUtils.calculateHR(mean(RRIntervals))
            this.HeartRateVariability = ECGUtils.calculateHRV(this.QRSBuffer)

        
       
      }else{
        this.HeartRate = -1;
        this.HeartRateVariability = -1;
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
        //Timers reset
        clearTimeout(this.timer5seconds)
        clearTimeout(this.timer5secondsCartoony)
        this.timer5seconds =  null;
        this.timer5secondsCartoony = null;

        this.data5seconds = [];        
        this.data5secondsTimerState = NoTimerSet;
        this.data5secondsCartoony = [];   
        this.data5secondsTimerStateCartoony = NoTimerSet;
        this.cartoony5secondsSignals = []     
        this.cartoony5secondsTimerState = NoTimerSet;
        this.cartoonyBuffer = [];
        this.QRSBuffer = []

        //Heart rate and heart rate variability
        this.HeartRate = -1;
        this.HeartRateVariability = -1;
    }

    
     get_streamed_butterworth_highpass_filtered_ecg_signal(){
       
         return ECGUtils.normalize(apply_highpass_butterworth_filter(this.data5seconds));
     }

     get_streamed_SG_smoothed_ecg_signal(){
         return apply_SG_Smoothing(this.data5seconds);
     }

     createCartoonECG(){
        const filtered = this.remove4000Above()

       
        return ECGUtils.detectCartoony(filtered);
     }
     createCartoonECGWithData(signal = [],ehz = 333.33333){
        const filtered = this.remove4000AboveWithData(signal)
       
        return ECGUtils.detectCartoony(filtered,Math.ceil(ehz/2));
     }

     createCartoonECGWithDataTwo(signal = []){
        
        const preprocessedSignal = movingWindow(squaringFunction(derivativeOperator(highPass(lowPass(signal.filter((v)=>v<4000))))),30);
        const detectedQRS = findQRSComplexes(preprocessedSignal);
        const result = []
        preprocessedSignal.forEach((v,i)=>{
            if(detectedQRS.includes(i)){
                
                result.push(...cartoonyArray)
                
            }else{
                result.push(1.5984)
            }
        })
                    
        return result;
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

    removingBaselineWander(){
        const filtered = this.remove4000Above()
        return apply_FIR_bandpass_filter(filtered)

    }
    removingBaselineWanderWithData(signal = []){
        const filtered = this.remove4000AboveWithData(signal)
        return ECGUtils.removeBaselineWander(filtered).filter((v)=> isNaN(v) === false)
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
       return this.data5seconds.filter((value)=>{  //Removes the 4095 values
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
        }else if(display === BLESignalProcessingBridgeConstants.BASELINE){
            return this.removingBaselineWander()
        }else if(display === BLESignalProcessingBridgeConstants.WAVELETS){
            return DiscreteWaveletForECGNoiseRemoval.discreteNoiseCancellation(this.remove4000Above())
        }
     }

     displayECGData(signal = [],display = BLESignalProcessingBridgeConstants.RAW_SIGNAL,ehz = 333.333){
        if(display === BLESignalProcessingBridgeConstants.RAW_SIGNAL){
            return this.getFilteredRawData(signal)
        }else if(display === BLESignalProcessingBridgeConstants.SMOOTHING){
            return this.movingAverageSmoothingWithData(signal)
        }else if (display === BLESignalProcessingBridgeConstants.CARTOONY){
            return this.createCartoonECGWithDataTwo(signal)
        }else if(display === BLESignalProcessingBridgeConstants.BASELINE){
            return this.removingBaselineWanderWithData(signal)
        }else if( display === BLESignalProcessingBridgeConstants.WAVELETS){
            return DiscreteWaveletForECGNoiseRemoval.discreteNoiseCancellation(signal)
        }
     }

      getHeartRate(){
          return this.QRSBuffer.length === 0? -1:this.HeartRate;
      }
      getHeartRateVariability(){
        //   console.log("this.HeartRateVariability",this.HeartRateVariability)
        return this.QRSBuffer.length === 0? -1:this.HeartRateVariability;
    }
    getCurrent5sRawData(){
        return this.data5seconds;
    }
}

export function streamDataToCLoudModel(data = []){
    const modelSocket = SocketHelperSingleton.getServerSocketSingleton();

    if(modelSocket instanceof ECGMedicalDataStreamerClass){
        modelSocket.streamECGDataToAIModel(data)
    }
}
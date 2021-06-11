import {min,max} from 'mathjs';
import {RunningNormer} from '../BLEUtils/RunningNormer';
import {EventEmitter} from 'events'
import { apply_highpass_butterworth_filter, apply_SG_Smoothing } from '../ECGUtils/ECGFilters';
import Reactotron from 'reactotron-react-native'
// This constant makes sure that values fall within the range 
//of values of the graph



//Timer constants
const NoTimerSet = -1;
const TimerBegan = 0;
const TimerEnded = 1;

export class BLESignalProcessingBridge{
    //Event names
    static RESET_STREAMING = "Streaming reset";

    //variables
    static BLESignalProcessingEvent = new EventEmitter();
    #data3seconds

    constructor(){
        this.time = 0;
        this.#data3seconds = [];
        this.rawECGDataList = [];
        this.ECGTimeDislayValues =[];
        this.backendRawECGList = [];
        this.tempTimeECG = [];
        
        this.minX = 0;
        this.maxX = 100;
        this.minY = 1500;
        this.maxY = 2500;

        this.data3secondsTimerState = NoTimerSet;
        this.runningNormer = new RunningNormer()

    }
  

    //This method collects 3 seconds of ecg signal and streams it
    streamThreeSecondsOfECGSignal(data = []){

        if(this.data3secondsTimerState === NoTimerSet){
            this.data3secondsTimerState = TimerBegan;
            // this.maxX = this.determineMaxX();
            //This allows the ecg arrays to collect enough data to display
            //before moving the array
            setTimeout(()=>this.data3secondsTimerState = TimerEnded,5000)
        }

        if(this.data3secondsTimerState === TimerEnded){
            this.#data3seconds.splice(0,data.length)
            this.#data3seconds.push(...data);
            Reactotron.logImportant("total streaming data:" +  this.#data3seconds.length)
        }else{
            this.#data3seconds.push(...data);
        }      

    }

    //returns the 3 seconds of raw ecg signal
    getStreamedECGSignal(){
        return this.#data3seconds;
    }
    resetStreamedECGSignal(){
        this.#data3seconds = []
        this.data3secondsTimerState = NoTimerSet;
    }

    
     get_streamed_butterworth_highpass_filtered_ecg_signal(){
       
         return this.normalize(apply_highpass_butterworth_filter(this.#data3seconds));
     }
     get_streamed_SG_smoothed_ecg_signal(){
         return apply_SG_Smoothing(this.#data3seconds);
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
     normalize(list = []) {
        var minMax = list.reduce((acc, value) => {
           if (value < acc.min) {
              acc.min = value;
           }
     
           if (value > acc.max) {
              acc.max = value;
           }
     
           return acc;
        }, {min: Number.POSITIVE_INFINITY, max: Number.NEGATIVE_INFINITY});
     
        return list.map(value => {
           // Verify that you're not about to divide by zero
           if (minMax.max === minMax.min) {
              return 1 / list.length
           }
     
           var diff = minMax.max - minMax.min;
           return (value - minMax.min) / diff;
        });
     }

   

 
    
    

   
   
    
   
}
import {mean} from 'mathjs';
import {derivativeOperator, ECGUtils, findQRSComplexes, highPass, lowPass, movingWindow, squaringFunction} from './utils'
import {ma} from 'moving-averages'
import { apply_highpass_butterworth_filter, apply_SG_Smoothing } from '../ECGUtils/ECGFilters';
import { cartoonyArray } from './cartoonyList';
import { store } from '../../redux';
import { DiscreteWaveletForECGNoiseRemoval } from './DiscreteWaveletForECGNoiseRemoval';
import { CartoonyWindowDiscreteWavelet } from './WindowProcessing/CartoonyWindowDiscreteWavelet';
import { ObserverList } from '../Utils/ObserverList';
// This constant makes sure that values fall within the range 
//of values of the graph

//Signal display constants

export const BLESignalProcessingBridgeConstants = {
    RAW_SIGNAL:0,
    CARTOONY : 1,
    SMOOTHING: 2,
    BASELINE:3,
    WAVELETS:4,
    MEDIUM:5
}

//Timer constants
export const NoTimerSet = -1;
export const TimerBegan = 0;
export const TimerEnded = 1;
export  const BLESignalProcessingBridge = (function() {
    var instance;

    function init(){
         
         const observerList = new ObserverList()
   

        //variables
        var data5secondsCartoony

        
        var data5seconds = [];        
        var data5secondsTimerState = NoTimerSet;

        var data5secondsCartoony = [];   
        var data5secondsTimerStateCartoony = NoTimerSet;
        var cartoony5secondsSignals= []     
        var cartoony5secondsTimerState = NoTimerSet;
        var cartoonyBuffer= [];


            //Timers Variables 
            var  timer5seconds =  null;
            var timer5secondsCartoony = null;

            //QRS buffer
            var QRSBuffer = []

            //Heart rate and heart rate variability
            var HeartRate = -1;
            var HeartRateVariability = -1;


        
    

        //This method collects 3 seconds of ecg signal and streams it
        function streamFiveSecondsOfECGSignal(data = []){
            if(data5secondsTimerState === NoTimerSet){
                data5secondsTimerState = TimerBegan;
                timer5seconds  = setTimeout(()=>data5secondsTimerState = TimerEnded,5000)
            }
            

            if(data5secondsTimerState === TimerEnded){
                // console.log("new data",data)
                data5seconds.splice(0,data.length)
                data5seconds.push(...data);
            }else{
                data5seconds.push(...data);
            } 
        

        }
       function streamOneSecondsOfECGSignalForCartoony(data = []){

            if(data5secondsTimerStateCartoony === NoTimerSet){
                data5secondsTimerStateCartoony = TimerBegan;
                timer5secondsCartoony = setTimeout(()=>data5secondsTimerStateCartoony = TimerEnded,5000)
            }
            data5secondsCartoony.push(...data);
            if(data5secondsTimerStateCartoony === TimerEnded){
            
                        // console.log("data5secondsCartoony",data5secondsCartoony.length)
                        const filteredSignal = DiscreteWaveletForECGNoiseRemoval.discreteNoiseCancellation(data5seconds.filter((v)=>v<4000))
                        // const filteredSignal =  apply_FIR_bandpass_filter(data5seconds.filter((v)=>v<4000))

                        const preprocessedSignal = movingWindow(squaringFunction(derivativeOperator(highPass(lowPass(filteredSignal)))),30);

                        const detectedQRS = findQRSComplexes(preprocessedSignal);
                    QRSBuffer.length = 0;

                        QRSBuffer.push(...detectedQRS);

                        

                        preprocessedSignal.forEach((v,i)=>{
                            if(detectedQRS.includes(i)){
                                
                                cartoonyBuffer.push(...cartoonyArray)
                                
                            }else{
                                cartoonyBuffer.push(1.5984)
                            }
                        })
                    
                    data5secondsTimerStateCartoony = NoTimerSet;
                    data5secondsCartoony.length = 0;
                
                
                    extractECGData();

            }else{
                for(let i = 0; i < data.length; i++){
                    cartoonyBuffer.push(1.5984)
                }
            }

            //Add signal to the display signal array
            if(cartoonyBuffer.length > 0){
                const bufferedData = cartoonyBuffer.splice(0,data.length);
                cartoony5secondsSignals.push(...bufferedData);
                if(data5secondsTimerState === TimerEnded){
                    cartoony5secondsSignals.splice(0,bufferedData.length)
                }
                
            }else{
            
                    cartoony5secondsSignals.push(1.5984)
                    if(data5secondsTimerState === TimerEnded){
                        cartoony5secondsSignals.splice(0,1)
                    }
                
                
            }
            // console.log(`cartoony5secondsSignals length: ${cartoony5secondsSignals.length},original length: ${data5seconds.length}`)  
        }

        function extractECGData(){
            if(QRSBuffer.length === 0){
                HeartRate = -1;
                HeartRateVariability = -1;
            }else if(QRSBuffer.length >= 2){
                const RRIntervals = [];
                QRSBuffer.forEach((current,i)=>{
                    let next = QRSBuffer[i + 1];
                    if(!isNaN(next) && next !== undefined)RRIntervals.push(Math.abs(next - current))
                })
                HeartRate = ECGUtils.calculateHR(mean(RRIntervals))
                HeartRateVariability = ECGUtils.calculateHRV(QRSBuffer)

            
        
        }else{
            HeartRate = -1;
            HeartRateVariability = -1;
        }
        }

        //returns the 3 seconds of raw ecg signal
       function getStreamedECGSignal(){
            return remove4000Above();
        }

        function getFilteredRawData(signal = []){
            return remove4000AboveWithData(signal);
        }
        
        function resetStreamedECGSignal(){
            //Timers reset
            clearTimeout(timer5seconds)
            clearTimeout(timer5secondsCartoony)

            timer5seconds =  null;
            timer5secondsCartoony = null;

            data5seconds = [];        
            data5secondsTimerState = NoTimerSet;
            data5secondsCartoony = [];   
            data5secondsTimerStateCartoony = NoTimerSet;
           cartoony5secondsSignals= []     
            cartoony5secondsTimerState = NoTimerSet;
            cartoonyBuffer= [];
            QRSBuffer = []
            

            //Heart rate and heart rate variability
            HeartRate = -1;
            HeartRateVariability = -1;

        }

        
       function get_streamed_butterworth_highpass_filtered_ecg_signal(){
        
            return ECGUtils.normalize(apply_highpass_butterworth_filter(data5seconds));
        }

       function get_streamed_SG_smoothed_ecg_signal(){
            return apply_SG_Smoothing(data5seconds);
        }

        function createCartoonECG(){
            const filtered = remove4000Above()

        
            return ECGUtils.detectCartoony(filtered);
        }
        function createCartoonECGWithData(signal = [],ehz = 333.33333){
            const filtered = remove4000AboveWithData(signal)
        
            return ECGUtils.detectCartoony(filtered,Math.ceil(ehz/2));
        }

        function createCartoonECGWithDataTwo(signal = []){
            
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


       function get_butterworth_highpass_filtered_ecg_signal( signal = []){
        
            return normalize(apply_highpass_butterworth_filter(signal));
        }

       function get_SG_smoothed_ecg_signal(signal = []){
            return apply_SG_Smoothing(signal);
        }

       function replaceForFilteredArray(filtered_array = [],objArray){
            const result =  objArray.map((ecgTimeObj,index)=>{
                
                ecgTimeObj.y = filtered_array[index];
                return ecgTimeObj;
            })

        
            return result;
        }
        
        function highpassFilter(){
            const filtered = remove4000Above()

            const highpassResult = ECGUtils.highpassFilter(filtered)
            const meanValue = mean(filtered);
            const maResult = ma(highpassResult.filter((value)=>{
                return value > (0.95 * meanValue)
            }),10)
            return maResult.filter((v)=>{
            return typeof v === "number"
            })
            
        }
        function movingAverageSmoothing(){
            const filtered = remove4000Above()

            return ma(filtered,10).filter((v)=>{
            return typeof v === "number"
            })
            
        }
        function movingAverageSmoothingWithData(signal = []){
            const filtered = remove4000AboveWithData(signal)

            return ma(filtered,10).filter((v)=>{
            return typeof v === "number"
            })
            
        }

       function removingBaselineWander(){
            const filtered = remove4000Above()
            
            return ECGUtils.removeBaselineWander(filtered).filter((v)=> isNaN(v) === false)

        }
       function removingBaselineWanderWithData(signal = []){
            const filtered = remove4000AboveWithData(signal)
            return ECGUtils.removeBaselineWander(filtered).filter((v)=> isNaN(v) === false)
        }
        function highpassFilterWithData(signal = []){
            const filtered = remove4000AboveWithData(signal)

            const highpassResult = ECGUtils.highpassFilter(filtered)
            const meanValue = mean(filtered);
            const maResult  =  ma(highpassResult.filter((value)=>{
                return value > (meanValue *3 )
            }),5)
            
            return maResult.filter((v)=>{
                return typeof v === "number"
            })
            
        }


        function remove4000Above(){
        return data5seconds.filter((value)=>{  //Removes the 4095 values
                return value < 4000
            })
        }
        function remove4000AboveWithData(signal = []){
            return signal.filter((value)=>{  //Removes the 4095 values
                return value < 4000
            })
        }

       function displayStreamedECGData(){
           const display = store.getState().signalCompuationReducer.signalType
            if(display === BLESignalProcessingBridgeConstants.RAW_SIGNAL){
                return getStreamedECGSignal()
            }else if(display === BLESignalProcessingBridgeConstants.SMOOTHING){
                return movingAverageSmoothing()
            }else if (display === BLESignalProcessingBridgeConstants.CARTOONY){
                return  CartoonyWindowDiscreteWavelet.getInstance().getWindowCartoony()
            }else if(display === BLESignalProcessingBridgeConstants.BASELINE){
                return removingBaselineWander()
            }else if(display === BLESignalProcessingBridgeConstants.WAVELETS){
                return DiscreteWaveletForECGNoiseRemoval.discreteNoiseCancellation(remove4000Above())
            } 
        }

        function displayECGData(signal = [],ehz = 333.333){
            const display = store.getState().signalCompuationReducer.signalType
            if(display === BLESignalProcessingBridgeConstants.RAW_SIGNAL){
                return getFilteredRawData(signal)
            }else if(display === BLESignalProcessingBridgeConstants.SMOOTHING){
                return movingAverageSmoothingWithData(signal)
            }else if (display === BLESignalProcessingBridgeConstants.CARTOONY){

                return createCartoonECGWithDataTwo(signal)
            }else if(display === BLESignalProcessingBridgeConstants.BASELINE){
                return removingBaselineWanderWithData(signal)
            }else if( display === BLESignalProcessingBridgeConstants.WAVELETS){
                return DiscreteWaveletForECGNoiseRemoval.discreteNoiseCancellation(signal)
            }else if(display === BLESignalProcessingBridgeConstants.MEDIUM){
                const result = ECGUtils.mediumFilter(signal)
                return result.filter((v)=> !isNaN(v))
            } 
        }

      

        function NotifyObservers(){
            const promises = []
            for(let i = 0;i < observerList.count();i ++){
                promises.push(new Promise((resolve,reject)=>{
                    if(BLESignalProcessingBridgeConstants.MEDIUM === store.getState().signalCompuationReducer.signalType){
                        ECGUtils.liveMediumFilter(remove4000Above(),(data)=>{
                            console.log('nnn',data)
                            observerList.get(i).BLESignalProcessingBridgeUpdate({
                                data:data,
                                signalType:store.getState().signalCompuationReducer.signalType
                            })
                        })
                    }else{
                        observerList.get(i).BLESignalProcessingBridgeUpdate({
                            data:displayStreamedECGData(),
                            signalType:store.getState().signalCompuationReducer.signalType
                        })
                    }
                    resolve()
                }))
            }
            Promise.race(promises).then().catch()
        }
        
    return{
        update:(data)=>{
            streamFiveSecondsOfECGSignal(data)
            NotifyObservers()

        },
        reset:()=>{
                resetStreamedECGSignal()

        },
        addObserver:(context)=>{
            observerList.add(context)
        },
        removeObserver:(context)=>{
            observerList.removeAt(observerList.indexOf(context,0))
        },
        displayECGData:(signal = [],ehz = 333.333)=>{
           return displayECGData(signal,ehz)
        },
        movingAverageSmoothingWithData:(signal)=>{
           return movingAverageSmoothingWithData(signal)
        },
        removingBaselineWanderWithData:(signal)=>{
            return removingBaselineWanderWithData(signal)
        },
        getStreamedECGSignal:()=>{
           return getStreamedECGSignal()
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

